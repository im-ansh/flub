"use client";

import { useAppStore } from "@/store/app-store";
import { Send, Image as ImageIcon, Smile, X, User, Reply, Bookmark, Trash2, MessageSquare, Edit2, Check, MoreHorizontal, PanelLeftOpen, PanelLeft } from "lucide-react";
import { MessageInputBubble } from "@/components/chat/message-input-bubble";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState, useRef, useEffect } from "react";
import { RichText } from "@/components/rich-text";
import { EmojiPicker } from "@/components/emoji-picker";
import { ThinkingOrb } from "thinking-orbs";
import { GitHubActionMenu } from "@/components/chat/github-action-menu";
import { LinearActionMenu } from "@/components/chat/linear-action-menu";
import { NotionActionMenu } from "@/components/chat/notion-action-menu";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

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
  const { 
    activeDmId, 
    dms, 
    messages, 
    sendMessage, 
    currentUser, 
    setProfilePanelUserId, 
    fetchMessages, 
    toggleBookmark, 
    bookmarkedMessages, 
    connectDmWebSocket, 
    deleteMessage, 
    editMessage,
    toggleReaction,
    replyDrafts, 
    setReplyDraft,
    setActiveThreadId,
    fetchDMs,
    setActiveDmId,
    isSidebarCollapsed,
    setSidebarCollapsed,
    setMobileNavOpen,
    typingUsers,
    sendTypingIndicator,
  } = useAppStore();
  const [openMessageOptionsId, setOpenMessageOptionsId] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const replyingTo = activeDmId && replyDrafts ? replyDrafts[activeDmId] : null;
  const setReplyingTo = (val: any) => {
    if (activeDmId) {
      setReplyDraft(activeDmId, val ? { id: val.id, userName: val.userName, content: val.content } : null);
    }
  };

  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [reactionMessageId, setReactionMessageId] = useState<string | null>(null);
  const [activeGitHubString, setActiveGitHubString] = useState<string | null>(null);
  const [activeGitHubTab, setActiveGitHubTab] = useState<"actions" | "pulls" | "push" | "access">("actions");
  const [activeLinearQuery, setActiveLinearQuery] = useState<string | null>(null);

  const gitHubInputMatch = message.match(/(?:^|\s)\*g([a-zA-Z0-9_\-\.\/]+(?:[:#][a-zA-Z0-9_\-\.\/]+)?)?/i);
  const isGitHubTriggered = activeGitHubString !== null || (gitHubInputMatch !== null);
  const activeRepoString = activeGitHubString !== null ? activeGitHubString : (gitHubInputMatch ? (gitHubInputMatch[1] || "") : "");

  const linearInputMatch = message.match(/\*l([a-zA-Z0-9_\-\.\/]*)/);
  const showLinearMenu = activeLinearQuery !== null || linearInputMatch !== null;

  const [activeNotionQuery, setActiveNotionQuery] = useState<string | null>(null);
  const notionInputMatch = message.match(/\*n([a-zA-Z0-9_\-\.\/]*)/);
  const showNotionMenu = activeNotionQuery !== null || notionInputMatch !== null;

  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeDm = dms.find((d) => d.id === activeDmId);
  const channelMessages = messages[activeDmId || ""] || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [channelMessages.length]);

  useEffect(() => {
    if (currentUser.id && currentUser.id !== "pending" && dms.length === 0) {
      fetchDMs(currentUser.id);
    }
  }, [currentUser.id, dms.length, fetchDMs]);

  useEffect(() => {
    if (!activeDmId && dms.length > 0) {
      setActiveDmId(dms[0].id);
    }
  }, [activeDmId, dms, setActiveDmId]);

  // Realtime DM via WebSocket (no polling)
  useEffect(() => {
    if (!activeDmId) return;

    fetchMessages(activeDmId);
    connectDmWebSocket(activeDmId);

    const handleFocus = () => {
      fetchMessages(activeDmId);
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [activeDmId, fetchMessages, connectDmWebSocket]);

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

  const handleBubbleSend = async (content: string, files?: File[]) => {
    let attachments: { url: string; type: string; name: string }[] = [];
    if (files && files.length > 0) {
      setUploading(true);
      try {
        for (const file of files) {
          if (file.size > MAX_FILE_SIZE) continue;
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
    }
    sendMessage(activeDm.id, content, attachments.length > 0 ? attachments : undefined, replyingTo?.id);
    setReplyingTo(null);
  };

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

    sendMessage(activeDm.id, message.trim(), attachments.length > 0 ? attachments : undefined, replyingTo?.id);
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

  const scrollToMessage = (msgId: string) => {
    const el = document.getElementById(`message-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("bg-emerald-500/15");
      setTimeout(() => el.classList.remove("bg-emerald-500/15"), 1200);
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-background h-full min-w-0">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4 md:px-5 shrink-0 z-10 bg-card/60 backdrop-blur">
        <div className="flex items-center gap-2.5">
          {isSidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="hidden md:flex p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors mr-1"
              title="Expand Sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors mr-1"
            title="Channels & Servers"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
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
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${friendStatus === 'online' ? 'bg-emerald-500' : 'bg-zinc-500'}`} />
              {friendStatus === 'online' ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <ScrollArea className="flex-1 p-5">
        <div className="space-y-5">
          {channelMessages.map((msg, idx) => {
            const isMe = msg.userId === currentUser.id;
            const isConsecutive = idx > 0 && channelMessages[idx - 1].userId === msg.userId && new Date(msg.timestamp).getTime() - new Date(channelMessages[idx - 1].timestamp).getTime() < 300000;
            const repliedMsg = msg.reply_to_id ? channelMessages.find(m => m.id === msg.reply_to_id) : null;
            const threadReplies = channelMessages.filter(m => m.reply_to_id === msg.id);

            return (
              <div key={msg.id || idx} id={`message-${msg.id}`} className={`group flex gap-4 transition-colors duration-500 rounded-lg p-1.5 -m-1.5 hover:bg-muted/30 ${isConsecutive ? "mt-1" : ""}`}>
                {!isConsecutive ? (
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 overflow-hidden mt-0.5">
                    {isMe ? (
                      currentUser.avatar ? <img src={currentUser.avatar} alt="Avatar" loading="lazy" decoding="async" className="w-full h-full object-cover" /> : <div className="font-medium text-sm text-muted-foreground">{msg.userName.charAt(0).toUpperCase()}</div>
                    ) : (
                      friendAvatar ? <img src={friendAvatar} alt="Avatar" loading="lazy" decoding="async" className="w-full h-full object-cover" /> : <div className="font-medium text-sm text-muted-foreground">{msg.userName.charAt(0).toUpperCase()}</div>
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
                    <button 
                      onClick={() => setReactionMessageId(reactionMessageId === msg.id ? null : msg.id)} 
                      className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" 
                      title="Add Reaction"
                    >
                      <Smile className="w-3 h-3"/>
                    </button>
                    <button 
                      onClick={() => setActiveThreadId(msg.id)} 
                      className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" 
                      title="Reply in thread"
                    >
                      <MessageSquare className="w-3 h-3"/>
                    </button>
                    <button 
                      onClick={() => setReplyingTo(msg)} 
                      className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" 
                      title="Quote Reply"
                    >
                      <Reply className="w-3 h-3"/>
                    </button>
                    <button 
                      onClick={() => toggleBookmark(msg.id)} 
                      className={`p-1 hover:bg-muted rounded ${bookmarkedMessages?.some(b => b.id === msg.id) ? "text-emerald-400" : "text-muted-foreground hover:text-foreground"}`} 
                      title="Bookmark"
                    >
                      <Bookmark className="w-3 h-3"/>
                    </button>
                    {isMe && (
                      <button 
                        onClick={() => { setEditingMessageId(msg.id); setEditContent(msg.content); }} 
                        className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" 
                        title="Edit"
                      >
                        <Edit2 className="w-3 h-3"/>
                      </button>
                    )}
                    {isMe && (
                      <button 
                        onClick={() => deleteMessage(activeDm.id, msg.id)} 
                        className="p-1 hover:bg-muted text-red-500/70 hover:text-red-500 hover:bg-red-500/10 rounded" 
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3"/>
                      </button>
                    )}
                  </div>

                  {/* Reply Reference Header with curved branch line */}
                  {msg.reply_to_id && (
                    <div 
                      onClick={() => scrollToMessage(msg.reply_to_id!)}
                      className="flex items-center gap-2 mb-1 text-xs text-muted-foreground cursor-pointer group/reply hover:text-foreground transition-colors"
                    >
                      <div className="w-5 h-3.5 border-l-2 border-t-2 border-zinc-600/50 rounded-tl-[8px] -mb-1 ml-1 shrink-0" />
                      <Reply className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span className="truncate max-w-md">
                        Replying to <span className="font-semibold text-foreground">@{repliedMsg?.userName || "someone"}</span>:{" "}
                        <span className="italic opacity-80">{repliedMsg?.content || "original message"}</span>
                      </span>
                    </div>
                  )}

                  {!isConsecutive && (
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span 
                        onClick={() => setProfilePanelUserId(msg.userId)} 
                        className="font-medium text-xs text-foreground cursor-pointer hover:underline"
                      >
                        {msg.userName}
                      </span>
                      {isMe && (
                        <span className="text-[9px] font-medium px-1 py-px rounded bg-muted text-muted-foreground">you</span>
                      )}
                      <span className="text-[10px] text-muted-foreground">{formatDate(msg.timestamp)}</span>
                    </div>
                  )}

                  {/* Inline Message Edit */}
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
                              editMessage(activeDm.id, msg.id, editContent.trim());
                              setEditingMessageId(null);
                            }
                          }
                          if (e.key === "Escape") {
                            setEditingMessageId(null);
                          }
                        }}
                      />
                      <div className="text-[10px] text-muted-foreground mt-1">
                        escape to <button onClick={() => setEditingMessageId(null)} className="text-foreground hover:underline">cancel</button> • enter to <button onClick={() => { if (editContent.trim()) { editMessage(activeDm.id, msg.id, editContent.trim()); setEditingMessageId(null); } }} className="text-foreground hover:underline">save</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {msg.content && <RichText content={msg.content} />}
                      {msg.edited && <span className="text-[10px] text-muted-foreground ml-1">(edited)</span>}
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
                    </>
                  )}
                  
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

                  {/* Thread Replies Branch Section */}
                  {threadReplies.length > 0 && (
                    <div className="mt-2 flex items-center gap-2 group/branch">
                      <div className="w-5 h-4 border-l-2 border-b-2 border-zinc-600/50 rounded-bl-[8px] -mt-2 ml-1 shrink-0" />
                      <button 
                        onClick={() => setActiveThreadId(msg.id)} 
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/80 hover:bg-accent/90 border border-border/50/70 text-xs text-foreground/90 transition-all shadow-sm group-hover/branch:border-emerald-500/50 group-hover/branch:shadow-md"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-semibold text-emerald-400">
                          {threadReplies.length} {threadReplies.length === 1 ? "reply" : "replies"}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Last reply {formatDate(threadReplies[threadReplies.length - 1]?.timestamp || Date.now())}
                        </span>
                        <span className="text-[10px] text-emerald-400/90 font-bold ml-1">View thread →</span>
                      </button>
                    </div>
                  )}

                  {/* Reactions Display */}
                  {msg.reactions && msg.reactions.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(() => {
                        const grouped: Record<string, string[]> = {};
                        msg.reactions.forEach(r => {
                          if (!grouped[r.emoji]) grouped[r.emoji] = [];
                          grouped[r.emoji].push(r.userId);
                        });
                        return Object.entries(grouped).map(([emoji, userIds]) => {
                          const hasReacted = userIds.includes(currentUser.id);
                          return (
                            <button
                              key={emoji}
                              onClick={() => toggleReaction(activeDm.id, msg.id, emoji)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                                hasReacted 
                                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" 
                                  : "bg-muted/50 border-border hover:bg-muted text-muted-foreground"
                              }`}
                            >
                              <span>{emoji}</span>
                              <span className="text-[10px] font-medium">{userIds.length}</span>
                            </button>
                          );
                        });
                      })()}
                    </div>
                  )}

                  {/* Emoji Picker Popover */}
                  {reactionMessageId === msg.id && (
                    <div className="absolute right-0 top-6 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <EmojiPicker 
                        onSelect={(emoji: any) => { 
                          toggleReaction(activeDm.id, msg.id, emoji.native); 
                          setReactionMessageId(null); 
                        }} 
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {typingUsers && typingUsers.length > 0 && (
            <div className="flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="relative shrink-0 mt-0.5">
                <div className="flex -space-x-4">
                  {typingUsers.slice(0, 3).map((u, i) => (
                    <img key={i} src={u.userAvatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${u.userName}`} alt={u.userName} className="w-8 h-8 rounded-xl object-cover ring-2 ring-background relative z-10" />
                  ))}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="font-semibold text-sm text-foreground truncate">
                    {typingUsers.length === 1 ? typingUsers[0].userName : typingUsers.length === 2 ? `${typingUsers[0].userName} and ${typingUsers[1].userName}` : `${typingUsers.length} people`}
                  </span>
                </div>
                <div className="flex items-center">
                  <div className="px-3 py-1.5 rounded-2xl rounded-tl-sm bg-muted text-foreground flex items-center gap-2">
                    <div className="scale-[0.35] md:scale-[0.4] origin-left -ml-3 -mr-6 flex items-center">
                      <ThinkingOrb state="listening" size={64} />
                    </div>
                    <span className="text-xs text-muted-foreground italic mr-2">{typingUsers.length === 1 ? "is" : "are"} typing...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-1" />
        </div>
      </ScrollArea>

      {/* GitHub Action Menu Floating Above Input */}
      {activeRepoString && (
        <div className="px-6 pb-2 flex justify-center">
          <GitHubActionMenu
            repoString={activeRepoString}
            onClose={() => {
              setActiveGitHubString(null);
              if (gitHubInputMatch) {
                setMessage(message.replace(gitHubInputMatch[0], "").trim());
              }
            }}
            onInsertToChat={(text) => {
              setMessage(prev => prev ? `${prev} ${text}` : text);
              setActiveGitHubString(null);
            }}
          />
        </div>
      )}

      {/* Linear Action Menu Floating Above Input */}
      {showLinearMenu && (
        <div className="px-6 pb-2 flex justify-center">
          <LinearActionMenu
            query={activeLinearQuery || (linearInputMatch ? linearInputMatch[1] : "")}
            onClose={() => {
              setActiveLinearQuery(null);
              if (linearInputMatch) {
                setMessage(message.replace(linearInputMatch[0], "").trim());
              }
            }}
            onInsertToChat={(text) => {
              setMessage(prev => prev ? `${prev} ${text}` : text);
              setActiveLinearQuery(null);
            }}
          />
        </div>
      )}

      {/* Notion Action Menu Floating Above Input */}
      {showNotionMenu && (
        <div className="px-6 pb-2 flex justify-center">
          <NotionActionMenu
            query={activeNotionQuery || (notionInputMatch ? notionInputMatch[1] : "")}
            onClose={() => {
              setActiveNotionQuery(null);
              if (notionInputMatch) {
                setMessage(message.replace(notionInputMatch[0], "").trim());
              }
            }}
            onInsertToChat={(text) => {
              setMessage(prev => prev ? `${prev} ${text}` : text);
              setActiveNotionQuery(null);
            }}
          />
        </div>
      )}

      {/* Input Area (Unified Reference Design) */}
      <div className="p-3 md:p-4 bg-background border-t border-border shrink-0">
        <MessageInputBubble
          placeholder={uploading ? "Uploading..." : `Message @${friendName}...`}
          onSend={handleBubbleSend}
          replyingTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
          disabled={uploading}
          isDM={true}
          onTriggerGitHub={() => setMessage(prev => prev ? `${prev} *g` : "*g")}
          onTriggerLinear={() => setActiveLinearQuery("")}
          onTriggerNotion={() => setActiveNotionQuery("")}
          onTyping={(isTyping) => sendTypingIndicator(isTyping, true)}
        />
      </div>
      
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
