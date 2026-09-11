"use client";

import { VoiceRoom as VoiceRoomType, useAppStore } from "@/store/app-store";
import { ArrowLeft, Mic, MicOff, Headphones, LogOut } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";

export function VoiceRoom({ room, onLeave }: { room: VoiceRoomType; onLeave: () => void }) {
  const { currentUser, voiceRoomParticipants, localPeerId, connectVoiceRoomWebSocket, sendVoiceSignaling, disconnectVoiceRoom } = useAppStore();
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [iceServers, setIceServers] = useState<RTCIceServer[]>([{ urls: "stun:stun.l.google.com:19302" }]);
  
  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Record<string, RTCPeerConnection>>({});
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  
  const ICE_SERVERS = {
    iceServers
  };

  const createPeerConnection = useCallback((targetPeerId: string) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendVoiceSignaling({
          type: "ice-candidate",
          targetPeerId,
          peerId: localPeerId,
          userId: currentUser.id,
          candidate: event.candidate
        });
      }
    };

    pc.ontrack = (event) => {
      setRemoteStreams(prev => ({ ...prev, [targetPeerId]: event.streams[0] }));
    };

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    peersRef.current[targetPeerId] = pc;
    return pc;
  }, [currentUser.id, localPeerId, sendVoiceSignaling, iceServers]);

  useEffect(() => {
    // 1. Fetch ICE Servers (TURN)
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8788";
    fetch(API_URL + "/api/turn")
      .then(res => res.json())
      .then(data => {
        if (data.iceServers) {
           // Handle array or object
           const servers = Array.isArray(data.iceServers) ? data.iceServers : [data.iceServers];
           setIceServers(servers);
        }
      })
      .catch(e => console.warn("TURN fetch failed", e))
      .finally(() => {
        // 2. Get local audio
        navigator.mediaDevices.getUserMedia({ audio: true, video: false })
          .then(stream => {
            localStreamRef.current = stream;
            // 3. Connect to signaling server
            connectVoiceRoomWebSocket(room.id);
          })
          .catch(err => {
            console.error("Failed to get microphone", err);
            alert("Microphone access is required for voice rooms.");
            onLeave();
          });
      });

    return () => {
      disconnectVoiceRoom();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(t => t.stop());
      }
      Object.values(peersRef.current).forEach(pc => pc.close());
    };
  }, [room.id]); // eslint-disable-line

  // Handle incoming signaling
  useEffect(() => {
    const handleSignaling = async (e: Event) => {
      const msg = (e as CustomEvent).detail;
      if (msg.targetPeerId !== localPeerId) return; // Not for me

      let pc = peersRef.current[msg.peerId];

      if (msg.type === "offer") {
        if (!pc) pc = createPeerConnection(msg.peerId);
        await pc.setRemoteDescription(new RTCSessionDescription(msg.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        sendVoiceSignaling({ type: "answer", targetPeerId: msg.peerId, peerId: localPeerId, userId: currentUser.id, answer });
      } 
      else if (msg.type === "answer") {
        if (pc) await pc.setRemoteDescription(new RTCSessionDescription(msg.answer));
      } 
      else if (msg.type === "ice-candidate") {
        if (pc) await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
      }
    };

    window.addEventListener("voice-signaling", handleSignaling);
    return () => window.removeEventListener("voice-signaling", handleSignaling);
  }, [currentUser.id, createPeerConnection, sendVoiceSignaling]);

  // When a new peer joins, we create an offer
  useEffect(() => {
    const initiateCall = async (newPeerId: string) => {
      if (peersRef.current[newPeerId]) return; // Already have connection
      const pc = createPeerConnection(newPeerId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      sendVoiceSignaling({ type: "offer", targetPeerId: newPeerId, peerId: localPeerId, userId: currentUser.id, offer });
    };

    (voiceRoomParticipants || []).forEach(p => {
      if (p.peerId !== localPeerId && !peersRef.current[p.peerId]) {
        if (localPeerId && p.peerId && localPeerId > p.peerId) {
          initiateCall(p.peerId);
        }
      }
    });
    
    // Cleanup peers that left
    Object.keys(peersRef.current).forEach(peerId => {
      if (!voiceRoomParticipants.find(p => p.peerId === peerId)) {
        peersRef.current[peerId].close();
        delete peersRef.current[peerId];
        setRemoteStreams(prev => {
          const next = { ...prev };
          delete next[peerId];
          return next;
        });
      }
    });
  }, [voiceRoomParticipants, currentUser.id, createPeerConnection, sendVoiceSignaling]);

  // Handle audio attachment
  useEffect(() => {
    Object.entries(remoteStreams).forEach(([peerId, stream]) => {
      const audioEl = audioRefs.current[peerId];
      if (audioEl && audioEl.srcObject !== stream) {
        audioEl.srcObject = stream;
      }
    });
  }, [remoteStreams]);

  // Handle Mute
  useEffect(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !isMuted && !isDeafened;
      });
    }
  }, [isMuted, isDeafened]);

  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      {/* Hidden audio elements for remote streams */}
      {Object.entries(remoteStreams).map(([peerId]) => (
        <audio
          key={peerId}
          ref={el => { if (el) audioRefs.current[peerId] = el; }}
          autoPlay
          muted={isDeafened}
        />
      ))}

      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onLeave} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-semibold text-sm text-foreground truncate">{room.name}</h2>
            <p className="text-[10px] text-emerald-600 font-medium">Voice Connected</p>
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
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <span className="font-medium text-sm text-foreground">{currentUser.name} (You)</span>
              
              <div className="absolute bottom-3 right-3 flex gap-1">
                {isMuted && <div className="p-1.5 rounded-full bg-destructive text-destructive-foreground"><MicOff className="w-3 h-3" /></div>}
                {isDeafened && <div className="p-1.5 rounded-full bg-destructive text-destructive-foreground"><Headphones className="w-3 h-3" /></div>}
              </div>
            </div>

            {/* Other participants */}
            {(voiceRoomParticipants || []).filter(p => p.peerId !== localPeerId).map((p) => {
              const hasStream = !!remoteStreams[p.peerId];
              return (
                <div key={p.peerId} className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center relative ${hasStream ? "border-emerald-500/50 bg-emerald-500/5" : "border-border bg-card"}`}>
                  <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-2xl mb-2">
                    {p.userName ? p.userName.charAt(0).toUpperCase() : "?"}
                  </div>
                  <span className="font-medium text-sm text-foreground">{p.userName}</span>
                  {!hasStream && <span className="text-[10px] text-muted-foreground mt-1">Connecting...</span>}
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
