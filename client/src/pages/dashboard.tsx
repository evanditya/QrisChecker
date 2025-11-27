import React, { useState } from "react";
import { useAppStore, ScanEvent } from "@/lib/store";
import { api } from "@/lib/mock-api";
import Layout from "@/components/layout";
import Scanner from "@/components/scanner";
import StatusCard from "@/components/status-card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { CheckCircle2, ListTodo } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function DashboardPage() {
  const { qrisList, addScanEvent, scanQueue } = useAppStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<{
    status: 'MATCH' | 'MISMATCH' | 'ERROR';
    qrisId: string | null;
    timestamp: number;
  } | null>(null);

  // Checklist logic
  const totalActive = qrisList.filter(q => q.is_active).length;
  const scannedIds = new Set(scanQueue.filter(s => s.status === 'MATCH').map(s => s.qris_id));
  const progress = Math.round((scannedIds.size / totalActive) * 100);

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
      } else {
        console.log("Geolocation is not supported by this browser.");
      }
    } catch (error) {
      console.error("Error getting location:", error);
      // Continue without location, but maybe warn user
      toast({
        title: "Location Access",
        description: "Could not get precise location. Scan will be recorded without coordinates.",
        variant: "default", // Warning-ish
      });
    }

    try {
      const result = await api.verifySignature(data);
      
      const status = result.isValid ? 'MATCH' : 'MISMATCH';
      const timestamp = Date.now();
      
      // In a real app, we'd capture photo here if MISMATCH
      
      const event: ScanEvent = {
        id: crypto.randomUUID(),
        qris_id: result.qrisId || "UNKNOWN",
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
        {/* Progress Header */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-border/50 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-primary" />
              Daily Checklist
            </h2>
            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">
              {progress}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {scannedIds.size} of {totalActive} locations verified today
          </p>
        </div>

        <Tabs defaultValue="scan" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="scan">Scan QRIS</TabsTrigger>
            <TabsTrigger value="list">Locations List</TabsTrigger>
          </TabsList>

          <TabsContent value="scan" className="mt-0">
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
          </TabsContent>

          <TabsContent value="list" className="mt-0">
            <Card className="divide-y divide-border/50">
              {qrisList.map((qris) => {
                const isScanned = scannedIds.has(qris.id);
                return (
                  <div key={qris.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                    <div className="space-y-1">
                      <p className={`font-medium text-sm ${isScanned ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                        {qris.location_label}
                      </p>
                      <p className="text-[10px] text-muted-foreground font-mono">
                        {qris.id}
                      </p>
                    </div>
                    {isScanned ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/20" />
                    )}
                  </div>
                );
              })}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
