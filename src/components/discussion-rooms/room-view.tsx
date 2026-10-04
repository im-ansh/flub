"use client";

import { useAppStore, Message } from "@/store/app-store";
import { ArrowLeft, Send, Users, Bookmark, Trash2, Edit2, Reply, Smile, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { MetalFx, useMetalBend } from "metal-fx";
import { EmojiPicker } from "@/components/emoji-picker";
import { GitHubActionMenu } from "@/components/chat/github-action-menu";
import { LinearActionMenu } from "@/components/chat/linear-action-menu";
import { NotionActionMenu } from "@/components/chat/notion-action-menu";
import { Lock } from "lucide-react";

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
  const [activeGitHubString, setActiveGitHubString] = useState<string | null>(null);
  const [activeGitHubTab, setActiveGitHubTab] = useState<"actions" | "pulls" | "push" | "access">("actions");

  // Check *g in message input
  const gitHubInputMatch = message.match(/(?:^|\s)\*g([a-zA-Z0-9_\-\.\/]+(?:[:#][a-zA-Z0-9_\-\.\/]+)?)?/i);
  const isGitHubTriggered = activeGitHubString !== null || (gitHubInputMatch !== null);
  const activeRepoString = activeGitHubString !== null ? activeGitHubString : (gitHubInputMatch ? (gitHubInputMatch[1] || "") : "");

  const [activeLinearQuery, setActiveLinearQuery] = useState<string | null>(null);
  const linearInputMatch = message.match(/\*l([a-zA-Z0-9_\-\.\/]*)/);
  const showLinearMenu = activeLinearQuery !== null || linearInputMatch !== null;

  const [activeNotionQuery, setActiveNotionQuery] = useState<string | null>(null);
  const notionInputMatch = message.match(/\*n([a-zA-Z0-9_\-\.\/]*)/);
  const showNotionMenu = activeNotionQuery !== null || notionInputMatch !== null;
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sendButtonRef = useRef<any>(null);
  useMetalBend(sendButtonRef);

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
  const currentMember = server?.members?.find((m) => m.id === currentUser?.id);
  const isAdmin = currentMember?.role === "Admin" || currentMember?.role === "Owner";
  const roomIsPrivate = !!room.isPrivate;
  const hasAccess = !roomIsPrivate || isAdmin || isRoomCreator || (Array.isArray(room.allowedMembers) && room.allowedMembers.includes(currentUser.id));

  if (!hasAccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-background text-center">
        <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 shadow-sm">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-foreground mb-1">Access Restricted Room</h2>
        <p className="text-xs text-muted-foreground max-w-sm mb-6">
          This is an Admin Access-Only discussion room. Only designated members are permitted into this space.
        </p>
        <button onClick={onBack} className="px-4 py-2 rounded-xl text-xs font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">
          Back to Rooms
        </button>
      </div>
    );
  }

  let attachedRepoName = "";
  if (room.attachedRepo) {
    if (typeof room.attachedRepo === "string") {
      attachedRepoName = room.attachedRepo;
    } else if (typeof room.attachedRepo === "object" && room.attachedRepo.repo) {
      attachedRepoName = room.attachedRepo.repo + (room.attachedRepo.branch ? `:${room.attachedRepo.branch}` : "");
    }
  }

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
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-sm text-foreground truncate">{room.name}</h2>
              {roomIsPrivate && (
                <span className="flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-wider">
                  <Lock className="w-2.5 h-2.5" /> Access Only
                </span>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground truncate">{room.topic || "Open discussion"}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {attachedRepoName && (
            <button
              onClick={() => setActiveGitHubString(activeGitHubString ? null : attachedRepoName)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-card border border-border text-foreground/90 hover:text-white hover:border-border/50 text-xs font-mono transition-all shadow-xs"
              title="Open Attached GitHub Repository"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current text-white shrink-0">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              <span className="truncate max-w-[120px]">{attachedRepoName}</span>
            </button>
          )}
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
                      {(() => {
                        const ghMatch = msg.content?.match(/(?:^|\s)\*g\s*([a-zA-Z0-9_\-\.\/]+(?:[:#][a-zA-Z0-9_\-\.\/]+)?)/i);
                        if (ghMatch && ghMatch[1]) {
                          const fullRepo = ghMatch[1];
                          const [repoPath, repoBranch] = fullRepo.includes(":") ? fullRepo.split(":") : [fullRepo, "main"];
                          return (
                            <div className="mt-2.5 p-3 rounded-2xl bg-card border border-border shadow-xs hover:border-primary/40 transition-all max-w-md select-none group">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-7 h-7 rounded-lg bg-foreground text-background flex items-center justify-center shrink-0">
                                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                                    </svg>
                                  </div>
                                  <div className="min-w-0">
                                    <span className="font-bold text-xs text-foreground truncate block">{repoPath}</span>
                                    <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                                      <span className="text-primary font-semibold">●</span>
                                      {repoBranch || "main"}
                                    </span>
                                  </div>
                                </div>
                                <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                  Team Push Ready
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 pt-1">
                                <button
                                  onClick={() => {
                                    setActiveGitHubString(fullRepo);
                                    setActiveGitHubTab("actions");
                                  }}
                                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <span>Explore & PRs</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveGitHubString(fullRepo);
                                    setActiveGitHubTab("push");
                                  }}
                                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <span>Push / Contribute</span>
                                </button>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      })()}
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

      {/* GitHub Action Menu Floating Above Input */}
      {isGitHubTriggered && (
        <div className="px-5 pb-2 flex justify-center">
          <GitHubActionMenu
            repoString={activeRepoString || ""}
            roomId={room.id}
            initialTab={activeGitHubTab}
            onClose={() => {
              setActiveGitHubString(null);
              setActiveGitHubTab("actions");
              if (gitHubInputMatch) {
                setMessage(message.replace(gitHubInputMatch[0], "").trim());
              }
            }}
            onInsertToChat={(text) => {
              setMessage(prev => (prev ? `${prev} ${text}` : text));
              setActiveGitHubString(null);
              setActiveGitHubTab("actions");
            }}
          />
        </div>
      )}

      {/* Linear Action Menu Floating Above Input */}
      {showLinearMenu && (
        <div className="px-5 pb-2 flex justify-center">
          <LinearActionMenu
            query={activeLinearQuery || (linearInputMatch ? linearInputMatch[1] : "")}
            onClose={() => {
              setActiveLinearQuery(null);
              if (linearInputMatch) {
                setMessage(message.replace(linearInputMatch[0], "").trim());
              }
            }}
            onInsertToChat={(text) => {
              setMessage(prev => (prev ? `${prev} ${text}` : text));
              setActiveLinearQuery(null);
            }}
          />
        </div>
      )}

      {/* Notion Action Menu Floating Above Input */}
      {showNotionMenu && (
        <div className="px-5 pb-2 flex justify-center">
          <NotionActionMenu
            query={activeNotionQuery || (notionInputMatch ? notionInputMatch[1] : "")}
            onClose={() => {
              setActiveNotionQuery(null);
              if (notionInputMatch) {
                setMessage(message.replace(notionInputMatch[0], "").trim());
              }
            }}
            onInsertToChat={(text) => {
              setMessage(prev => (prev ? `${prev} ${text}` : text));
              setActiveNotionQuery(null);
            }}
          />
        </div>
      )}

      {/* Input Form */}
      <div className="p-4 shrink-0 bg-background border-t border-border">
        <form onSubmit={handleSend} className="relative flex items-center gap-2 max-w-3xl">
          <div className="relative flex-1 flex items-center">
            <button
              type="button"
              onClick={() => {
                if (attachedRepoName) {
                  setActiveGitHubString(attachedRepoName);
                } else {
                  setMessage(prev => prev ? `${prev} *g` : "*g");
                }
              }}
              className="absolute left-2.5 p-1 text-muted-foreground hover:text-white rounded-lg hover:bg-muted transition-colors z-10"
              title="GitHub Action (*g)"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </button>
            <input
              id="room-message-input"
              style={{ paddingLeft: "2.5rem" }}
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Message ${room.name}...`}
              className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 pr-14 text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all"
            />
            <div className="absolute right-3 hidden sm:flex items-center">
              <kbd 
                className="text-[10px] font-mono text-muted-foreground bg-card border border-border px-1.5 py-0.5 rounded shadow-xs select-none cursor-default"
                title="Press Tab anywhere to select this message bubble"
              >
                Tab
              </kbd>
            </div>
          </div>
          <div className="shrink-0">
            <MetalFx ref={sendButtonRef} preset="chromatic" variant="circle" innerShadow strength={0.90} reflectionTargets={[]}>
              <button
                type="submit"
                disabled={!message.trim()}
                className="w-10 h-10 rounded-full bg-zinc-800 dark:bg-zinc-200 text-white dark:text-black flex items-center border-none justify-center hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity shadow-md border border-border"
              >
                <Send className="w-4 h-4 ml-[-2px]" />
              </button>
            </MetalFx>
          </div>
        </form>
      </div>
    </div>
  );
}
