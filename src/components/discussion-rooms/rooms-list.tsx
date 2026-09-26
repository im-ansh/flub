"use client";

import { useAppStore } from "@/store/app-store";
import { MessageCircle, Plus, Users, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { RoomView } from "./room-view";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function RoomsList() {
  const { discussionRooms, activeRoomId, setActiveRoomId, activeServerId, currentUser, fetchDiscussionRooms, deleteDiscussionRoom } = useAppStore();
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    if (activeServerId && !activeRoomId) {
      fetchDiscussionRooms(activeServerId);
      const interval = setInterval(() => {
        fetchDiscussionRooms(activeServerId);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [activeServerId, activeRoomId, fetchDiscussionRooms]);
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [capacity, setCapacity] = useState(10);
  const [loading, setLoading] = useState(false);

  if (activeRoomId) {
    return <RoomView onBack={() => setActiveRoomId(null)} />;
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !activeServerId) return;
    setLoading(true);
    try {
      await fetch(`${API_URL}/api/servers/${activeServerId}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), topic: topic.trim(), maxCapacity: capacity, creatorId: currentUser.id })
      });
      await fetchDiscussionRooms(activeServerId);
      setShowCreate(false);
      setName("");
      setTopic("");
      setCapacity(10);
    } catch (err) {}
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-background h-full relative">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold text-sm text-foreground">Discussion Rooms</span>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity">
          <Plus className="w-3 h-3" /> New Room
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        {discussionRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <MessageCircle className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <h3 className="text-sm font-medium text-foreground mb-1">No active rooms</h3>
            <p className="text-xs text-muted-foreground max-w-xs">Rooms are ephemeral spaces for focused discussion. They close when empty.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {discussionRooms.map((room) => {
              const currentCount = typeof room.currentCount === "number" ? room.currentCount : ((room as any).current_count || 0);
              const maxCapacity = room.maxCapacity || (room as any).max_capacity || 10;
              const isFull = currentCount >= maxCapacity;
              return (
                <div key={room.id} className="p-4 rounded-lg border border-border bg-card flex flex-col h-full">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-sm font-semibold text-foreground truncate pr-2">{room.name}</h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${isFull ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-muted text-muted-foreground"}`}>
                        <Users className="w-2.5 h-2.5" />
                        {currentCount}/{maxCapacity}
                      </div>
                      {room.creatorId === currentUser.id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm("Close this room?") && activeServerId) {
                              deleteDiscussionRoom(activeServerId, room.id);
                            }
                          }}
                          className="p-1 hover:text-red-500 rounded text-muted-foreground transition-colors"
                          title="Delete room"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 flex-1 mb-4">{room.topic || "No topic"}</p>
                  <button onClick={() => setActiveRoomId(room.id)} disabled={isFull} className={`w-full py-1.5 rounded-md text-xs font-medium transition-all ${isFull ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-foreground text-background hover:opacity-90"}`}>
                    {isFull ? "Room Full" : "Join Room"}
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
            <h2 className="text-sm font-semibold text-foreground mb-4">Create Discussion Room</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Room Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 transition-all" autoFocus />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Topic</label>
                <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 transition-all" />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Capacity: {capacity}</label>
                <input type="range" min="2" max="50" value={capacity} onChange={(e) => setCapacity(parseInt(e.target.value))} className="w-full accent-foreground" />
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
