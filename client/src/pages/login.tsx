import React, { useState } from "react";
import { useLocation } from "wouter";
import { useAppStore } from "@/lib/store";
import { api } from "@/lib/mock-api";
import { toast } from "@/hooks/use-toast";
import PinInput from "@/components/pin-input";
import logoImg from "@assets/generated_images/emblem_of_jakarta_cathedral_for_app_logo.png";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [_, setLocation] = useLocation();
  const { login } = useAppStore();

  const handleLogin = async (pin: string) => {
    setIsLoading(true);
    try {
      const response = await api.login(pin);
      login(response.session_token, response.parish, response.qris_list);
      toast({
        title: "Session Started",
        description: `Welcome back, Petugas ${response.parish.name}`,
      });
      setLocation("/dashboard");
    } catch (error) {
      toast({
        title: "Authentication Failed",
        description: "Invalid PIN code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden p-4">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>
      </div>

      <div className="w-full max-w-md relative z-10 space-y-8 text-center">
        <div className="space-y-4 flex flex-col items-center animate-in slide-in-from-bottom-4 duration-700 fade-in">
          <div className="w-24 h-24 rounded-full bg-white shadow-xl flex items-center justify-center p-1 ring-4 ring-primary/10 mb-4">
             <img src={logoImg} alt="Katedral Logo" className="w-16 h-16 object-contain" />
          </div>
          
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-bold text-primary tracking-tight">
              Katedral Jakarta
            </h1>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
              QRIS Verification System
            </p>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg border border-white/50 shadow-xl rounded-2xl p-8 animate-in slide-in-from-bottom-8 duration-700 fade-in delay-150">
          <div className="mb-6 space-y-1">
            <h2 className="text-lg font-semibold text-foreground">Officer Login</h2>
            <p className="text-sm text-muted-foreground">Enter your 6-digit secure PIN</p>
          </div>
          
          <PinInput onSubmit={handleLogin} isLoading={isLoading} />
          
          <p className="mt-6 text-xs text-muted-foreground/60">
            Authorized personnel only. All access is logged.
          </p>
        </div>
      </div>
    </div>
  );
}
