"use client";

import { useAppStore } from "@/store/app-store";
import { ArrowLeft, Send, Users, Pin, Bookmark, Trash2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "http://localhost:8788";

export function RoomView({ onBack }: { onBack: () => void }) {
  const { activeRoomId, discussionRooms, roomMessages, sendRoomMessage, connectRoomWebSocket, currentUser, togglePin, toggleBookmark, bookmarkedMessages } = useAppStore();
  const room = discussionRooms.find((r) => r.id === activeRoomId);
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeRoomId) {
      connectRoomWebSocket(activeRoomId);
      
      const loadHistory = () => {
        fetch(`${API_URL}/api/rooms/${activeRoomId}/messages`, { cache: 'no-store' })
          .then(r => r.json())
          .then(msgs => {
            if (msgs && Array.isArray(msgs)) {
               useAppStore.setState(s => ({
                 roomMessages: {
                   ...s.roomMessages,
                   [activeRoomId]: msgs.map(m => ({
                     id: m.id,
                     userId: m.user_id,
                     userName: m.user_name,
                     userAvatar: m.user_avatar,
                     content: m.content,
                     timestamp: new Date(m.timestamp),
                     channelId: activeRoomId,
                     is_pinned: m.is_pinned === 1 || m.is_pinned === true
                   }))
                 }
               }));
            }
          })
          .catch(console.error);
      };

      loadHistory();
      // Removed interval polling, relying on WebSockets
      window.addEventListener("focus", loadHistory);

      return () => {
        // clearInterval(interval);
        window.removeEventListener("focus", loadHistory);
      };
    }
  }, [activeRoomId, connectRoomWebSocket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roomMessages, activeRoomId]);

  if (!room) return null;
  const messages = roomMessages[room.id] || [];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      const content = message.trim();
      setMessage("");
      // Optimistic update
      const tempId = `temp-${Date.now()}`;
      useAppStore.setState(s => ({
        roomMessages: {
          ...s.roomMessages,
          [room.id]: [...(s.roomMessages[room.id] || []), {
            id: tempId,
            userId: currentUser.id,
            userName: currentUser.name,
            userAvatar: currentUser.avatar,
            content,
            timestamp: new Date(),
            channelId: room.id
          }]
        }
      }));
      
      // WebSockets broadcast will be handled by the server after DB insertion
      try {
        await fetch(`${API_URL}/api/rooms/${room.id}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: tempId, userId: currentUser.id, userName: currentUser.name, content })
        });
      } catch (err) {}
    }
  };

  const formatDate = (d: Date | number | string) => new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  return (
    <div className="flex flex-col flex-1 bg-background h-full">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-semibold text-sm text-foreground truncate">{room.name}</h2>
            <p className="text-[10px] text-muted-foreground truncate">{room.topic}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50/50 px-2.5 py-1 rounded-full border border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/20">
          <Users className="w-3.5 h-3.5" />
          {room.currentCount}/{room.maxCapacity}
        </div>
      </div>

      {(() => {
        const pinnedMessages = messages.filter(m => m.is_pinned);
        if (pinnedMessages.length === 0) return null;
        return (
          <div className="bg-card border-b border-border shadow-sm px-5 py-2 flex flex-col gap-1 z-10 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-1">
              <Pin className="w-3.5 h-3.5" /> {pinnedMessages.length} Pinned Messages
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {pinnedMessages.map((msg) => (
                <div key={msg.id} className="min-w-[200px] max-w-[300px] bg-muted/50 rounded border border-border p-2 flex flex-col gap-1 shrink-0 cursor-pointer hover:bg-accent transition-colors" onClick={() => {
                  const el = document.getElementById(`message-${msg.id}`);
                  if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("bg-indigo-500/20"); setTimeout(() => el.classList.remove("bg-indigo-500/20"), 2000); }
                }}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-foreground truncate">{msg.userName}</span>
                    <button onClick={(e) => { e.stopPropagation(); togglePin(msg.id, false); }} className="text-muted-foreground hover:text-red-500 transition-colors" title="Unpin"><Trash2 className="w-3 h-3" /></button>
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-2 break-words">{msg.content}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">
        <div className="max-w-3xl space-y-3">
          {messages.map((msg, idx) => {
            const isMe = msg.userId === currentUser.id;
            const isConsecutive = idx > 0 && messages[idx - 1].userId === msg.userId && new Date(msg.timestamp).getTime() - new Date(messages[idx - 1].timestamp).getTime() < 60000;

            return (
              <div key={msg.id} id={`message-${msg.id}`} className={`relative flex group px-2 py-1 rounded-md hover:bg-muted/50 transition-colors ${isConsecutive ? "mt-0" : "mt-3"}`}>
                {!isConsecutive ? (
                  <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center font-medium text-xs shrink-0 mr-3 mt-0.5">
                    {msg.userName?.charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <div className="w-8 mr-3 shrink-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span className="text-[10px] text-muted-foreground">{formatDate(msg.timestamp)}</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="absolute right-2 -top-3 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 bg-card border border-border shadow-sm rounded-md px-1 py-0.5 z-10 transition-opacity">
                    <button onClick={() => togglePin(msg.id, !msg.is_pinned)} className={`p-1 hover:bg-muted rounded ${msg.is_pinned ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} title={msg.is_pinned ? "Unpin" : "Pin"}><Pin className="w-3 h-3"/></button>
                    <button onClick={() => toggleBookmark(msg.id)} className={`p-1 hover:bg-muted rounded ${bookmarkedMessages?.some(b => b.id === msg.id) ? "text-blue-400" : "text-muted-foreground hover:text-foreground"}`} title="Bookmark"><Bookmark className="w-3 h-3"/></button>
                  </div>
                  
                  {!isConsecutive && (
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span className="font-medium text-xs text-foreground">{msg.userName}</span>
                      {isMe && <span className="text-[9px] font-medium px-1 py-px rounded bg-muted text-muted-foreground">you</span>}
                      <span className="text-[10px] text-muted-foreground">{formatDate(msg.timestamp)}</span>
                      {msg.is_pinned && <Pin className="w-3 h-3 text-indigo-500 ml-1" />}
                    </div>
                  )}
                  <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="p-4 shrink-0 bg-background border-t border-border">
        <form onSubmit={handleSend} className="flex gap-2 max-w-3xl">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Message ${room.name}...`}
            className="flex-1 bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all"
          />
          <button
            type="submit"
            disabled={!message.trim()}
            className="w-10 h-10 rounded-xl bg-foreground text-background flex items-center justify-center hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity shrink-0 shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
