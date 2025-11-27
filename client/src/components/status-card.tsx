import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, XCircle, MapPin, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { QrisItem } from "@/lib/store";

interface StatusCardProps {
  status: 'MATCH' | 'MISMATCH' | 'ERROR';
  scannedData?: string;
  matchedQris?: QrisItem;
  timestamp: number;
  onReset: () => void;
}

export default function StatusCard({ status, scannedData, matchedQris, timestamp, onReset }: StatusCardProps) {
  const isMatch = status === 'MATCH';
  const isMismatch = status === 'MISMATCH';
  
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full"
      >
        <Card className={`border-2 overflow-hidden shadow-xl ${
          isMatch ? 'border-green-500/50' : 'border-destructive/50'
        }`}>
          {/* Status Header Banner */}
          <div className={`p-6 flex flex-col items-center justify-center text-center gap-3 ${
            isMatch 
              ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' 
              : 'bg-red-50 dark:bg-red-900/20 text-destructive'
          }`}>
            {isMatch ? (
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center mb-2 animate-in zoom-in duration-300">
                <CheckCircle2 className="w-10 h-10" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center mb-2 animate-in zoom-in duration-300">
                <XCircle className="w-10 h-10" />
              </div>
            )}
            
            <div>
              <h2 className="text-2xl font-bold font-serif tracking-tight">
                {isMatch ? "✅ MATCH" : "❌ MISMATCH"}
              </h2>
              <p className="text-sm opacity-90 mt-1 font-medium">
                {isMatch ? "QRIS Asli & Terverifikasi" : "QRIS Palsu / Tidak Dikenali"}
              </p>
            </div>
          </div>

          <CardContent className="p-6 space-y-4 bg-card">
            {matchedQris && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg border border-border/50">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Lokasi</p>
                    <p className="font-serif font-semibold text-lg text-foreground">{matchedQris.location_label}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                    <p className="text-[10px] font-medium text-muted-foreground uppercase">Merchant</p>
                    <p className="font-medium text-sm truncate" title={matchedQris.merchant_name_ref}>
                      {matchedQris.merchant_name_ref}
                    </p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                    <p className="text-[10px] font-medium text-muted-foreground uppercase">Kota</p>
                    <p className="font-medium text-sm">
                      {matchedQris.merchant_city_ref}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {isMismatch && (
              <div className="p-4 bg-destructive/5 rounded-lg border border-destructive/20 text-sm text-destructive-foreground space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="w-4 h-4" />
                  <span>Peringatan Keamanan</span>
                </div>
                <p className="opacity-90">
                  QR code ini tidak sesuai dengan data resmi Katedral Jakarta. Foto bukti telah diambil secara otomatis untuk audit.
                </p>
              </div>
            )}

            <div className="pt-4 flex items-center justify-between text-xs text-muted-foreground border-t border-border/50">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{format(new Date(timestamp), "d MMM yyyy", { locale: id })}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{format(new Date(timestamp), "HH:mm:ss")}</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="p-6 pt-0 bg-card">
            <Button 
              onClick={onReset} 
              className="w-full" 
              variant={isMatch ? "default" : "destructive"}
            >
              Scan QRIS Berikutnya
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
