import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Loader2, Camera, Upload, XCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ScannerProps {
  onScan: (data: string) => void;
  isProcessing: boolean;
}

export default function Scanner({ onScan, isProcessing }: ScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const regionId = "html5qr-code-full-region";

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      setIsScanning(true);
      // Small delay to ensure DOM is ready
      await new Promise(r => setTimeout(r, 100));
      
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(regionId);
      }

      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // Success callback
          handleStop();
          onScan(decodedText);
        },
        (errorMessage) => {
          // Error callback (ignore frame errors)
        }
      );
    } catch (err) {
      console.error("Failed to start camera", err);
      setIsScanning(false);
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please ensure permissions are granted.",
        variant: "destructive"
      });
    }
  };

  const handleStop = async () => {
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
        setIsScanning(false);
      } catch (err) {
        console.error("Failed to stop camera", err);
      }
    }
  };

  // Mock Scan for development/desktop without camera
  const handleMockScan = (type: 'valid' | 'invalid') => {
    const mockValid = "00020101021226370011ID.JKATDRM.W5P01234567890209123456030312363004ID150810081234567502011153031234560403Jakarta53033605404123455630412QRKJ-ALTAR-01";
    const mockInvalid = "000201...QRKJ-FAKE-SIGNATURE...INVALID";
    onScan(type === 'valid' ? mockValid : mockInvalid);
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-4">
      <div className="relative aspect-square bg-black/5 rounded-2xl overflow-hidden border-2 border-dashed border-primary/20 flex items-center justify-center">
        {isScanning ? (
          <div id={regionId} className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-4 text-muted-foreground p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-2">
              <Camera className="w-8 h-8 text-primary/40" />
            </div>
            <p className="text-sm">
              Point camera at a QRIS sticker to verify its authenticity.
            </p>
          </div>
        )}

        {/* Scanner Overlay Guide (only visible when scanning) */}
        {isScanning && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-64 h-64 border-2 border-primary/50 rounded-lg relative">
              <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-primary -mt-1 -ml-1"></div>
              <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-primary -mt-1 -mr-1"></div>
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-primary -mb-1 -ml-1"></div>
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-primary -mb-1 -mr-1"></div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {!isScanning ? (
          <Button 
            size="lg" 
            className="w-full font-semibold shadow-lg bg-primary hover:bg-primary/90 text-white h-12 text-base"
            onClick={startCamera}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Verifying...
              </>
            ) : (
              <>
                <Camera className="mr-2 h-5 w-5" /> Scan QRIS
              </>
            )}
          </Button>
        ) : (
          <Button 
            variant="destructive" 
            size="lg" 
            className="w-full shadow-lg"
            onClick={handleStop}
          >
            Stop Camera
          </Button>
        )}

        {/* Dev Tools for Mockup */}
        <div className="grid grid-cols-2 gap-2 mt-2 opacity-50 hover:opacity-100 transition-opacity">
          <Button variant="outline" size="sm" onClick={() => handleMockScan('valid')} disabled={isScanning || isProcessing}>
            Simulate Valid
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleMockScan('invalid')} disabled={isScanning || isProcessing}>
            Simulate Invalid
          </Button>
        </div>
      </div>
    </div>
  );
}
