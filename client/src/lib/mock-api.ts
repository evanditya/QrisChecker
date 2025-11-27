import { Parish, QrisItem } from "./store";

// Mock Data
const MOCK_PARISH: Parish = {
  id: 1,
  name: "Katedral Jakarta",
  key_id: "KT-KAT-001",
  public_key_b64: "mcI0....", // Mocked public key
};

const MOCK_QRIS_LIST: QrisItem[] = [
  {
    id: "QRKJ-ALTAR-01",
    location_label: "Altar Kiri",
    mid_or_proxy: "ID1234567890",
    merchant_name_ref: "GEREJA KATEDRAL",
    merchant_city_ref: "JAKARTA",
    is_active: 1,
  },
  {
    id: "QRKJ-ALTAR-02",
    location_label: "Altar Kanan",
    mid_or_proxy: "ID1234567890",
    merchant_name_ref: "GEREJA KATEDRAL",
    merchant_city_ref: "JAKARTA",
    is_active: 1,
  },
  {
    id: "QRKJ-PINTU-UTAMA",
    location_label: "Pintu Utama",
    mid_or_proxy: "ID9876543210",
    merchant_name_ref: "GEREJA KATEDRAL",
    merchant_city_ref: "JAKARTA",
    is_active: 1,
  },
  {
    id: "QRKJ-KOLEKTE-01",
    location_label: "Kolekte Keliling 1",
    mid_or_proxy: "ID5555555555",
    merchant_name_ref: "GEREJA KATEDRAL",
    merchant_city_ref: "JAKARTA",
    is_active: 1,
  },
];

export const api = {
  login: async (pin: string): Promise<{
    session_token: string;
    parish: Parish;
    qris_list: QrisItem[];
    server_time: number;
  }> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (pin === "123456") {
      return {
        session_token: "mock_jwt_token_" + Date.now(),
        parish: MOCK_PARISH,
        qris_list: MOCK_QRIS_LIST,
        server_time: Math.floor(Date.now() / 1000),
      };
    }
    
    throw new Error("Invalid PIN");
  },

  // Simulate signature verification
  verifySignature: async (scannedData: string): Promise<{
    isValid: boolean;
    qrisId: string | null;
    details?: any;
  }> => {
    // This is a mock. In real app we'd parse the EMV string and verify Ed25519
    console.log("Verifying:", scannedData);
    
    // Mock logic: If it contains "VALID", it's valid. If "INVALID" or random, fail.
    // For demo purposes, we'll assume the QR code contains the ID directly if it's a simple test
    // OR we can just support the specific example from PRD
    
    const exampleValid = "00020101021226370011ID.JKATDRM.W5P01234567890209123456030312363004ID150810081234567502011153031234560403Jakarta53033605404123455630412QRKJ-ALTAR-01";
    
    if (scannedData.includes("QRKJ-ALTAR-01") || scannedData === exampleValid) {
      return { isValid: true, qrisId: "QRKJ-ALTAR-01" };
    }
    
    if (scannedData.includes("QRKJ")) {
       // Simulate a mismatch case (e.g. fake sticker with correct ID format but wrong signature)
       // For this mock, let's say "QRKJ-FAKE" triggers a mismatch
       if (scannedData.includes("FAKE")) {
         return { isValid: false, qrisId: "QRKJ-FAKE" };
       }
       
       // Extract ID roughly
       const match = scannedData.match(/(QRKJ-[A-Z0-9-]+)/);
       if (match) return { isValid: true, qrisId: match[1] };
    }

    return { isValid: false, qrisId: null };
  }
};
