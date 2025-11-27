import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types from PRD
export interface Parish {
  id: number;
  name: string;
  key_id: string;
  public_key_b64: string;
}

export interface QrisItem {
  id: string;
  location_label: string;
  mid_or_proxy: string;
  merchant_name_ref: string;
  merchant_city_ref: string;
  is_active: number;
}

export interface ScanEvent {
  id: string;
  qris_id: string;
  schedule_id: string; // Added to track progress per schedule
  status: 'MATCH' | 'MISMATCH' | 'ERROR';
  geo_lat: number | null;
  geo_lng: number | null;
  photo_url: string | null;
  device_info: string;
  reason: string | null;
  ts_client: number;
  ts_server?: number;
}

interface AppState {
  sessionToken: string | null;
  parish: Parish | null;
  qrisList: QrisItem[];
  scanQueue: ScanEvent[];
  isAuthenticated: boolean;
  
  // Actions
  login: (token: string, parish: Parish, qrisList: QrisItem[]) => void;
  logout: () => void;
  addScanEvent: (event: ScanEvent) => void;
  clearScanQueue: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sessionToken: null,
      parish: null,
      qrisList: [],
      scanQueue: [],
      isAuthenticated: false,

      login: (token, parish, qrisList) => set({ 
        sessionToken: token, 
        parish, 
        qrisList, 
        isAuthenticated: true 
      }),

      logout: () => set({ 
        sessionToken: null, 
        parish: null, 
        qrisList: [], 
        isAuthenticated: false 
      }),

      addScanEvent: (event) => set((state) => ({
        scanQueue: [...state.scanQueue, event]
      })),

      clearScanQueue: () => set({ scanQueue: [] }),
    }),
    {
      name: 'katedral-qris-storage',
    }
  )
);
