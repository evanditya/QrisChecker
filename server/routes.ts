import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { createHmac, randomBytes } from "crypto";
import { z } from "zod";

const PIN_SECRET = process.env.PIN_SECRET || "katedral-secret-key-2025";

// Utility: Create PIN hash
function createPinHash(pin: string, parishId: number): { pinAlias: string; pinHmacHash: string } {
  const pinAlias = createHmac("sha256", PIN_SECRET)
    .update(`${pin}:${parishId}`)
    .digest("hex")
    .substring(0, 16);
  
  const pinHmacHash = createHmac("sha256", PIN_SECRET)
    .update(pin)
    .digest("hex");
  
  return { pinAlias, pinHmacHash };
}

// Mock: Verify Ed25519 signature (in production, use real crypto)
function verifyQrisSignature(qrisData: string): { isValid: boolean; qrisId: string | null } {
  // Extract QRIS ID from the EMV string
  const match = qrisData.match(/(QRKJ-[A-Z0-9-]+)/);
  
  if (match) {
    const qrisId = match[1];
    // Simple validation: if it contains "FAKE" or "INVALID", mark as mismatch
    if (qrisData.includes("FAKE") || qrisData.includes("INVALID")) {
      return { isValid: false, qrisId };
    }
    return { isValid: true, qrisId };
  }
  
  return { isValid: false, qrisId: null };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // POST /api/session/start - Login with PIN
  app.post("/api/session/start", async (req, res) => {
    try {
      const { pin } = z.object({ pin: z.string().length(6) }).parse(req.body);
      
      const parishId = 1;
      const { pinAlias, pinHmacHash } = createPinHash(pin, parishId);
      
      const officer = await storage.getUserPetugasByPinAlias(pinAlias);
      
      if (!officer || officer.pinHmacHash !== pinHmacHash || !officer.isActive) {
        return res.status(401).json({ error: "Invalid PIN" });
      }
      
      const parishData = await storage.getParishByKeyId("KT-KAT-001");
      if (!parishData) {
        return res.status(500).json({ error: "Parish not found" });
      }
      
      const qrisList = await storage.getQrisByParishId(parishData.id);
      
      const sessionToken = randomBytes(32).toString("hex");
      
      return res.json({
        session_token: sessionToken,
        parish: {
          id: parishData.id,
          name: parishData.name,
          key_id: parishData.keyId,
          public_key_b64: parishData.publicKeyB64,
        },
        qris_list: qrisList.map(q => ({
          id: q.id,
          location_label: q.locationLabel,
          mid_or_proxy: q.midOrProxy,
          merchant_name_ref: q.merchantNameRef,
          merchant_city_ref: q.merchantCityRef,
          is_active: q.isActive,
        })),
        server_time: Math.floor(Date.now() / 1000),
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(400).json({ error: "Invalid request" });
    }
  });

  // POST /api/scan - Submit scan events
  app.post("/api/scan", async (req, res) => {
    try {
      const { session_token, scans } = z.object({
        session_token: z.string(),
        scans: z.array(z.object({
          qris_id: z.string(),
          schedule_code: z.string(),
          status: z.enum(["MATCH", "MISMATCH", "ERROR"]),
          geo_lat: z.number().nullable(),
          geo_lng: z.number().nullable(),
          device_info: z.string(),
          reason: z.string().nullable(),
          ts_client: z.number(),
          photo_base64: z.string().nullable().optional(),
        })),
      }).parse(req.body);

      const parishId = 1;
      
      let stored = 0;
      for (const scan of scans) {
        const qrisData = await storage.getQrisById(scan.qris_id);
        if (!qrisData) {
          console.warn(`QRIS ${scan.qris_id} not found, skipping`);
          continue;
        }

        await storage.createScanEvent({
          parishId,
          qrisId: scan.qris_id,
          scheduleId: null,
          scheduleCode: scan.schedule_code,
          pinAlias: "demo",
          status: scan.status,
          geoLat: scan.geo_lat,
          geoLng: scan.geo_lng,
          photoUrl: scan.photo_base64 ? "stored_in_cloud" : null,
          deviceInfo: scan.device_info,
          reason: scan.reason,
          tsClient: scan.ts_client,
        });
        
        stored++;
      }

      return res.json({ stored });
    } catch (error) {
      console.error("Scan submission error:", error);
      return res.status(400).json({ error: "Invalid request" });
    }
  });

  // POST /api/verify - Verify a QRIS signature
  app.post("/api/verify", async (req, res) => {
    try {
      const { qris_data } = z.object({ 
        qris_data: z.string() 
      }).parse(req.body);
      
      const result = verifyQrisSignature(qris_data);
      
      return res.json({
        is_valid: result.isValid,
        qris_id: result.qrisId,
      });
    } catch (error) {
      console.error("Verification error:", error);
      return res.status(400).json({ error: "Invalid request" });
    }
  });

  // GET /api/scan-history/:scheduleCode - Get scan history for a schedule
  app.get("/api/scan-history/:scheduleCode", async (req, res) => {
    try {
      const { scheduleCode } = req.params;
      const parishId = 1;
      
      const events = await storage.getScanEventsByScheduleCode(scheduleCode, parishId);
      
      return res.json({
        events: events.map(e => ({
          id: e.id,
          qris_id: e.qrisId,
          status: e.status,
          geo_lat: e.geoLat,
          geo_lng: e.geoLng,
          ts_client: e.tsClient,
          ts_server: e.tsServer?.toISOString(),
        })),
      });
    } catch (error) {
      console.error("History fetch error:", error);
      return res.status(500).json({ error: "Server error" });
    }
  });

  return httpServer;
}
