"use client";

import { useAppStore } from "@/store/app-store";
import { ArrowLeft, Send, Users } from "lucide-react";
import { useState, useEffect, useRef } from "react";

export function RoomView({ onBack }: { onBack: () => void }) {
  const { activeRoomId, discussionRooms, roomMessages, sendRoomMessage, connectRoomWebSocket, currentUser } = useAppStore();
  const room = discussionRooms.find((r) => r.id === activeRoomId);
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeRoomId) connectRoomWebSocket(activeRoomId);
  }, [activeRoomId, connectRoomWebSocket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roomMessages, activeRoomId]);

  if (!room) return null;
  const messages = roomMessages[room.id] || [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      sendRoomMessage(room.id, message.trim());
      setMessage("");
    }
  };

  const formatDate = (d: Date | number | string) => new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  return (
    <div className="flex flex-col flex-1 bg-background h-full">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-semibold text-sm text-foreground truncate">{room.name}</h2>
            <p className="text-[10px] text-muted-foreground truncate">{room.topic}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50/50 px-2.5 py-1 rounded-full border border-emerald-100">
          <Users className="w-3.5 h-3.5" />
          {room.currentCount}/{room.maxCapacity}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">
        <div className="max-w-3xl space-y-3">
          {messages.map((msg, idx) => {
            const isMe = msg.userId === currentUser.id;
            const isConsecutive = idx > 0 && messages[idx - 1].userId === msg.userId && new Date(msg.timestamp).getTime() - new Date(messages[idx - 1].timestamp).getTime() < 60000;

            return (
              <div key={msg.id} className={`flex group px-2 py-1 rounded-md hover:bg-muted/50 transition-colors ${isConsecutive ? "mt-0" : "mt-3"}`}>
                {!isConsecutive ? (
                  <div className="w-8 h-8 rounded-md bg-foreground text-background flex items-center justify-center font-medium text-xs shrink-0 mr-3 mt-0.5">
                    {msg.userName.charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <div className="w-8 mr-3 shrink-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span className="text-[10px] text-muted-foreground">{formatDate(msg.timestamp)}</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  {!isConsecutive && (
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span className="font-medium text-xs text-foreground">{msg.userName}</span>
                      {isMe && <span className="text-[9px] font-medium px-1 py-px rounded bg-muted text-muted-foreground">you</span>}
                      <span className="text-[10px] text-muted-foreground">{formatDate(msg.timestamp)}</span>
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

      <div className="p-4 border-t border-border bg-background">
        <form onSubmit={handleSend} className="flex items-center gap-2 bg-muted/50 border border-border rounded-lg px-3 py-1.5 focus-within:border-foreground/30 focus-within:ring-1 focus-within:ring-ring/20 transition-all">
          <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} placeholder={`Message room ${room.name}...`} className="flex-1 bg-transparent text-sm px-1 py-1 focus:outline-none placeholder:text-muted-foreground" autoFocus />
          <button type="submit" disabled={!message.trim()} className="p-1.5 rounded-md bg-foreground text-background disabled:opacity-30 transition-opacity">
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
