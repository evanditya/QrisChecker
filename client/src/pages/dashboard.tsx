import React, { useState, useEffect } from "react";
import { useAppStore, ScanEvent } from "@/lib/store";
import { api } from "@/lib/api";
import Layout from "@/components/layout";
import Scanner from "@/components/scanner";
import StatusCard from "@/components/status-card";
import { Progress } from "@/components/ui/progress";
import { CalendarClock, ListTodo } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function DashboardPage() {
  const { qrisList, addScanEvent, scanQueue, sessionToken } = useAppStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState("sat-17");
  const [lastResult, setLastResult] = useState<{
    status: 'MATCH' | 'MISMATCH' | 'ERROR';
    qrisId: string | null;
    timestamp: number;
  } | null>(null);

  // Checklist logic - Filter by Selected Schedule
  const totalActive = qrisList.filter(q => q.is_active).length;
  
  // Only count scans that belong to the currently selected schedule
  const scannedIds = new Set(
    scanQueue
      .filter(s => s.status === 'MATCH' && s.schedule_id === selectedSchedule)
      .map(s => s.qris_id)
  );
  
  const progress = totalActive > 0 ? Math.round((scannedIds.size / totalActive) * 100) : 0;

  // Background sync: Upload pending scans
  useEffect(() => {
    const syncScans = async () => {
      if (scanQueue.length === 0 || !sessionToken) return;

      try {
        const scansToUpload = scanQueue.map(s => ({
          qris_id: s.qris_id,
          schedule_code: s.schedule_id,
          status: s.status,
          geo_lat: s.geo_lat,
          geo_lng: s.geo_lng,
          device_info: s.device_info,
          reason: s.reason,
          ts_client: s.ts_client,
          photo_base64: s.photo_url,
        }));

        await api.submitScan(sessionToken, scansToUpload);
        console.log("✅ Scans synced to server");
      } catch (error) {
        console.error("Failed to sync scans:", error);
      }
    };

    // Sync every 30 seconds
    const interval = setInterval(syncScans, 30000);
    // Also sync immediately if we have pending scans
    if (scanQueue.length > 0) {
      syncScans();
    }

    return () => clearInterval(interval);
  }, [scanQueue, sessionToken]);

  const handleScan = async (data: string) => {
    setIsProcessing(true);
    
    // Get location first
    let latitude: number | null = null;
    let longitude: number | null = null;

    try {
      if (navigator.geolocation) {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
          });
        });
        latitude = position.coords.latitude;
        longitude = position.coords.longitude;
      }
    } catch (error) {
      console.error("Error getting location:", error);
      toast({
        title: "Akses Lokasi",
        description: "Gagal mengambil lokasi presisi. Scan akan tercatat tanpa koordinat.",
        variant: "default",
      });
    }

    try {
      const result = await api.verifySignature(data);
      
      const status = result.isValid ? 'MATCH' : 'MISMATCH';
      const timestamp = Date.now();
      
      const event: ScanEvent = {
        id: crypto.randomUUID(),
        qris_id: result.qrisId || "UNKNOWN",
        schedule_id: selectedSchedule,
        status,
        geo_lat: latitude,
        geo_lng: longitude,
        photo_url: status === 'MISMATCH' ? "mock_photo_base64" : null,
        device_info: navigator.userAgent,
        reason: result.isValid ? null : "Signature verification failed",
        ts_client: timestamp
      };

      addScanEvent(event);
      
      setLastResult({
        status,
        qrisId: result.qrisId,
        timestamp
      });

    } catch (error) {
      console.error(error);
      setLastResult({
        status: 'ERROR',
        qrisId: null,
        timestamp: Date.now()
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setLastResult(null);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Schedule Selector */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-border/50 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <CalendarClock className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold">Pilih Jadwal Misa</span>
          </div>
          <Select value={selectedSchedule} onValueChange={setSelectedSchedule}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Pilih Jadwal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sat-17">Sabtu, 17:00 WIB</SelectItem>
              <SelectItem value="sun-06">Minggu, 06:00 WIB</SelectItem>
              <SelectItem value="sun-08">Minggu, 08:30 WIB</SelectItem>
              <SelectItem value="sun-10">Minggu, 11:00 WIB</SelectItem>
              <SelectItem value="sun-17">Minggu, 16:30 WIB</SelectItem>
              <SelectItem value="sun-19">Minggu, 19:00 WIB</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Progress Header */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-border/50 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-primary" />
              Status Sapu Bersih
            </h2>
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
              progress === 100 
                ? "bg-green-100 text-green-700" 
                : "bg-amber-100 text-amber-700"
            }`}>
              {progress}% Selesai
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {scannedIds.size} dari {totalActive} titik QRIS telah diperiksa
          </p>
        </div>

        {/* Main Content - Scanner */}
        <div className="mt-4">
          {lastResult ? (
            <StatusCard 
              status={lastResult.status}
              matchedQris={qrisList.find(q => q.id === lastResult.qrisId)}
              timestamp={lastResult.timestamp}
              onReset={handleReset}
            />
          ) : (
            <Scanner onScan={handleScan} isProcessing={isProcessing} />
          )}
        </div>
      </div>
    </Layout>
  );
}
