"use client";

import { useAppStore } from "@/store/app-store";
import { Mic, Lock, Shield, Zap } from "lucide-react";


export function VoiceRoomsList() {
  const { voiceRooms, activeServerId, voiceRoomWs } = useAppStore();

  

  return (
    <div className="flex-1 flex flex-col bg-background h-full relative">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold text-sm text-foreground">Voice Rooms</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 scrollbar-thin relative flex items-center justify-center">
        {/* Coming soon overlay */}
        <div className="max-w-md w-full glass rounded-2xl p-8 text-center shadow-2xl relative z-10 animate-scale-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-violet-500/25">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black text-foreground mb-3">Coming Soon</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-6">
            We're putting the finishing touches on our next-generation voice infrastructure. 
            Soon, you'll experience ultra-low latency, crystal-clear audio powered by Cloudflare Realtime Kit.
          </p>
          
          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="bg-muted/50 rounded-xl p-3">
              <Zap className="w-4 h-4 text-amber-400 mb-2" />
              <div className="text-xs font-semibold text-foreground">Zero Latency</div>
              <div className="text-[10px] text-muted-foreground">Global edge network</div>
            </div>
            <div className="bg-muted/50 rounded-xl p-3">
              <Shield className="w-4 h-4 text-emerald-400 mb-2" />
              <div className="text-xs font-semibold text-foreground">E2E Encrypted</div>
              <div className="text-[10px] text-muted-foreground">Secure by default</div>
            </div>
          </div>
        </div>

        {/* Blurred background mock */}
        <div className="absolute inset-0 p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-20 blur-sm pointer-events-none select-none">
           {[1, 2, 3, 4, 5, 6].map(i => (
             <div key={i} className="h-32 rounded-lg border border-border bg-card"></div>
           ))}
        </div>
      </div>
    </div>
  );
}
