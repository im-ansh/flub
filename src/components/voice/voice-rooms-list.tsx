"use client";

import { useAppStore } from "@/store/app-store";
import { Mic, Plus, Users } from "lucide-react";
import { useState } from "react";
import { VoiceRoom } from "./voice-room";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "http://localhost:8788";

export function VoiceRoomsList() {
  const { voiceRooms, activeServerId, currentUser, fetchVoiceRooms } = useAppStore();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState(5);
  const [loading, setLoading] = useState(false);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  if (activeRoomId) {
    const room = voiceRooms.find((r) => r.id === activeRoomId);
    if (room) return <VoiceRoom room={room} onLeave={() => setActiveRoomId(null)} />;
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !activeServerId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/servers/${activeServerId}/voice-rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), maxParticipants: capacity, creatorId: currentUser.id })
      });
      if (!res.ok) throw new Error("Failed to create room");
      await fetchVoiceRooms(activeServerId);
      setShowCreate(false);
      setName("");
      setCapacity(5);
    } catch (err) {}
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-background h-full relative">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold text-sm text-foreground">Voice Rooms</span>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity">
          <Plus className="w-3 h-3" /> New Room
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        {voiceRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <Mic className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <h3 className="text-sm font-medium text-foreground mb-1">No voice rooms</h3>
            <p className="text-xs text-muted-foreground max-w-xs">Create a room to start talking with your community.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {voiceRooms.map((room) => {
              const isFull = room.participants.length >= room.maxParticipants;
              return (
                <div key={room.id} className="p-4 rounded-lg border border-border bg-card flex flex-col h-full">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-sm font-semibold text-foreground truncate pr-2">{room.name}</h3>
                    <div className="flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground shrink-0">
                      <Users className="w-2.5 h-2.5" />
                      {room.participants.length}/{room.maxParticipants}
                    </div>
                  </div>
                  
                  {room.participants.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4 flex-1">
                      {room.participants.map((p, i) => (
                        <div key={i} className="w-6 h-6 rounded-md bg-foreground text-background flex items-center justify-center text-[9px] font-medium" title={p}>
                          {p.charAt(0).toUpperCase()}
                        </div>
                      ))}
                    </div>
                  )}

                  <button onClick={() => setActiveRoomId(room.id)} disabled={isFull} className={`w-full py-1.5 mt-auto rounded-md text-xs font-medium transition-all ${isFull ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-foreground text-background hover:opacity-90"}`}>
                    {isFull ? "Room Full" : "Join Voice"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowCreate(false)}>
          <div className="w-full max-w-sm bg-card border border-border rounded-lg p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-sm font-semibold text-foreground mb-4">Create Voice Room</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Room Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 transition-all" autoFocus />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Max Participants: {capacity}</label>
                <input type="range" min="2" max="25" value={capacity} onChange={(e) => setCapacity(parseInt(e.target.value))} className="w-full accent-foreground" />
              </div>
              <div className="flex gap-2 justify-end mt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="px-3 py-1.5 rounded-md text-xs font-medium border border-border text-muted-foreground hover:bg-accent transition-colors">Cancel</button>
                <button type="submit" disabled={!name.trim() || loading} className="px-4 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
