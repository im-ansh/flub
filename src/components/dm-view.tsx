"use client";

import { useAppStore } from "@/store/app-store";
import { Send, Image as ImageIcon, Smile, X, User, Reply, Pin, Bookmark, Trash2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useState, useRef, useEffect } from "react";
import { RichText } from "@/components/rich-text";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "http://localhost:8788";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

async function compressImage(file: File, maxWidth = 1920): Promise<Blob> {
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
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Compression failed")), "image/webp", quality);
    };
    img.src = URL.createObjectURL(file);
  });
}

export function DMView() {
  const { activeDmId, dms, messages, sendMessage, currentUser, setProfilePanelUserId, fetchMessages, togglePin, toggleBookmark, bookmarkedMessages } = useAppStore();
  const [message, setMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<any>(null);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeDm = dms.find((d) => d.id === activeDmId);
  const channelMessages = messages[activeDmId || ""] || [];
  const pinnedMessages = channelMessages.filter(m => m.is_pinned);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [channelMessages.length]);

  // Realtime background polling for DM messages
  useEffect(() => {
    if (!activeDmId) return;

    fetchMessages(activeDmId);

    const interval = setInterval(() => {
      fetchMessages(activeDmId);
    }, 1500);

    const handleFocus = () => {
      fetchMessages(activeDmId);
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [activeDmId, fetchMessages]);

  if (!activeDm) {
    return (
      <div className="flex-1 bg-background flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
        <User className="w-10 h-10 mb-3 opacity-30" />
        <h3 className="font-medium text-sm text-foreground mb-1">No DM selected</h3>
        <p className="text-xs text-muted-foreground max-w-xs">Pick a friend to start chatting.</p>
      </div>
    );
  }

  // Determine the other user's info
  const isUser1 = activeDm.user1_id === currentUser.id;
  const friendName = isUser1 ? activeDm.user2_name : activeDm.user1_name;
  const friendAvatar = isUser1 ? activeDm.user2_avatar : activeDm.user1_avatar;
  const friendStatus = isUser1 ? activeDm.user2_status : activeDm.user1_status;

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
            uploadName = file.name.replace(/\.(jpe?g|png|bmp|tiff?)$/i, ".webp") || file.name + ".webp";
          }
          const formData = new FormData();
          formData.append("file", uploadBlob, uploadName);
          const res = await fetch(API_URL + "/api/upload", { method: "POST", body: formData });
          if (res.ok) {
            const data = await res.json();
            attachments.push({ url: data.url, type: file.type.startsWith("image/") && file.type !== "image/gif" ? "image/webp" : file.type, name: uploadName });
          }
        }
      } catch (err) {
        console.error("Upload failed:", err);
      }
      setUploading(false);
      setPendingFiles([]);
    }

    sendMessage(activeDm.id, message.trim(), attachments.length > 0 ? attachments : undefined);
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

  return (
    <div className="flex flex-col flex-1 bg-background h-full min-w-0">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative">
            {friendAvatar ? (
              <img src={friendAvatar} alt={friendName} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                {friendName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background ${friendStatus === 'online' ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-sm text-foreground truncate">{friendName}</h2>
          </div>
        </div>
      </div>

      {/* Messages */}
      {pinnedMessages.length > 0 && (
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
      {/* Messages */}
      <ScrollArea className="flex-1 p-5">
        <div className="space-y-6">
          {channelMessages.map((msg, idx) => {
            const isConsecutive = idx > 0 && channelMessages[idx - 1].userId === msg.userId && new Date(msg.timestamp).getTime() - new Date(channelMessages[idx - 1].timestamp).getTime() < 300000;
            return (
              <div key={msg.id || idx} id={`message-${msg.id}`} className={`group flex gap-4 transition-colors duration-500 rounded-md p-1 -m-1 ${isConsecutive ? "mt-1" : ""}`}>
                {!isConsecutive ? (
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                    {msg.userId === currentUser.id ? (
                      currentUser.avatar ? <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" /> : <div className="font-medium text-sm text-muted-foreground">{msg.userName.charAt(0).toUpperCase()}</div>
                    ) : (
                      friendAvatar ? <img src={friendAvatar} alt="Avatar" className="w-full h-full object-cover" /> : <div className="font-medium text-sm text-muted-foreground">{msg.userName.charAt(0).toUpperCase()}</div>
                    )}
                  </div>
                ) : (
                  <div className="w-10 shrink-0 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] text-muted-foreground mt-1">{formatDate(msg.timestamp)}</span>
                  </div>
                )}
                
                <div className="flex-1 min-w-0 relative">
                  {/* Hover Actions */}
                  <div className="absolute right-0 -top-4 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 bg-card border border-border shadow-sm rounded-md px-1 py-0.5 z-10 transition-opacity">
                    <button onClick={() => setReplyingTo(msg)} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Reply"><Reply className="w-3 h-3"/></button>
                    <button onClick={() => togglePin(msg.id, !msg.is_pinned)} className={`p-1 hover:bg-muted rounded ${msg.is_pinned ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} title={msg.is_pinned ? "Unpin" : "Pin"}><Pin className="w-3 h-3"/></button>
                    <button onClick={() => toggleBookmark(msg.id)} className={`p-1 hover:bg-muted rounded ${bookmarkedMessages?.some(b => b.id === msg.id) ? "text-blue-400" : "text-muted-foreground hover:text-foreground"}`} title="Bookmark"><Bookmark className="w-3 h-3"/></button>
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
                    <div className="flex items-baseline gap-2 mb-1">
                      <span onClick={() => setProfilePanelUserId(msg.userId)} className="font-medium text-[15px] cursor-pointer hover:underline">{msg.userName}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(msg.timestamp)}</span>
                      {msg.is_pinned && <span className="text-[10px] text-indigo-400 ml-2 font-medium flex items-center gap-0.5" title="Pinned message">📌 Pinned</span>}
                    </div>
                  )}
                  {msg.content && <RichText content={msg.content} />}
                  
                  {/* Attachments */}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {msg.attachments.map((att, i) => (
                        <div key={i} className="relative rounded-md overflow-hidden border border-border max-w-sm cursor-zoom-in hover:opacity-90 transition-opacity bg-muted/50" onClick={() => setLightboxUrl(att.url)}>
                          <img src={att.url} alt={att.name || "Attachment"} className="max-h-64 object-contain" loading="lazy" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} className="h-1" />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-5 pt-2">
        {pendingFiles.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {pendingFiles.map((f, i) => (
              <div key={i} className="relative w-16 h-16 rounded-md border border-border overflow-hidden bg-muted flex items-center justify-center group">
                {f.type.startsWith("image/") ? (
                  <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-muted-foreground" />
                )}
                <button
                  onClick={() => setPendingFiles(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleSend} className="relative">
          <input
            type="file"
            multiple
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*"
          />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
          
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Message @${friendName}`}
            disabled={uploading}
            className="w-full bg-muted/30 border border-border/50 rounded-full pl-14 pr-24 py-3.5 text-[15px] focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder:text-muted-foreground/50 disabled:opacity-50"
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button
              type="submit"
              disabled={(!message.trim() && pendingFiles.length === 0) || uploading}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-40 transition-colors shadow-sm"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </div>
        </form>
      </div>

      {lightboxUrl && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8" onClick={() => setLightboxUrl(null)}>
          <button className="absolute top-4 right-4 sm:top-8 sm:right-8 w-10 h-10 bg-muted/50 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>
          <img src={lightboxUrl} alt="Enlarged" className="max-w-full max-h-full object-contain rounded-md shadow-2xl" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
