"use client";

import { useAppStore } from "@/store/app-store";
import { Mic, Plus, Users, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function VoiceRoomsList() {
  const { activeServerId, voiceRooms, activeRoomId, connectVoiceRoomWebSocket, disconnectVoiceRoom, fetchVoiceRooms, setActiveRoomId, currentUser, deleteVoiceRoom } = useAppStore();
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (activeServerId && !activeRoomId) {
      fetchVoiceRooms(activeServerId);
      const interval = setInterval(() => {
        fetchVoiceRooms(activeServerId);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [activeServerId, activeRoomId, fetchVoiceRooms]);
  const [newRoomName, setNewRoomName] = useState("");

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim() || !activeServerId) return;

    try {
      await fetch(`${API_URL}/api/servers/${activeServerId}/voice-rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newRoomName.trim() }),
      });
      setNewRoomName("");
      setIsCreating(false);
      await fetchVoiceRooms(activeServerId);
    } catch (err) {
      console.error("Failed to create voice room:", err);
    }
  };

  if (!activeServerId) return null;

  return (
    <div className="flex-1 flex flex-col bg-background relative z-0">
      <div className="h-14 border-b border-border flex items-center justify-between px-6 shrink-0 bg-background/95 backdrop-blur-sm z-10 sticky top-0">
        <h2 className="font-semibold text-foreground flex items-center gap-2">
          <Mic className="w-5 h-5 text-muted-foreground" />
          Spatial Voice Stages
        </h2>
        <button 
          onClick={() => setIsCreating(true)}
          className="px-3 py-1.5 bg-foreground text-background text-xs font-semibold rounded-md hover:opacity-90 transition-opacity flex items-center gap-1 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> New Stage
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
        {isCreating && (
          <form onSubmit={handleCreateRoom} className="mb-6 bg-card border border-border p-4 rounded-xl shadow-sm flex items-center gap-3 animate-fade-in">
            <input
              type="text"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="Stage Name (e.g. Design Sync)"
              className="flex-1 bg-transparent border-none text-sm font-medium focus:outline-none focus:ring-0 placeholder:text-muted-foreground/50"
              autoFocus
            />
            <button type="button" onClick={() => setIsCreating(false)} className="text-xs font-medium text-muted-foreground hover:text-foreground px-2">Cancel</button>
            <button type="submit" disabled={!newRoomName.trim()} className="px-3 py-1.5 bg-foreground text-background text-xs font-semibold rounded-md hover:opacity-90 disabled:opacity-50 transition-opacity">Create</button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {voiceRooms.map(room => {
            const isActive = activeRoomId === room.id;
            return (
              <div 
                key={room.id}
                className={`group border rounded-xl overflow-hidden transition-all duration-200 ${isActive ? 'bg-card border-emerald-500/30 ring-1 ring-emerald-500/20' : 'bg-card border-border hover:border-border/80'}`}
              >
                <div className={`h-2 w-full ${isActive ? 'bg-emerald-500' : 'bg-muted group-hover:bg-muted-foreground/20'} transition-colors`} />
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-semibold text-foreground truncate pr-2">{room.name}</h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-muted/50 rounded text-xs font-medium text-muted-foreground">
                        <Users className="w-3 h-3" /> {((room.participants && room.participants.length > 0) ? room.participants.length : (typeof (room as any).currentCount === "number" ? (room as any).currentCount : ((room as any).current_count || 0)))}
                      </div>
                      {room.creatorId === currentUser.id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm("Delete this stage?")) {
                              deleteVoiceRoom(activeServerId, room.id);
                            }
                          }}
                          className="p-1 hover:text-red-500 rounded text-muted-foreground transition-colors"
                          title="Delete stage"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {isActive ? (
                    <button 
                      onClick={() => disconnectVoiceRoom()}
                      className="w-full py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Mic className="w-3.5 h-3.5" /> Disconnect
                    </button>
                  ) : (
                    <button 
                      onClick={() => { connectVoiceRoomWebSocket(room.id); setActiveRoomId(room.id); }}
                      className="w-full py-2 bg-muted hover:bg-foreground hover:text-background text-foreground text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2 border border-border hover:border-transparent shadow-sm"
                    >
                      <Mic className="w-3.5 h-3.5" /> Join Stage
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {voiceRooms.length === 0 && !isCreating && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 bg-muted/50 border border-border rounded-full flex items-center justify-center mb-4">
              <Mic className="w-6 h-6 text-muted-foreground/50" />
            </div>
            <p className="text-muted-foreground font-medium">No active spatial stages.</p>
            <p className="text-sm text-muted-foreground/70 mt-1">Create one to start a real-time discussion.</p>
          </div>
        )}
      </div>
    </div>
  );
}
