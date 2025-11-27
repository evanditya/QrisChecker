import React from "react";
import { useLocation } from "wouter";
import { useAppStore } from "@/lib/store";
import { ShieldCheck, Wifi, WifiOff, LogOut } from "lucide-react";
import patternBg from "@assets/generated_images/subtle_gothic_arch_pattern_background.png";
import logoImg from "@assets/generated_images/emblem_of_jakarta_cathedral_for_app_logo.png";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const { isAuthenticated, logout, parish } = useAppStore();
  const [_, setLocation] = useLocation();

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans relative overflow-hidden flex flex-col">
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 z-0 opacity-40 pointer-events-none mix-blend-multiply"
        style={{ 
          backgroundImage: `url(${patternBg})`,
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat'
        }}
      />

      {/* Header */}
      <header className="relative z-10 bg-white/90 backdrop-blur-md border-b border-border shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
              <img src={logoImg} alt="Logo" className="w-8 h-8 object-contain" />
            </div>
            <div className="flex flex-col">
              <h1 className="font-serif text-lg font-bold text-primary leading-tight">
                {parish?.name || "Katedral Jakarta"}
              </h1>
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                QRIS Verification System
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div 
              className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border ${
                isOnline 
                  ? "bg-green-50 text-green-700 border-green-200" 
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span className="hidden sm:inline">{isOnline ? "Online" : "Offline"}</span>
            </div>

            {isAuthenticated && (
              <button 
                onClick={handleLogout}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 container mx-auto px-4 py-6 max-w-md w-full self-center">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-xs text-muted-foreground border-t border-border/50 bg-background/50 backdrop-blur-sm">
        <p>© 2025 Katedral Jakarta • Secure QRIS Checker</p>
      </footer>
    </div>
  );
}
