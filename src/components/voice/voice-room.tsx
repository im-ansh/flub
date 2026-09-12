"use client";

import { VoiceRoom as VoiceRoomType, useAppStore } from "@/store/app-store";
import { ArrowLeft, Mic, MicOff, Headphones, LogOut, Volume2, VolumeX, Radio, Users, Wifi, WifiOff } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRealtimeKitClient, useRealtimeKitSelector, RealtimeKitProvider } from "@cloudflare/realtimekit-react";

/* ────────────────── Animated Avatar ────────────────── */
function Avatar({ name, isSpeaking, isMuted, size = "lg" }: { name: string; isSpeaking?: boolean; isMuted?: boolean; size?: "sm" | "lg" }) {
  const letter = name ? name.charAt(0).toUpperCase() : "?";
  const colors = [
    "from-violet-500 to-purple-600",
    "from-blue-500 to-cyan-600",
    "from-emerald-500 to-teal-600",
    "from-orange-500 to-amber-600",
    "from-pink-500 to-rose-600",
    "from-indigo-500 to-blue-600",
  ];
  const color = colors[(name.charCodeAt(0) || 0) % colors.length];
  const sz = size === "lg" ? "w-20 h-20 text-3xl" : "w-10 h-10 text-lg";

  return (
    <div className="relative">
      {/* Speaking ring animation */}
      {isSpeaking && !isMuted && (
        <>
          <div className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping" style={{ animationDuration: "1.5s" }} />
          <div className="absolute -inset-1.5 rounded-full border-2 border-emerald-400/60 animate-pulse" />
        </>
      )}
      <div className={`${sz} rounded-full bg-gradient-to-br ${color} flex items-center justify-center font-bold text-white shadow-lg relative z-10`}>
        {letter}
      </div>
      {isMuted && (
        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center z-20 border-2 border-background">
          <MicOff className="w-2.5 h-2.5 text-white" />
        </div>
      )}
    </div>
  );
}

/* ────────────────── Participant Card ────────────────── */
function ParticipantCard({ name, isSpeaking, isMuted, isYou }: { name: string; isSpeaking: boolean; isMuted: boolean; isYou?: boolean }) {
  return (
    <div className={`
      relative rounded-2xl p-5 flex flex-col items-center gap-3 transition-all duration-500
      backdrop-blur-sm border
      ${isSpeaking && !isMuted
        ? "bg-emerald-500/10 border-emerald-500/40 shadow-lg shadow-emerald-500/10"
        : "bg-white/5 border-white/10"
      }
    `}>
      {/* Glow when speaking */}
      {isSpeaking && !isMuted && (
        <div className="absolute inset-0 rounded-2xl bg-emerald-500/5 animate-pulse pointer-events-none" />
      )}

      <Avatar name={name} isSpeaking={isSpeaking} isMuted={isMuted} />

      <div className="text-center z-10">
        <p className="font-semibold text-sm text-foreground truncate max-w-[120px]">
          {name}{isYou ? <span className="ml-1 text-xs text-muted-foreground font-normal">(You)</span> : ""}
        </p>
        <p className="text-xs mt-0.5">
          {isMuted
            ? <span className="text-red-400 flex items-center gap-1 justify-center"><MicOff className="w-2.5 h-2.5" />Muted</span>
            : <span className="text-emerald-400 flex items-center gap-1 justify-center"><Mic className="w-2.5 h-2.5" />Live</span>
          }
        </p>
      </div>
    </div>
  );
}

/* ────────────────── Control Button ────────────────── */
function ControlBtn({ onClick, active, danger, icon, label }: { onClick: () => void; active: boolean; danger?: boolean; icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={onClick}
        title={label}
        className={`
          w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200
          hover:scale-105 active:scale-95 shadow-lg
          ${danger && active
            ? "bg-red-500 text-white shadow-red-500/30"
            : active
              ? "bg-zinc-700 text-white"
              : "bg-white/10 backdrop-blur-sm text-foreground border border-white/10 hover:bg-white/15"
          }
        `}
      >
        {icon}
      </button>
      <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
    </div>
  );
}

