"use client";
import { EmojiPicker } from "@/components/emoji-picker";

import { useAppStore } from "@/store/app-store";
import { Hash, Send, PlusCircle, Smile, UserPlus, Check, Volume2, Mic, Headphones, Image as ImageIcon, X, Reply, Pin, Bookmark, MessageSquare, Edit2, Trash2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useState, useRef, useEffect } from "react";
import { RichText } from "@/components/rich-text";
import { LinkPreview } from "@/components/link-preview";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "http://localhost:8788";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

async function compressImage(file: File, maxWidth = 1920): Promise<Blob> {
  // Size-adaptive quality: smaller files get higher quality
  const quality = file.size > 2 * 1024 * 1024 ? 0.70 : file.size > 500 * 1024 ? 0.80 : 0.88;
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onerror = reject;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let w = img.width, h = img.height;
      if (w > maxWidth) { h = Math.round((maxWidth / w) * h); w = maxWidth; }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      // Always convert to WebP for best compression (30-50% smaller than JPEG/PNG)
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Compression failed")), "image/webp", quality);
    };
    img.src = URL.createObjectURL(file);
  });
}

export function ChatArea() {
  const { activeServerId, activeChannelId, servers, messages, sendMessage, currentUser, setProfilePanelUserId, fetchMessages, setActiveThreadId, deleteMessage, togglePin, editMessage, toggleBookmark, bookmarkedMessages, markChannelAsRead } = useAppStore();
  const [message, setMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<any>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [reactionMessageId, setReactionMessageId] = useState<string | null>(null);
  const { toggleReaction } = useAppStore();
  const [copied, setCopied] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeServer = servers.find((s) => s.id === activeServerId);
  const activeChannel = activeServer?.channels.find((c) => c.id === activeChannelId);
  const channelMessages = messages[activeChannelId || ""] || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    if (channelMessages.length > 0 && activeChannelId) {
      const lastMsg = channelMessages[channelMessages.length - 1];
      markChannelAsRead(activeChannelId, lastMsg.id);
    }
  }, [channelMessages.length, activeChannelId]);

  // Realtime background polling for channel messages
  useEffect(() => {
    if (!activeChannelId) return;

    fetchMessages(activeChannelId);

    // Removed interval polling, relying on WebSockets

    const handleFocus = () => {
      fetchMessages(activeChannelId);
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      // clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [activeChannelId, fetchMessages]);

  if (!activeChannel) {
    return (
      <div className="flex-1 bg-background flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
        <Hash className="w-10 h-10 mb-3 opacity-30" />
        <h3 className="font-medium text-sm text-foreground mb-1">No channel selected</h3>
        <p className="text-xs text-muted-foreground max-w-xs">Pick a channel from the sidebar to start chatting.</p>
      </div>
    );
  }

  const isVoice = activeChannel.type === "voice";

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() && pendingFiles.length === 0) return;

    let attachments: { url: string; type: string; name: string }[] = [];

    if (pendingFiles.length > 0) {
      setUploading(true);
      try {
        for (const file of pendingFiles) {
          if (file.size > MAX_FILE_SIZE) {
            console.warn(`File "${file.name}" exceeds 10MB limit, skipping.`);
            continue;
          }
          let uploadBlob: Blob = file;
          let uploadName = file.name;
          if (file.type.startsWith("image/") && file.type !== "image/gif") {
            uploadBlob = await compressImage(file);
            // Always .webp extension after compression
            uploadName = file.name.replace(/\.(jpe?g|png|bmp|tiff?)$/i, ".webp") || file.name + ".webp";
          }
          const formData = new FormData();
          formData.append("file", uploadBlob, uploadName);
          const res = await fetch(API_URL + "/api/upload", { method: "POST", body: formData });
          if (res.ok) {
            const data = await res.json();
            attachments.push({ url: data.url, type: "image/webp", name: uploadName });
          }
        }
      } catch (err) {
        console.error("Upload failed:", err);
      }
      setUploading(false);
      setPendingFiles([]);
    }

    sendMessage(activeChannel.id, message.trim(), attachments.length > 0 ? attachments : undefined, replyingTo?.id);
    setReplyingTo(null);
    setMessage("");
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPendingFiles((prev) => [...prev, ...files]);
    e.target.value = "";
  };

  const formatDate = (d: Date | number | string) => {
    const date = new Date(d);
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  };

  const handleInvite = () => {
    if (!activeServerId) return;
    navigator.clipboard.writeText(window.location.origin + "/join/" + activeServerId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const pinnedMessages = channelMessages.filter(m => m.is_pinned);

  return (
    <div className="flex flex-col flex-1 bg-background h-full min-w-0">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0 z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center shrink-0">
            {isVoice ? <Volume2 className="w-3.5 h-3.5 text-muted-foreground" /> : <Hash className="w-3.5 h-3.5 text-muted-foreground" />}
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-sm text-foreground truncate">{activeChannel.name}</h2>
            <p className="text-[10px] text-muted-foreground truncate">{activeChannel.description || "Channel"}</p>
          </div>
        </div>
        <button
          onClick={handleInvite}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            copied
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-foreground text-background hover:opacity-90"
          }`}
        >
          {copied ? <><Check className="w-3 h-3" /> Copied!</> : <><UserPlus className="w-3 h-3" /> Invite</>}
        </button>
      </div>

      {/* Pinned Messages Banner */}
      {!isVoice && pinnedMessages.length > 0 && (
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
      )}

      {/* Messages or Voice */}
      {isVoice ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <Mic className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h1 className="text-lg font-semibold text-foreground mb-1">{activeChannel.name}</h1>
          <p className="text-xs text-muted-foreground mb-6 max-w-sm">Voice channel — join to talk with others</p>
          <div className="flex items-center gap-2">
            <button className="px-5 py-2 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 flex items-center gap-1.5 transition-opacity">
              <Mic className="w-3.5 h-3.5" /> Connect
            </button>
            <button className="px-3.5 py-2 rounded-md text-xs font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-accent flex items-center gap-1.5 transition-colors">
              <Headphones className="w-3.5 h-3.5" /> Deafen
            </button>
          </div>
        </div>
      ) : (
        <ScrollArea className="flex-1 px-5">
          <div className="py-4 space-y-0.5 max-w-3xl">
            {/* Welcome */}
            <div className="p-5 rounded-lg bg-muted/50 border border-border mb-4">
              <Hash className="w-8 h-8 text-muted-foreground/40 mb-2" />
              <h1 className="text-base font-semibold text-foreground mb-0.5">Welcome to #{activeChannel.name}</h1>
              <p className="text-xs text-muted-foreground">This is the beginning of this channel.</p>
            </div>

            <Separator className="my-3" />

            {channelMessages.map((msg, idx) => {
              const isConsecutive =
                idx > 0 &&
                channelMessages[idx - 1].userId === msg.userId &&
                new Date(msg.timestamp).getTime() - new Date(channelMessages[idx - 1].timestamp).getTime() < 300000;
              const isMe = msg.userId === currentUser.id;

              return (
                <div
                  key={msg.id}
                  id={`message-${msg.id}`}
                  className={`flex group px-4 py-0.5 transition-colors hover:bg-muted/50 ${
                    isConsecutive ? "mt-[2px]" : "mt-4"
                  }`}
                >
                  {!isConsecutive ? (
                    <div onClick={() => setProfilePanelUserId(msg.userId)} className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center font-medium text-xs shrink-0 mr-3 mt-0.5 cursor-pointer hover:opacity-80 transition-opacity overflow-hidden shadow-sm">
                      {msg.userAvatar ? <img src={msg.userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : msg.userName.charAt(0).toUpperCase()}
                    </div>
                  ) : (
                    <div className="w-8 mr-3 shrink-0 flex items-center justify-center opacity-0 group-hover:opacity-100 mt-1">
                      <span className="text-[10px] text-muted-foreground" suppressHydrationWarning>
                        {formatDate(msg.timestamp)}
                      </span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0 relative">
                    {/* Hover Actions */}
                    <div className="absolute right-0 -top-4 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 bg-card border border-border shadow-sm rounded-md px-1 py-0.5 z-10 transition-opacity">
                      <button onClick={() => setReactionMessageId(reactionMessageId === msg.id ? null : msg.id)} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Add Reaction"><Smile className="w-3 h-3"/></button>
                      <button onClick={() => setActiveThreadId(msg.id)} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Reply in thread"><MessageSquare className="w-3 h-3"/></button>
                      {/* <button onClick={() => setReplyingTo(msg)} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Inline Reply"><Reply className="w-3 h-3"/></button> */}
                      <button onClick={() => toggleBookmark(msg.id)} className={`p-1 hover:bg-muted rounded ${bookmarkedMessages?.some(b => b.id === msg.id) ? "text-blue-400" : "text-muted-foreground hover:text-foreground"}`} title="Bookmark"><Bookmark className="w-3 h-3"/></button>
                      <button onClick={() => togglePin(msg.id, !msg.is_pinned)} className={`p-1 hover:bg-muted rounded ${msg.is_pinned ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} title={msg.is_pinned ? "Unpin" : "Pin"}><Pin className="w-3 h-3"/></button>
                      {(() => {
                        const currentMember = activeServer?.members?.find(m => m.id === currentUser?.id);
                        const currentRole = activeServer?.roles?.find(r => r.id === currentMember?.roleId);
                        const canManageMessages = currentRole?.permissions?.MANAGE_MESSAGES === true;
                        const canDelete = isMe || canManageMessages;
                        return (
                          <>
                            {isMe && (
                              <button onClick={() => { setEditingMessageId(msg.id); setEditContent(msg.content); }} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Edit"><Edit2 className="w-3 h-3"/></button>
                            )}
                            {canDelete && (
                              <button onClick={() => deleteMessage(activeChannel.id, msg.id)} className="p-1 hover:bg-muted text-red-500/70 hover:text-red-500 hover:bg-red-500/10 rounded" title="Delete"><Trash2 className="w-3 h-3"/></button>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    {msg.reply_to_id && (
                      <div className="flex items-center gap-2 mb-1 text-[11px] text-muted-foreground">
                        <Reply className="w-3 h-3 shrink-0" />
                        <span className="truncate">
                          Replying to <span className="font-semibold">{channelMessages.find(m => m.id === msg.reply_to_id)?.userName || "someone"}</span>:{" "}
                          {channelMessages.find(m => m.id === msg.reply_to_id)?.content}
                        </span>
                      </div>
                    )}

                    {!isConsecutive && (
                      <div className="flex items-baseline gap-2 mb-0.5">
                        {(() => {
                          const msgMember = activeServer?.members?.find(m => m.id === msg.userId);
                          const msgRole = activeServer?.roles?.find(r => r.id === msgMember?.roleId);
                          const nameColor = msgRole?.color || "var(--foreground)";
                          return (
                            <span onClick={() => setProfilePanelUserId(msg.userId)} className="font-medium text-xs cursor-pointer hover:underline flex items-center gap-1" style={{ color: nameColor }}>
                              {msg.userName}
                              {msgRole && <span className="text-[9px] px-1 py-px rounded bg-muted border border-border leading-none" style={{ color: msgRole.color }}>{msgRole.name}</span>}
                            </span>
                          );
                        })()}
                        {isMe && (
                          <span className="text-[9px] font-medium px-1 py-px rounded bg-muted text-muted-foreground">you</span>
                        )}
                        <span className="text-[10px] text-muted-foreground" suppressHydrationWarning>
                          {formatDate(msg.timestamp)}
                        </span>
                        {msg.is_pinned && <span className="text-[10px] text-indigo-400 ml-2 font-medium flex items-center gap-0.5" title="Pinned message">📌 Pinned</span>}
                      </div>
                    )}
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
                              if (editContent.trim()) {
                                editMessage(activeChannel.id, msg.id, editContent.trim());
                                setEditingMessageId(null);
                              }
                            }
                            if (e.key === "Escape") {
                              setEditingMessageId(null);
                            }
                          }}
                        />
                        <div className="text-[10px] text-muted-foreground mt-1">
                          escape to <button onClick={() => setEditingMessageId(null)} className="text-foreground hover:underline">cancel</button> • enter to <button onClick={() => { if (editContent.trim()) { editMessage(activeChannel.id, msg.id, editContent.trim()); setEditingMessageId(null); } }} className="text-foreground hover:underline">save</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <RichText content={msg.content} />
                        {msg.edited && <span className="text-[10px] text-muted-foreground ml-1">(edited)</span>}
                        {(() => {
                          const urlMatch = msg.content.match(/(https?:\/\/[^\s]+)/);
                          if (urlMatch) {
                            return <LinkPreview url={urlMatch[1]} />;
                          }
                          return null;
                        })()}
                      </>
                    )}
                                        {(() => {
                      const replyCount = channelMessages.filter(m => m.reply_to_id === msg.id).length;
                      if (replyCount > 0) {
                        return (
                          <div className="mt-1 flex items-center gap-2">
                            <button onClick={() => setActiveThreadId(msg.id)} className="text-[11px] font-medium text-blue-500 hover:underline flex items-center gap-1">
                              {replyCount} {replyCount === 1 ? "reply" : "replies"}
                            </button>
                            <span className="text-[10px] text-muted-foreground">Last reply {formatDate(channelMessages.filter(m => m.reply_to_id === msg.id).pop()?.timestamp || Date.now())}</span>
                          </div>
                        )
                      }
                      return null;
                    })()}
                    {/* Render reactions */}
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
                              onClick={() => toggleReaction(activeChannel.id, msg.id, emoji)}
                              className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-medium transition-colors ${
                                userIds.includes(currentUser.id) 
                                  ? "bg-blue-500/10 border-blue-500/30 text-blue-500" 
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
                    
                    {/* Render emoji picker */}
                    {reactionMessageId === msg.id && (
                      <div className="absolute right-0 top-6 z-50">
                        <EmojiPicker onSelect={(emoji: any) => { toggleReaction(activeChannel.id, msg.id, emoji.native); setReactionMessageId(null); }} />
                      </div>
                    )}

                    {/* Render attachments */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        {msg.attachments.map((att, i) => (
                          <button key={i} onClick={() => setLightboxUrl(att.url)} className="block rounded-md overflow-hidden border border-border hover:border-foreground/20 transition-colors max-w-xs">
                            <img src={att.url} alt={att.name} className="max-h-60 object-cover" loading="lazy" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      )}

      {/* File previews */}
      {pendingFiles.length > 0 && !isVoice && (
        <div className="px-5 pt-2 flex gap-2 flex-wrap">
          {pendingFiles.map((f, i) => (
            <div key={i} className="relative group rounded-md border border-border overflow-hidden">
              {f.type.startsWith("image/") ? (
                <img src={URL.createObjectURL(f)} alt={f.name} className="h-16 w-auto object-cover" />
              ) : (
                <div className="h-16 w-20 flex items-center justify-center bg-muted text-[10px] text-muted-foreground">{f.name.slice(-8)}</div>
              )}
              <button onClick={() => setPendingFiles(prev => prev.filter((_, j) => j !== i))} className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-foreground text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input */}
      {!isVoice && (
        <div className="p-4 px-6 shrink-0 relative bg-gradient-to-t from-background via-background to-transparent pt-6">
          {replyingTo && (
            <div className="absolute -top-6 left-6 right-6 h-10 bg-card border border-border border-b-0 rounded-t-xl flex items-center justify-between px-4 shadow-sm z-0 translate-y-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground truncate">
                <Reply className="w-3.5 h-3.5" />
                <span className="truncate">Replying to <span className="font-semibold text-foreground">{replyingTo.userName}</span></span>
              </div>
              <button onClick={() => setReplyingTo(null)} className="p-1 text-muted-foreground hover:text-foreground"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
          <form
            onSubmit={handleSend}
            className={`relative z-10 flex items-end gap-3 bg-card border border-border px-3 py-2 shadow-sm focus-within:shadow-md focus-within:border-foreground/30 transition-all ${replyingTo ? 'rounded-b-xl rounded-t-none' : 'rounded-xl'}`}
          >
            <input ref={fileInputRef} type="file" accept="image/*,.gif" multiple className="hidden" onChange={handleFileSelect} />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-muted-foreground hover:text-foreground rounded-lg transition-colors hover:bg-muted mb-0.5">
              <ImageIcon className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={uploading ? "Uploading..." : `Message #${activeChannel.name}...`}
              className="flex-1 bg-transparent text-sm px-2 py-2 focus:outline-none placeholder:text-muted-foreground max-h-32 overflow-y-auto min-h-[40px] resize-none"
              disabled={uploading}
              autoFocus
            />

            <button
              type="submit"
              disabled={(!message.trim() && pendingFiles.length === 0) || uploading}
              className="p-2 rounded-lg bg-foreground text-background disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 transition-opacity mb-0.5"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Lightbox */}
      {lightboxUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-8" onClick={() => setLightboxUrl(null)}>
          <img src={lightboxUrl} alt="" className="max-w-full max-h-full rounded-lg object-contain" />
          <button onClick={() => setLightboxUrl(null)} className="absolute top-6 right-6 text-white/80 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}
