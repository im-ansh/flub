"use client";

import { useAppStore, Message } from "@/store/app-store";
import { ArrowLeft, Send, Users, Bookmark, Trash2, Edit2, Reply, Smile, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { EmojiPicker } from "@/components/emoji-picker";

export function RoomView({ onBack }: { onBack: () => void }) {
  const { 
    activeRoomId, 
    discussionRooms, 
    roomMessages, 
    sendRoomMessage, 
    fetchRoomMessages,
    connectRoomWebSocket, 
    disconnectRoomWebSocket,
    currentUser, 
    toggleBookmark, 
    bookmarkedMessages,
    editMessage,
    deleteMessage,
    toggleReaction,
    deleteDiscussionRoom,
    activeServerId,
    servers,
    setProfilePanelUserId
  } = useAppStore();

  const room = discussionRooms.find((r) => r.id === activeRoomId);
  const [message, setMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [reactionMessageId, setReactionMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeRoomId) {
      connectRoomWebSocket(activeRoomId);
      fetchRoomMessages(activeRoomId);

      const onFocus = () => fetchRoomMessages(activeRoomId);
      window.addEventListener("focus", onFocus);
      return () => {
        window.removeEventListener("focus", onFocus);
        disconnectRoomWebSocket();
      };
    }
  }, [activeRoomId, connectRoomWebSocket, fetchRoomMessages, disconnectRoomWebSocket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roomMessages, activeRoomId]);

  if (!room) return null;
  const messages = roomMessages[room.id] || [];
  const server = servers.find((s) => s.id === activeServerId);
  const isRoomCreator = room.creatorId === currentUser.id;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      const content = message.trim();
      const replyId = replyingTo?.id;
      setMessage("");
      setReplyingTo(null);
      await sendRoomMessage(room.id, content, replyId);
    }
  };

  const handleSaveEdit = async (messageId: string) => {
    if (!editContent.trim()) return;
    await editMessage(room.id, messageId, editContent.trim());
    setEditingMessageId(null);
  };

  const handleDeleteRoom = async () => {
    if (!confirm("Are you sure you want to close this discussion room?")) return;
    if (activeServerId) {
      await deleteDiscussionRoom(activeServerId, room.id);
    }
  };

  const formatDate = (d: Date | number | string) => 
    new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  return (
    <div className="flex flex-col flex-1 bg-background h-full min-w-0">
      {/* Room Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0 z-10 bg-background">
        <div className="flex items-center gap-3 min-w-0">
          <button 
            onClick={onBack} 
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h2 className="font-semibold text-sm text-foreground truncate">{room.name}</h2>
            <p className="text-[10px] text-muted-foreground truncate">{room.topic || "Open discussion"}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {(() => {
            const currentCount = Math.max(1, typeof room.currentCount === "number" ? room.currentCount : ((room as any).current_count || 1));
            const maxCapacity = room.maxCapacity || (room as any).max_capacity || 10;
            return (
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                <Users className="w-3.5 h-3.5" />
                <span>{currentCount}/{maxCapacity}</span>
              </div>
            );
          })()}
          {isRoomCreator && (
            <button
              onClick={handleDeleteRoom}
              className="p-1.5 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors"
              title="Close Room"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">
        <div className="max-w-3xl space-y-3">
          {messages.map((msg, idx) => {
            const isMe = msg.userId === currentUser.id;
            const member = server?.members?.find((m) => m.id === msg.userId);
            const avatar = msg.userAvatar || member?.avatar || (isMe ? currentUser.avatar : "");
            const isConsecutive = 
              idx > 0 && 
              messages[idx - 1].userId === msg.userId && 
              new Date(msg.timestamp).getTime() - new Date(messages[idx - 1].timestamp).getTime() < 60000;

            const isBookmarked = bookmarkedMessages?.some((b) => b.id === msg.id);

            return (
              <div 
                key={msg.id} 
                id={`message-${msg.id}`} 
                className={`relative flex group px-2 py-1 rounded-md hover:bg-muted/40 transition-colors ${
                  isConsecutive ? "mt-0" : "mt-3"
                }`}
              >
                {!isConsecutive ? (
                  <div 
                    onClick={() => setProfilePanelUserId?.(msg.userId)}
                    className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center font-medium text-xs shrink-0 mr-3 mt-0.5 cursor-pointer hover:opacity-80 transition-opacity overflow-hidden shadow-sm"
                    title={msg.userName}
                  >
                    {avatar ? (
                      <img 
                        src={avatar} 
                        alt={msg.userName || "Avatar"} 
                        loading="lazy" 
                        decoding="async" 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      (msg.userName || "U").charAt(0).toUpperCase()
                    )}
                  </div>
                ) : (
                  <div className="w-8 mr-3 shrink-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span className="text-[10px] text-muted-foreground">{formatDate(msg.timestamp)}</span>
                  </div>
                )}

                <div className="flex-1 min-w-0 relative">
                  {/* Floating Action Bar on Hover */}
                  <div className="absolute right-0 -top-4 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 bg-card border border-border shadow-sm rounded-md px-1 py-0.5 z-10 transition-opacity">
                    <button 
                      onClick={() => setReactionMessageId(reactionMessageId === msg.id ? null : msg.id)} 
                      className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" 
                      title="Add Reaction"
                    >
                      <Smile className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={() => setReplyingTo(msg)} 
                      className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" 
                      title="Reply"
                    >
                      <Reply className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={() => toggleBookmark(msg.id)} 
                      className={`p-1 hover:bg-muted rounded ${
                        isBookmarked ? "text-emerald-400" : "text-muted-foreground hover:text-foreground"
                      }`} 
                      title="Bookmark"
                    >
                      <Bookmark className="w-3 h-3" />
                    </button>
                    {isMe && (
                      <button 
                        onClick={() => { setEditingMessageId(msg.id); setEditContent(msg.content); }} 
                        className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" 
                        title="Edit"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    )}
                    {(isMe || isRoomCreator) && (
                      <button 
                        onClick={() => deleteMessage(room.id, msg.id)} 
                        className="p-1 hover:bg-muted text-red-400 hover:text-red-500 rounded" 
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Replied Message Quote Header */}
                  {msg.reply_to_id && (() => {
                    const parent = messages.find(m => m.id === msg.reply_to_id);
                    if (!parent) return null;
                    const parentMember = server?.members?.find(m => m.id === parent.userId);
                    const parentAvatar = parent.userAvatar || parentMember?.avatar || (parent.userId === currentUser.id ? currentUser.avatar : "");
                    return (
                      <div className="flex items-center gap-2 mb-1 pl-1 text-[11px] text-muted-foreground border-l-2 border-emerald-500/40 ml-0.5">
                        {parentAvatar && (
                          <img src={parentAvatar} alt="" className="w-3.5 h-3.5 rounded-full object-cover inline-block shrink-0" />
                        )}
                        <span className="font-semibold text-foreground/80">@{parent.userName}</span>
                        <span className="truncate max-w-xs opacity-75">{parent.content}</span>
                      </div>
                    );
                  })()}

                  {!isConsecutive && (
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span className="font-medium text-xs text-foreground">{msg.userName}</span>
                      {isMe && (
                        <span className="text-[9px] font-medium px-1 py-px rounded bg-muted text-muted-foreground">you</span>
                      )}
                      <span className="text-[10px] text-muted-foreground">
                        {formatDate(msg.timestamp)}
                      </span>
                    </div>
                  )}

                  {/* In-place Editing */}
                  {editingMessageId === msg.id ? (
                    <div className="mt-1">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full bg-muted/50 border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-foreground/30 resize-none min-h-[60px]"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSaveEdit(msg.id);
                          }
                          if (e.key === "Escape") {
                            setEditingMessageId(null);
                          }
                        }}
                      />
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                        <span>escape to <button onClick={() => setEditingMessageId(null)} className="hover:underline text-foreground">cancel</button></span>
                        <span>•</span>
                        <span>enter to <button onClick={() => handleSaveEdit(msg.id)} className="hover:underline text-emerald-400 font-semibold">save</button></span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap break-words inline">
                        {msg.content}
                      </p>
                      {msg.edited && (
                        <span className="text-[10px] text-muted-foreground/60 ml-1.5">(edited)</span>
                      )}
                    </div>
                  )}

                  {/* Reactions List */}
                  {msg.reactions && msg.reactions.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(() => {
                        const grouped: Record<string, string[]> = {};
                        msg.reactions.forEach(r => {
                          if (!grouped[r.emoji]) grouped[r.emoji] = [];
                          grouped[r.emoji].push(r.userId);
                        });
                        return Object.entries(grouped).map(([emoji, userIds]) => (
                          <button
                            key={emoji}
                            onClick={() => toggleReaction(room.id, msg.id, emoji)}
                            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-medium transition-colors ${
                              userIds.includes(currentUser.id) 
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                                : "bg-muted/50 border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <span>{emoji}</span>
                            <span>{userIds.length}</span>
                          </button>
                        ));
                      })()}
                    </div>
                  )}

                  {/* Emoji Picker Popover */}
                  {reactionMessageId === msg.id && (
                    <div className="absolute right-0 top-6 z-50">
                      <EmojiPicker 
                        onSelect={(emoji: any) => { 
                          toggleReaction(room.id, msg.id, emoji.native); 
                          setReactionMessageId(null); 
                        }} 
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Reply Banner */}
      {replyingTo && (
        <div className="px-5 py-2 bg-muted/40 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2 truncate min-w-0">
            <Reply className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {(() => {
              const replyMember = server?.members?.find(m => m.id === replyingTo.userId);
              const replyAvatar = replyingTo.userAvatar || replyMember?.avatar || (replyingTo.userId === currentUser.id ? currentUser.avatar : "");
              return replyAvatar ? (
                <img src={replyAvatar} alt="" className="w-4 h-4 rounded-full object-cover shrink-0" />
              ) : null;
            })()}
            <span>Replying to <strong className="text-foreground">@{replyingTo.userName}</strong>:</span>
            <span className="truncate max-w-sm italic opacity-80">{replyingTo.content}</span>
          </div>
          <button onClick={() => setReplyingTo(null)} className="p-1 hover:text-foreground rounded">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Input Form */}
      <div className="p-4 shrink-0 bg-background border-t border-border">
        <form onSubmit={handleSend} className="relative flex items-center gap-2 max-w-3xl">
          <div className="relative flex-1 flex items-center">
            <input
              id="room-message-input"
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Message ${room.name}...`}
              className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 pr-14 text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all"
            />
            <div className="absolute right-3 hidden sm:flex items-center">
              <kbd 
                className="text-[10px] font-mono text-zinc-500 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded shadow-xs select-none cursor-default"
                title="Press Tab anywhere to select this message bubble"
              >
                Tab
              </kbd>
            </div>
          </div>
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