/* ────────────────── Inner Room Component ────────────────── */
function VoiceRoomInner({ room, onLeave, meeting }: { room: VoiceRoomType; onLeave: () => void; meeting: any }) {
  const { currentUser } = useAppStore();
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectionState, setConnectionState] = useState<"connecting" | "connected" | "disconnected">("connecting");

  const participantsObj = useRealtimeKitSelector(m => m.participants);

  // Join the meeting
  useEffect(() => {
    if (!meeting) return;
    meeting.join()
      .then(() => {
        setHasJoined(true);
        setConnectionState("connected");
      })
      .catch((e: Error) => {
        console.error("Failed to join meeting:", e);
        setError("Failed to connect: " + e.message);
        setConnectionState("disconnected");
      });

    return () => {
      meeting.leave().catch(() => {});
    };
  }, [meeting]);

  // Toggle mute — only after joined; Self extends SelfMedia directly
  const handleMuteToggle = () => {
    if (!meeting?.self || !hasJoined) return;
    const next = !isMuted;
    setIsMuted(next);
    try {
      if (next) {
        meeting.self.disableAudio();
      } else {
        meeting.self.enableAudio();
      }
    } catch (e) {
      console.warn("Audio toggle error:", e);
    }
  };

  // Toggle deafen (no audio from others)
  const handleDeafenToggle = () => {
    setIsDeafened(d => !d);
  };

  const participantsList = participantsObj ? Array.from(participantsObj.joined.values()) : [];
  const others = participantsList.filter(p => p.id !== meeting?.self?.id);

  if (error) {
    return (
      <div className="flex-1 flex flex-col bg-background h-full items-center justify-center p-6">
        <div className="p-8 max-w-sm w-full rounded-2xl border border-red-500/20 bg-red-500/10 text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <WifiOff className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="font-bold text-lg text-foreground mb-2">Connection Failed</h3>
          <p className="text-sm text-muted-foreground mb-6">{error}</p>
          <button onClick={onLeave} className="w-full py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors">
            Leave Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background h-full relative overflow-hidden">
      {/* Background gradient blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Hidden audio elements for remote streams */}
      {!isDeafened && others.map(p => {
        const track = (p as any).audioTrack;
        if (!track) return null;
        return (
          <audio key={p.id} autoPlay ref={el => {
            if (el && track) {
              const s = new MediaStream([track]);
              if (el.srcObject !== s) el.srcObject = s;
            }
          }} />
        );
      })}

      {/* Header */}
      <div className="h-16 border-b border-border/50 flex items-center justify-between px-5 shrink-0 backdrop-blur-sm bg-background/80 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onLeave} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${connectionState === "connected" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-foreground">{room.name}</h2>
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${connectionState === "connected" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                <span className="text-[10px] text-muted-foreground font-medium capitalize">{connectionState}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent/50 text-xs text-muted-foreground font-medium">
            <Users className="w-3 h-3" />
            {participantsList.length + 1}
          </div>
          <button
            onClick={onLeave}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Leave
          </button>
        </div>
      </div>

      {/* Participants grid */}
      <div className="flex-1 p-8 overflow-y-auto z-10">
        {!hasJoined ? (
          <div className="h-full flex flex-col items-center justify-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" style={{ animationDirection: "reverse", animationDuration: "0.7s" }} />
              </div>
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground">Joining Voice Room...</p>
              <p className="text-sm text-muted-foreground mt-1">Connecting to Cloudflare Realtime Kit</p>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              <ParticipantCard
                name={currentUser.name || "You"}
                isSpeaking={!isMuted}
                isMuted={isMuted || isDeafened}
                isYou
              />
              {others.map(p => (
                <ParticipantCard
                  key={p.id}
                  name={(p as any).name || "Guest"}
                  isSpeaking={(p as any).audioEnabled || false}
                  isMuted={!(p as any).audioEnabled}
                />
              ))}
            </div>

            {others.length === 0 && (
              <div className="mt-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-accent/50 flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-muted-foreground/50" />
                </div>
                <p className="text-sm text-muted-foreground">Waiting for others to join...</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Share the server invite to bring people in</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div className="shrink-0 border-t border-border/50 backdrop-blur-sm bg-background/80 z-10">
        <div className="h-24 flex items-center justify-center gap-6 px-8">
          <ControlBtn
            onClick={handleMuteToggle}
            active={isMuted}
            danger
            icon={isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            label={isMuted ? "Unmute" : "Mute"}
          />
          <ControlBtn
            onClick={handleDeafenToggle}
            active={isDeafened}
            danger
            icon={isDeafened ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            label={isDeafened ? "Undeafen" : "Deafen"}
          />
          <ControlBtn
            onClick={onLeave}
            active={true}
            danger
            icon={<LogOut className="w-5 h-5" />}
            label="Leave"
          />
        </div>
      </div>
    </div>
  );
}

/* ────────────────── Exported VoiceRoom ────────────────── */
export function VoiceRoom({ room, onLeave }: { room: VoiceRoomType; onLeave: () => void }) {
  const { currentUser } = useAppStore();
  const [meeting, initMeeting] = useRealtimeKitClient();
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let mounted = true;

    async function connect() {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8788";
        const tokenRes = await fetch(`${API_URL}/api/voice-rooms/${room.id}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userName: currentUser.name || "User" }),
        });

        const data = await tokenRes.json();
        if (!tokenRes.ok || !data.token) {
          throw new Error(data.error || "Failed to get auth token");
        }
        if (!mounted) return;

        await initMeeting({
          authToken: data.token,
          defaults: { audio: true, video: false },
        });
      } catch (err: any) {
        console.error("VoiceRoom init error:", err);
        if (mounted) setError(err.message);
      }
    }

    connect();
    return () => { mounted = false; };
  }, [room.id]); // eslint-disable-line

  if (error) {
    return (
      <div className="flex-1 flex flex-col bg-background h-full items-center justify-center p-6">
        <div className="p-8 max-w-sm w-full rounded-2xl border border-red-500/20 bg-red-500/10 text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <WifiOff className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="font-bold text-lg text-foreground mb-2">Connection Error</h3>
          <p className="text-sm text-muted-foreground mb-6">{error}</p>
          <button onClick={onLeave} className="w-full py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <RealtimeKitProvider
      value={meeting}
      fallback={
        <div className="flex-1 flex flex-col bg-background h-full items-center justify-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" style={{ animationDirection: "reverse", animationDuration: "0.7s" }} />
            </div>
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground">Authenticating...</p>
            <p className="text-sm text-muted-foreground mt-1">Getting Realtime Kit session</p>
          </div>
        </div>
      }
    >
      <VoiceRoomInner room={room} onLeave={onLeave} meeting={meeting} />
    </RealtimeKitProvider>
  );
}
