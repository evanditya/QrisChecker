import { db } from "./db";
import { parish, qris, userPetugas, massSchedule } from "@shared/schema";
import { createHmac } from "crypto";

// HMAC utility for PIN
function createPinHash(pin: string, parishId: number): { pinAlias: string; pinHmacHash: string } {
  const secret = process.env.PIN_SECRET || "katedral-secret-key-2025";
  const pinAlias = createHmac("sha256", secret)
    .update(`${pin}:${parishId}`)
    .digest("hex")
    .substring(0, 16);
  
  const pinHmacHash = createHmac("sha256", secret)
    .update(pin)
    .digest("hex");
  
  return { pinAlias, pinHmacHash };
}

async function seed() {
  console.log("🌱 Seeding database...");

  // 1. Create Parish
  const [katedralParish] = await db.insert(parish).values({
    name: "Katedral Jakarta",
    keyId: "KT-KAT-001",
    publicKeyB64: "mcI0RjMTk2NTA4Njk3NjUxMjM0NTY3ODkwMTIzNDU2Nzg5MDEyMzQ1Njc4OTAxMjM0NQ==", // Mock Ed25519 public key
  }).returning();

  console.log("✅ Parish created:", katedralParish.name);

  // 2. Create QRIS codes
  const qrisCodes = [
    { id: "QRKJ-ALTAR-01", locationLabel: "Altar Kiri" },
    { id: "QRKJ-ALTAR-02", locationLabel: "Altar Kanan" },
    { id: "QRKJ-PINTU-UTAMA", locationLabel: "Pintu Utama" },
    { id: "QRKJ-KOLEKTE-01", locationLabel: "Kolekte Keliling 1" },
  ];

  for (const code of qrisCodes) {
    await db.insert(qris).values({
      id: code.id,
      parishId: katedralParish.id,
      locationLabel: code.locationLabel,
      midOrProxy: "ID1234567890",
      merchantNameRef: "GEREJA KATEDRAL",
      merchantCityRef: "JAKARTA",
      isActive: 1,
    });
  }

  console.log(`✅ Created ${qrisCodes.length} QRIS codes`);

  // 3. Create Officers (Petugas)
  const { pinAlias, pinHmacHash } = createPinHash("123456", katedralParish.id);
  
  await db.insert(userPetugas).values({
    name: "Petugas Demo",
    pinAlias,
    pinHmacHash,
    parishId: katedralParish.id,
    isActive: 1,
  });

  console.log("✅ Created officer with PIN: 123456");

  // 4. Create Mass Schedules
  const schedules = [
    { title: "Sabtu, 17:00 WIB", scheduleCode: "sat-17", recurrenceRule: "WEEKLY:SATURDAY@17:00" },
    { title: "Minggu, 06:00 WIB", scheduleCode: "sun-06", recurrenceRule: "WEEKLY:SUNDAY@06:00" },
    { title: "Minggu, 08:30 WIB", scheduleCode: "sun-08", recurrenceRule: "WEEKLY:SUNDAY@08:30" },
    { title: "Minggu, 11:00 WIB", scheduleCode: "sun-10", recurrenceRule: "WEEKLY:SUNDAY@11:00" },
    { title: "Minggu, 16:30 WIB", scheduleCode: "sun-17", recurrenceRule: "WEEKLY:SUNDAY@16:30" },
    { title: "Minggu, 19:00 WIB", scheduleCode: "sun-19", recurrenceRule: "WEEKLY:SUNDAY@19:00" },
  ];

  for (const schedule of schedules) {
    await db.insert(massSchedule).values({
      parishId: katedralParish.id,
      title: schedule.title,
      scheduleCode: schedule.scheduleCode,
      startAt: null,
      recurrenceRule: schedule.recurrenceRule,
      targetQris: qrisCodes.length,
    });
  }

  console.log(`✅ Created ${schedules.length} mass schedules`);
  console.log("🎉 Seeding complete!");
}

seed().catch(console.error);
