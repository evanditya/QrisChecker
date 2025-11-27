import { Parish, QrisItem } from "./store";

export const api = {
  login: async (pin: string): Promise<{
    session_token: string;
    parish: Parish;
    qris_list: QrisItem[];
    server_time: number;
  }> => {
    const response = await fetch("/api/session/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });

    if (!response.ok) {
      throw new Error("Invalid PIN");
    }

    return await response.json();
  },

  verifySignature: async (scannedData: string): Promise<{
    isValid: boolean;
    qrisId: string | null;
  }> => {
    const response = await fetch("/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qris_data: scannedData }),
    });

    if (!response.ok) {
      throw new Error("Verification failed");
    }

    const data = await response.json();
    return {
      isValid: data.is_valid,
      qrisId: data.qris_id,
    };
  },

  submitScan: async (sessionToken: string, scans: Array<{
    qris_id: string;
    schedule_code: string;
    status: 'MATCH' | 'MISMATCH' | 'ERROR';
    geo_lat: number | null;
    geo_lng: number | null;
    device_info: string;
    reason: string | null;
    ts_client: number;
    photo_base64?: string | null;
  }>): Promise<{ stored: number }> => {
    const response = await fetch("/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_token: sessionToken, scans }),
    });

    if (!response.ok) {
      throw new Error("Failed to submit scan");
    }

    return await response.json();
  },

  getScanHistory: async (scheduleCode: string): Promise<Array<{
    id: number;
    qris_id: string;
    status: string;
    geo_lat: number | null;
    geo_lng: number | null;
    ts_client: number;
    ts_server: string;
  }>> => {
    const response = await fetch(`/api/scan-history/${scheduleCode}`);
    
    if (!response.ok) {
      throw new Error("Failed to fetch scan history");
    }

    const data = await response.json();
    return data.events;
  },
};
