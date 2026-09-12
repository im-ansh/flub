"use client";

import { VoiceRoom as VoiceRoomType, useAppStore } from "@/store/app-store";
import { ArrowLeft, Mic, MicOff, Headphones, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useRealtimeKitClient, useRealtimeKitSelector, RealtimeKitProvider } from "@cloudflare/realtimekit-react";

function VoiceRoomInner({ room, onLeave, meeting }: { room: VoiceRoomType; onLeave: () => void, meeting: any }) {
  const { currentUser } = useAppStore();
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  
  const participantsObj = useRealtimeKitSelector(m => m.participants);
  const [error, setError] = useState<string | null>(null);

  // Auto-join once meeting is initialized
  useEffect(() => {
    if (meeting) {
      meeting.join().catch((e: Error) => {
        console.error("Failed to join meeting:", e);
        setError("Failed to connect to the meeting.");
      });
    }
    
    return () => {
      if (meeting) meeting.leave();
    };
  }, [meeting]);

  // Handle local mute/deafen updates
  useEffect(() => {
    if (meeting) {
      if (isMuted || isDeafened) {
        meeting.self.media.disableAudio();
      } else {
        meeting.self.media.enableAudio();
      }
    }
  }, [isMuted, isDeafened, meeting]);

  if (error) {
    return (
      <div className="flex-1 flex flex-col bg-background h-full items-center justify-center">
        <div className="p-6 max-w-md w-full bg-destructive/10 text-destructive border border-destructive/20 rounded-xl">
          <h3 className="font-semibold text-lg mb-2">Connection Error</h3>
          <p className="text-sm opacity-90">{error}</p>
          <button onClick={onLeave} className="mt-4 px-4 py-2 bg-destructive text-destructive-foreground rounded-md text-sm font-medium hover:opacity-90">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const participantsList = participantsObj ? Array.from(participantsObj.joined.values()) : [];

  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      {/* Audio tags for remote streams */}
      {participantsList.map(p => {
        if (p.id === meeting?.self?.id || isDeafened) return null;
        
        const track = p.audioTrack;
        if (!track) return null;
        
        return (
          <audio
            key={p.id}
            autoPlay
            ref={el => {
              if (el && track) {
                const stream = new MediaStream([track]);
                if (el.srcObject !== stream) el.srcObject = stream;
              }
            }}
          />
        );
      })}

      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onLeave} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-semibold text-sm text-foreground truncate">{room.name}</h2>
            <p className="text-[10px] text-emerald-600 font-medium">Cloudflare Realtime Kit</p>
          </div>
        </div>
        <button onClick={onLeave} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-destructive border border-destructive/30 hover:bg-destructive/10 transition-colors">
          <LogOut className="w-3.5 h-3.5" /> Disconnect
        </button>
      </div>

      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            
            {/* Current user */}
            <div className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center relative transition-colors ${!isMuted && !isDeafened ? "border-emerald-500 bg-emerald-500/10" : "border-border bg-card"}`}>
              <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-2xl mb-2">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "?"}
              </div>
              <span className="font-medium text-sm text-foreground">{currentUser.name || "User"} (You)</span>
              
              <div className="absolute bottom-3 right-3 flex gap-1">
                {isMuted && <div className="p-1.5 rounded-full bg-destructive text-destructive-foreground"><MicOff className="w-3 h-3" /></div>}
                {isDeafened && <div className="p-1.5 rounded-full bg-destructive text-destructive-foreground"><Headphones className="w-3 h-3" /></div>}
              </div>
            </div>

            {/* Other participants */}
            {participantsList.filter(p => p.id !== meeting?.self?.id).map((p) => {
              const isSpeaking = p.audioEnabled; 
              return (
                <div key={p.id} className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center relative ${isSpeaking ? "border-emerald-500/50 bg-emerald-500/5" : "border-border bg-card"}`}>
                  <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-2xl mb-2">
                    {p.name ? p.name.charAt(0).toUpperCase() : "?"}
                  </div>
                  <span className="font-medium text-sm text-foreground">{p.name || "Guest"}</span>
                  
                  {/* Remote Mute Indicator */}
                  {!p.audioEnabled && (
                     <div className="absolute bottom-3 right-3 p-1.5 rounded-full bg-muted text-muted-foreground">
                       <MicOff className="w-3 h-3" />
                     </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-20 border-t border-border bg-card flex items-center justify-center gap-4 shrink-0">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            isMuted || isDeafened ? "bg-destructive text-destructive-foreground" : "bg-foreground text-background hover:opacity-90"
          }`}
        >
          {isMuted || isDeafened ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <button
          onClick={() => setIsDeafened(!isDeafened)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            isDeafened ? "bg-destructive text-destructive-foreground" : "border border-border bg-card text-foreground hover:bg-accent"
          }`}
        >
          <Headphones className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export function VoiceRoom({ room, onLeave }: { room: VoiceRoomType; onLeave: () => void }) {
  const { currentUser } = useAppStore();
  const [meeting, initMeeting] = useRealtimeKitClient();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function connectToRealtimeKit() {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8788";
        
        // Fetch Auth Token
        const tokenRes = await fetch(`${API_URL}/api/voice-rooms/${room.id}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userName: currentUser.name })
        });
        
        const data = await tokenRes.json();
        
        if (!tokenRes.ok || !data.token) {
          throw new Error(data.error || "Failed to fetch Realtime Kit Auth Token");
        }

        if (!mounted) return;

        // Initialize Realtime Kit
        await initMeeting({
          authToken: data.token,
          defaults: {
            audio: true, // Join unmuted by default
            video: false
          }
        });

      } catch (err: any) {
        console.error("Voice Room Error:", err);
        if (mounted) setError(err.message);
      }
    }

    connectToRealtimeKit();

    return () => {
      mounted = false;
    };
  }, [room.id]); // eslint-disable-line

  if (error) {
    return (
      <div className="flex-1 flex flex-col bg-background h-full items-center justify-center">
        <div className="p-6 max-w-md w-full bg-destructive/10 text-destructive border border-destructive/20 rounded-xl">
          <h3 className="font-semibold text-lg mb-2">Connection Error</h3>
          <p className="text-sm opacity-90">{error}</p>
          <button onClick={onLeave} className="mt-4 px-4 py-2 bg-destructive text-destructive-foreground rounded-md text-sm font-medium hover:opacity-90">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <RealtimeKitProvider value={meeting} fallback={
      <div className="flex-1 flex flex-col bg-background h-full items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
           <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
           <p className="text-sm text-muted-foreground">Connecting to Voice Room...</p>
        </div>
      </div>
    }>
      <VoiceRoomInner room={room} onLeave={onLeave} meeting={meeting} />
    </RealtimeKitProvider>
  );
}
