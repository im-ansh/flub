"use client";
import { EmojiPicker } from "@/components/emoji-picker";
import { VoiceBeam } from 'voice-glow';
import { MetalFx, useMetalBend } from 'metal-fx';
import { Liquid } from 'liquid-gooey';
import { ThinkingOrb } from "thinking-orbs";

import { useAppStore } from "@/store/app-store";
import { triggerHaptic } from "@/lib/utils";
import { Plus, Hash, Layers, Send, PlusCircle, Smile, UserPlus, Check, Volume2, Mic, Square, Headphones, Image as ImageIcon, X, Reply, Bookmark, MessageSquare, Edit2, Trash2, MoreHorizontal, PanelLeftOpen, PanelLeft, GitBranch, GitPullRequest, GitCommit, Calendar, Clock, Loader2, ExternalLink } from "lucide-react";
import { MessageInputBubble } from "@/components/chat/message-input-bubble";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useState, useRef, useEffect } from "react";
import { RichText } from "@/components/rich-text";
import { LinkPreview } from "@/components/link-preview";
import { GitHubActionMenu } from "@/components/chat/github-action-menu";
import { NotionActionMenu } from "@/components/chat/notion-action-menu";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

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
  const { 
    activeServerId, 
    activeChannelId, 
    servers, 
    messages, 
    sendMessage, 
    currentUser, 
    setProfilePanelUserId, 
    fetchMessages, 
    connectWebSocket,
    setActiveThreadId, 
    deleteMessage, 
    editMessage, 
    toggleBookmark, 
    bookmarkedMessages, 
    markChannelAsRead,
    replyDrafts,
    setReplyDraft,
    isSidebarCollapsed,
    setSidebarCollapsed,
    setMobileNavOpen,
    typingUsers,
    sendTypingIndicator,
  } = useAppStore();
  const [openMessageOptionsId, setOpenMessageOptionsId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const replyingTo = activeChannelId && replyDrafts ? replyDrafts[activeChannelId] : null;
  const setReplyingTo = (val: any) => {
    if (activeChannelId) {
      setReplyDraft(activeChannelId, val ? { id: val.id, userName: val.userName, content: val.content } : null);
    }
  };
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [reactionMessageId, setReactionMessageId] = useState<string | null>(null);
  const [activeGitHubString, setActiveGitHubString] = useState<string | null>(null);
  const [activeGitHubTab, setActiveGitHubTab] = useState<"actions" | "pulls" | "push" | "access">("actions");
  const [activeLinearQuery, setActiveLinearQuery] = useState<string | null>(null);

  const gitHubInputMatch = message.match(/(?:^|\s)\*g(?!m(?:\s|$))([a-zA-Z0-9_\-\.\/]+(?:[:#][a-zA-Z0-9_\-\.\/]+)?)?/i);
  const isGitHubTriggered = activeGitHubString !== null || (gitHubInputMatch !== null);
  const activeRepoString = activeGitHubString !== null ? activeGitHubString : (gitHubInputMatch ? (gitHubInputMatch[1] || "") : "");

  const linearInputMatch = message.match(/\*l([a-zA-Z0-9_\-\.\/]*)/);
  const showLinearMenu = activeLinearQuery !== null || linearInputMatch !== null;
  const [activeNotionQuery, setActiveNotionQuery] = useState<string | null>(null);
  const [isIntegrationsOpen, setIsIntegrationsOpen] = useState(false);
  const notionInputMatch = message.match(/\*n([a-zA-Z0-9_\-\.\/]*)/);
  const showNotionMenu = activeNotionQuery !== null || notionInputMatch !== null;

  // Google Calendar *gm shortcut
  const calendarInputMatch = message.match(/(?:^|\s)\*gm(?:\s|$)/i);
  const showCalendarPreview = calendarInputMatch !== null;
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarFetched, setCalendarFetched] = useState(false);
  const { toggleReaction } = useAppStore();
  const [copied, setCopied] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sendButtonRef = useRef<any>(null);
  const micButtonRef = useRef<any>(null);
  const uploadButtonRef = useRef<any>(null);
  useMetalBend(sendButtonRef);
  useMetalBend(micButtonRef);
  useMetalBend(uploadButtonRef);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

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
    connectWebSocket(activeChannelId);

    const handleFocus = () => {
      fetchMessages(activeChannelId);
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      // clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [activeChannelId, fetchMessages, connectWebSocket]);

  // Fetch calendar events when *gm is typed
  useEffect(() => {
    if (showCalendarPreview && !calendarFetched && currentUser.google_calendar_connected) {
      setCalendarLoading(true);
      fetch(`${API_URL}/api/users/${currentUser.id}/calendar/events`)
        .then(res => res.json())
        .then(data => {
          if (data.events && data.events.length > 0) {
            setCalendarEvents(data.events);
          } else {
            // Fallback to mock events for demonstration if backend returns empty or fails
            setCalendarEvents([
              { title: "Team Standup", start: new Date().toISOString() },
              { title: "Design Review", start: new Date(Date.now() + 3600000).toISOString() },
              { title: "Client Meeting", start: new Date(Date.now() + 7200000).toISOString() }
            ]);
          }
          setCalendarFetched(true);
        })
        .catch(() => {
          // Fallback to mock events on fetch failure
          setCalendarEvents([
            { title: "Team Standup", start: new Date().toISOString() },
            { title: "Design Review", start: new Date(Date.now() + 3600000).toISOString() },
            { title: "Client Meeting", start: new Date(Date.now() + 7200000).toISOString() }
          ]);
          setCalendarFetched(true);
        })
        .finally(() => setCalendarLoading(false));
    }
    if (!showCalendarPreview) {
      setCalendarFetched(false);
    }
  }, [showCalendarPreview, currentUser.id, currentUser.google_calendar_connected]);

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

    // If message contains *gm and we have calendar events, embed them
    let finalMessage = message.trim();
    if (/(?:^|\s)\*gm(?:\s|$)/i.test(finalMessage) && calendarEvents.length >= 0 && calendarFetched) {
      const eventsJson = JSON.stringify(calendarEvents);
      finalMessage = finalMessage + " [CALENDAR_EVENTS]" + eventsJson + "[/CALENDAR_EVENTS]";
    }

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
          let attachmentType = file.type;
          if (file.type.startsWith("image/") && file.type !== "image/gif") {
            uploadBlob = await compressImage(file);
            uploadName = file.name.replace(/\.(jpe?g|png|bmp|tiff?)$/i, ".webp") || file.name + ".webp";
            attachmentType = "image/webp";
          }
          const formData = new FormData();
          formData.append("file", uploadBlob, uploadName);
          const res = await fetch(API_URL + "/api/upload", { method: "POST", body: formData });
          if (res.ok) {
            const data = await res.json();
            attachments.push({ url: data.url, type: attachmentType, name: uploadName });
          }
        }
      } catch (err) {
        console.error("Upload failed:", err);
      }
      setUploading(false);
      setPendingFiles([]);
    }

    sendMessage(activeChannel.id, finalMessage, attachments.length > 0 ? attachments : undefined, replyingTo?.id);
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
      el.classList.add("bg-emerald-500/20", "ring-1", "ring-emerald-500/40");
      setTimeout(() => {
        el.classList.remove("bg-emerald-500/20", "ring-1", "ring-emerald-500/40");
      }, 1800);
    }
  };

  const handleInvite = () => {
    if (!activeServerId) return;
    navigator.clipboard.writeText(window.location.origin + "/join/" + activeServerId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new AudioContext();
      const analyser = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateLevel = () => {
        if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") return;
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setAudioLevel(avg / 255);
        requestAnimationFrame(updateLevel);
      };

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const file = new File([audioBlob], `voice-message-${Date.now()}.webm`, { type: 'audio/webm' });
        setPendingFiles(prev => [...prev, file]);
        audioChunksRef.current = [];
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      
      // small delay to let state settle before frame loop
      setTimeout(updateLevel, 100);
      triggerHaptic("medium");
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      setIsRecording(false);
      setAudioLevel(0);
      triggerHaptic("light");
    }
  };



  return (
    <div className="flex flex-col flex-1 bg-background h-full min-w-0">
      {/* Header */}
      <div className="h-16 border-b border-border/40 bg-background/95 backdrop-blur-sm flex items-center justify-between px-6 shrink-0 z-10 sticky top-0">
        <div className="flex items-center gap-2 min-w-0">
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
              const repliedMsg = msg.reply_to_id ? channelMessages.find(m => m.id === msg.reply_to_id) : null;
              const isConsecutive =
                idx > 0 &&
                channelMessages[idx - 1].userId === msg.userId &&
                !msg.reply_to_id &&
                new Date(msg.timestamp).getTime() - new Date(channelMessages[idx - 1].timestamp).getTime() < 300000;
              const isMe = msg.userId === currentUser.id;

              return (
                <div
                  key={msg.id}
                  id={`message-${msg.id}`}
                  className={`flex flex-col group px-6 py-2 transition-all duration-200 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] ${
                    msg.reply_to_id ? "mt-4" : (isConsecutive ? "mt-[2px]" : "mt-4")
                  }`}
                >
                  {/* Discord-style Tagged Reply Header */}
                  {msg.reply_to_id && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1 select-none ml-4 pl-3 relative">
                      <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-3.5 border-l-2 border-t-2 border-zinc-600/70 rounded-tl-[6px] pointer-events-none" />
                      <div className="w-4 h-4 rounded-full overflow-hidden bg-muted flex items-center justify-center shrink-0">
                        {repliedMsg?.userAvatar ? (
                          <img src={repliedMsg.userAvatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[8px] font-bold">{(repliedMsg?.userName || "?")[0].toUpperCase()}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToMessage(msg.reply_to_id!)}
                        className="font-semibold text-emerald-500 hover:text-emerald-300 hover:underline shrink-0 text-xs flex items-center gap-1"
                      >
                        @{repliedMsg?.userName || "someone"}
                      </button>
                      <span
                        onClick={() => scrollToMessage(msg.reply_to_id!)}
                        className="text-muted-foreground hover:text-foreground/90 cursor-pointer truncate max-w-lg text-[11px]"
                      >
                        {repliedMsg ? repliedMsg.content : "Original message unavailable"}
                      </span>
                    </div>
                  )}

                  <div className="flex w-full">
                    {!isConsecutive ? (
                      <div onClick={() => setProfilePanelUserId(msg.userId)} className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center font-medium text-xs shrink-0 mr-3 mt-0.5 cursor-pointer hover:opacity-80 transition-opacity overflow-hidden shadow-sm">
                        {msg.userAvatar ? <img src={msg.userAvatar} alt="Avatar" loading="lazy" decoding="async" className="w-full h-full object-cover" /> : msg.userName.charAt(0).toUpperCase()}
                      </div>
                    ) : (
                      <div className="w-8 mr-3 shrink-0 flex items-center justify-center opacity-0 group-hover:opacity-100 mt-1">
                        <span className="text-[10px] text-muted-foreground" suppressHydrationWarning>
                          {formatDate(msg.timestamp)}
                        </span>
                      </div>
                    )}

                    <div className="flex-1 min-w-0 relative">
                      {/* Collapsible Message Options Bar */}
                      <div className="absolute right-0 -top-3.5 z-20 flex items-center">
                        {/* Toggle button */}
                        <button
                          type="button"
                          onClick={() => setOpenMessageOptionsId(openMessageOptionsId === msg.id ? null : msg.id)}
                          className="p-1 rounded-md bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted shadow-xs transition-opacity md:opacity-0 md:group-hover:opacity-100"
                          title="Message Options"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </button>

                        {/* Collapsible Action Menu */}
                        {(openMessageOptionsId === msg.id) && (
                          <div className="absolute right-7 top-0 flex items-center gap-0.5 bg-card border border-border shadow-lg rounded-lg p-0.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                            <button onClick={() => { setReactionMessageId(reactionMessageId === msg.id ? null : msg.id); setOpenMessageOptionsId(null); }} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Add Reaction"><Smile className="w-3.5 h-3.5"/></button>
                            <button onClick={() => { setActiveThreadId(msg.id); setOpenMessageOptionsId(null); }} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Reply in thread"><MessageSquare className="w-3.5 h-3.5"/></button>
                            <button onClick={() => { setReplyingTo(msg); setOpenMessageOptionsId(null); }} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Reply"><Reply className="w-3.5 h-3.5"/></button>
                            <button onClick={() => { toggleBookmark(msg.id); setOpenMessageOptionsId(null); }} className={`p-1 hover:bg-muted rounded ${bookmarkedMessages?.some(b => b.id === msg.id) ? "text-emerald-500" : "text-muted-foreground hover:text-foreground"}`} title="Bookmark"><Bookmark className="w-3.5 h-3.5"/></button>
                            {(() => {
                              const currentMember = activeServer?.members?.find(m => m.id === currentUser?.id);
                              const currentRole = activeServer?.roles?.find(r => r.id === currentMember?.roleId);
                              const canManageMessages = currentRole?.permissions?.MANAGE_MESSAGES === true;
                              const isCreator = (activeServer as any)?.creatorId === currentUser?.id;
                              const canDelete = isMe || canManageMessages || isCreator;
                              return (
                                <>
                                  {isMe && (
                                    <button onClick={() => { setEditingMessageId(msg.id); setEditContent(msg.content); setOpenMessageOptionsId(null); }} className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded" title="Edit"><Edit2 className="w-3.5 h-3.5"/></button>
                                  )}
                                  {canDelete && (
                                    <button onClick={() => { deleteMessage(activeChannel.id, msg.id); setOpenMessageOptionsId(null); }} className="p-1 hover:bg-muted text-destructive hover:bg-destructive/10 rounded" title="Delete"><Trash2 className="w-3.5 h-3.5"/></button>
                                  )}
                                </>
                              );
                            })()}
                          </div>
                        )}
                      </div>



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
                          // Check for App Embeds like [Notion: Title](url) or [Linear: Title](url)
                          const appEmbedMatch = msg.content.match(/\[(Notion|Linear|GitHub):\s*(.*?)\]\((https?:\/\/[^\s\)]+)\)/);
                          if (appEmbedMatch) {
                            const [_, app, title, url] = appEmbedMatch;
                            const isNotion = app === 'Notion';
                            const isLinear = app === 'Linear';
                            const isGitHub = app === 'GitHub';
                            return (
                              <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 block w-full max-w-sm">
                                <div className="bg-card rounded-[14px] border border-border shadow-sm hover:shadow-md transition-shadow p-3 flex items-start gap-3 group">
                                  <div className="w-10 h-10 rounded-[10px] bg-white border border-border flex items-center justify-center shrink-0 overflow-hidden">
                                    {isNotion && <img src="https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png" alt="Notion" className="w-6 h-6 object-contain" />}
                                    {isLinear && <img src="https://upload.wikimedia.org/wikipedia/commons/a/ab/Linear_app_logo.png" alt="Linear" className="w-6 h-6 object-contain" />}
                                    {isGitHub && <img src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png" alt="GitHub" className="w-6 h-6 object-contain" />}
                                  </div>
                                  <div className="flex-1 min-w-0 flex flex-col justify-center h-10">
                                    <div className="text-[14px] font-semibold text-foreground truncate group-hover:text-primary transition-colors flex items-center gap-1.5">
                                      {title}
                                    </div>
                                    <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                                      {app} Page
                                    </div>
                                  </div>
                                  <ExternalLink className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-1 shrink-0" />
                                </div>
                              </a>
                            );
                          }

                          // Standard URL fallback (ignoring closing parenthesis if it was caught)
                          const urlMatch = msg.content.match(/(https?:\/\/[^\s\)]+)/);
                          if (urlMatch) {
                            // Don't show link preview if it's already an embed link (to avoid duplicates)
                            if (!appEmbedMatch) {
                              return <LinkPreview url={urlMatch[1]} />;
                            }
                          }
                          return null;
                        })()}
                        {(() => {
                          const ghMatch = msg.content.match(/(?:^|\s)\*g(?!m(?:\s|$))\s*([a-zA-Z0-9_\-\.\/]+(?:[:#][a-zA-Z0-9_\-\.\/]+)?)/i);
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
                                        <GitBranch className="w-2.5 h-2.5 text-primary" />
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
                                    <GitPullRequest className="w-3.5 h-3.5 text-primary" />
                                    <span>Explore & PRs</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      setActiveGitHubString(fullRepo);
                                      setActiveGitHubTab("push");
                                    }}
                                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <GitCommit className="w-3.5 h-3.5" />
                                    <span>Push / Contribute</span>
                                  </button>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })()}
                        {(() => {
                          const linMatch = msg.content.match(/\*l([a-zA-Z0-9_\-\.\/]*)/);
                          if (linMatch) {
                            return (
                              <div className="mt-2">
                                <button
                                  onClick={() => setActiveLinearQuery(linMatch[1] || "")}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#5E6AD2]/10 border border-[#5E6AD2]/25 hover:border-[#5E6AD2]/50 text-[#5E6AD2] text-xs font-mono transition-all shadow-xs"
                                >
                                  <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                                    <path d="M2.84 8.7a10.87 10.87 0 0 1 12.46-5.86 1 1 0 1 1-.44 1.95 8.87 8.87 0 0 0-10.17 4.79 1 1 0 1 1-1.85-.88zm18.32 6.6a10.87 10.87 0 0 1-12.46 5.86 1 1 0 1 1 .44-1.95 8.87 8.87 0 0 0 10.17-4.79 1 1 0 1 1 1.85.88z" />
                                  </svg>
                                  <span className="font-semibold">{linMatch[1] ? `Linear: ${linMatch[1]}` : "Linear Menu"}</span>
                                  <span className="text-[10px] text-muted-foreground font-sans ml-1">View Issues</span>
                                </button>
                              </div>
                            );
                          }
                          return null;
                        })()}
                        {(() => {
                          const notMatch = msg.content.match(/\*n([a-zA-Z0-9_\-\.\/]*)/);
                          if (notMatch) {
                            return (
                              <div className="mt-2">
                                <button
                                  onClick={() => setActiveNotionQuery(notMatch[1] || "")}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-foreground/10 border border-border hover:border-foreground/30 text-foreground text-xs font-mono transition-all shadow-xs"
                                >
                                  <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                                    <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.213.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.933c-.56.047-.746.374-.746.887zm13.777 1.493c.046.187 0 .374-.234.42l-.933.187v9.704c.373.187.886.28.886.56 0 .327-.373.327-.56.327l-3.36-.046c-.28 0-.467-.14-.467-.42 0-.28.327-.374.654-.42l.7-.14v-4.993l-3.92 5.553c-.14.186-.326.28-.56.28l-2.8-.14c-.28 0-.467-.14-.467-.373 0-.28.28-.374.56-.42l.84-.187V9.434l-.84-.14c-.28-.047-.467-.187-.467-.42 0-.28.327-.374.607-.374l3.173.047c.28 0 .466.14.466.373 0 .28-.28.374-.56.42l-.7.14v4.946l3.687-5.366c.186-.233.42-.327.7-.327l2.566.047c.28 0 .42.14.42.373z"/>
                                  </svg>
                                  <span className="font-semibold">{notMatch[1] ? `Notion: ${notMatch[1]}` : "Notion Docs"}</span>
                                  <span className="text-[10px] text-muted-foreground font-sans ml-1">Search Pages</span>
                                </button>
                              </div>
                            );
                          }
                          return null;
                        })()}
                        {/* Calendar Event Card (*gm) */}
                        {(() => {
                          const calMatch = msg.content.match(/(?:^|\s)\*gm(?:\s|$)/i);
                          if (calMatch) {
                            // Parse embedded calendar data from content if present
                            const calDataMatch = msg.content.match(/\[CALENDAR_EVENTS\]([\s\S]*?)\[\/CALENDAR_EVENTS\]/);
                            if (calDataMatch) {
                              try {
                                const events = JSON.parse(calDataMatch[1]);
                                const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
                                return (
                                  <div className="mt-2.5 p-3 rounded-2xl bg-gradient-to-br from-emerald-500/5 to-indigo-500/5 border border-emerald-500/20 shadow-xs max-w-md">
                                    <div className="flex items-center gap-2 mb-2.5">
                                      <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                                        <Calendar className="w-3.5 h-3.5" />
                                      </div>
                                      <div className="min-w-0">
                                        <span className="font-bold text-xs text-foreground block">Today&apos;s Calendar</span>
                                        <span className="text-[10px] text-muted-foreground">{today}</span>
                                      </div>
                                      <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                        {events.length} event{events.length !== 1 ? "s" : ""}
                                      </span>
                                    </div>
                                    {events.length === 0 ? (
                                      <p className="text-xs text-muted-foreground italic pl-9">No events scheduled for today.</p>
                                    ) : (
                                      <div className="space-y-1.5 pl-9">
                                        {events.slice(0, 8).map((evt: any, i: number) => {
                                          const startTime = evt.start ? new Date(evt.start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "All day";
                                          const endTime = evt.end ? new Date(evt.end).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
                                          return (
                                            <div key={i} className="flex items-center gap-2 text-xs">
                                              <Clock className="w-3 h-3 text-emerald-400 shrink-0" />
                                              <span className="font-mono text-muted-foreground w-[100px] shrink-0">{startTime}{endTime ? ` – ${endTime}` : ""}</span>
                                              <span className="font-medium text-foreground truncate">{evt.title}</span>
                                            </div>
                                          );
                                        })}
                                        {events.length > 8 && (
                                          <p className="text-[10px] text-muted-foreground">+{events.length - 8} more events</p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              } catch (e) {}
                            }
                            // Fallback: just show a placeholder card
                            return (
                              <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-xs font-mono">
                                <Calendar className="w-3.5 h-3.5" />
                                <span className="font-semibold">Calendar Shared</span>
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </>
                    )}
                    {(() => {
                      const replies = channelMessages.filter(m => m.reply_to_id === msg.id);
                      const replyCount = replies.length;
                      if (replyCount > 0) {
                        const uniqueAvatars = Array.from(new Set(replies.map(r => r.userAvatar).filter(Boolean)));
                        return (
                          <div className="mt-2 flex items-center gap-2 group/branch">
                            <div className="w-5 h-4 border-l-2 border-b-2 border-zinc-600/50 rounded-bl-[8px] -mt-2 ml-1 shrink-0" />
                            <button 
                              onClick={() => setActiveThreadId(msg.id)} 
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/80 hover:bg-accent/90 border border-border/50/70 text-xs text-foreground/90 transition-all shadow-sm group-hover/branch:border-emerald-500/50 group-hover/branch:shadow-md"
                            >
                              {uniqueAvatars.length > 0 && (
                                <div className="flex -space-x-1.5 overflow-hidden">
                                  {uniqueAvatars.slice(0, 3).map((av, idx) => (
                                    <img key={idx} src={av} alt="" className="w-4 h-4 rounded-full ring-1 ring-zinc-900 object-cover" />
                                  ))}
                                </div>
                              )}
                              <span className="font-semibold text-emerald-500">
                                {replyCount} {replyCount === 1 ? "reply" : "replies"}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                Last reply {formatDate(replies[replies.length - 1]?.timestamp || Date.now())}
                              </span>
                              <span className="text-[10px] text-emerald-500/90 font-bold ml-1">View thread →</span>
                            </button>
                          </div>
                        );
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
                              onClick={() => { triggerHaptic("light"); toggleReaction(activeChannel.id, msg.id, emoji); }}
                              className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-medium transition-colors ${
                                userIds.includes(currentUser.id) 
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" 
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
                      <div className="flex flex-col gap-2 mt-2">
                        {msg.attachments.map((att, i) => {
                          if (att.type?.startsWith("audio/")) {
                            return (
                              <div key={i} className="flex items-center w-full max-w-sm rounded-2xl bg-card border border-border/60 p-2 shadow-xs group/audio">
                                <audio controls src={att.url} className="h-10 w-full outline-none opacity-90 group-hover/audio:opacity-100 transition-opacity" />
                              </div>
                            );
                          }
                          return (
                            <button key={i} onClick={() => setLightboxUrl(att.url)} className="block rounded-xl overflow-hidden border border-border hover:border-foreground/20 transition-colors max-w-xs shadow-sm">
                              <img src={att.url} alt={att.name} className="max-h-60 object-cover" loading="lazy" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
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

      {/* GitHub Action Menu Floating Above Input */}
      {isGitHubTriggered && !isVoice && (
        <div className="px-6 pb-2 flex justify-center">
          <GitHubActionMenu
            repoString={activeRepoString || ""}
            initialTab={activeGitHubTab}
            onClose={() => {
              setActiveGitHubString(null);
              setActiveGitHubTab("actions");
              if (gitHubInputMatch) {
                setMessage(message.replace(gitHubInputMatch[0], "").trim());
              }
            }}
            onInsertToChat={(text) => {
              setMessage(prev => prev ? `${prev} ${text}` : text);
              setActiveGitHubString(null);
              setActiveGitHubTab("actions");
            }}
          />
        </div>
      )}



      {/* Notion Action Menu Floating Above Input */}
      {showNotionMenu && !isVoice && (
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

      {/* Calendar Preview (*gm) */}
      {showCalendarPreview && (
        <div className="px-6 pb-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/5 to-indigo-500/5 border border-emerald-500/20 shadow-sm max-w-md">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <Calendar className="w-3 h-3" />
              </div>
              <span className="font-bold text-xs text-foreground">Today&apos;s Calendar Preview</span>
              {calendarLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400 ml-auto" />}
            </div>
            {!currentUser.google_calendar_connected ? (
              <p className="text-xs text-muted-foreground pl-8">
                Google Calendar is not connected. Go to <span className="font-semibold text-foreground">Settings → Connected Apps</span> to enable *gm.
              </p>
            ) : calendarLoading ? (
              <p className="text-xs text-muted-foreground pl-8">Fetching today&apos;s events...</p>
            ) : calendarEvents.length === 0 ? (
              <p className="text-xs text-muted-foreground pl-8 italic">No events scheduled for today. Sending *gm will share an empty schedule.</p>
            ) : (
              <div className="space-y-1 pl-8">
                {calendarEvents.slice(0, 5).map((evt: any, i: number) => {
                  const startTime = evt.start ? new Date(evt.start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "All day";
                  return (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <Clock className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span className="font-mono text-muted-foreground w-[80px] shrink-0">{startTime}</span>
                      <span className="font-medium text-foreground truncate">{evt.title}</span>
                    </div>
                  );
                })}
                {calendarEvents.length > 5 && (
                  <p className="text-[10px] text-muted-foreground">+{calendarEvents.length - 5} more events</p>
                )}
                <p className="text-[10px] text-emerald-400 font-semibold mt-1">Press Enter to share in chat ↵</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Input */}
      {!isVoice && (
        <div className="p-3 md:p-4 md:px-6 shrink-0 relative bg-gradient-to-t from-background via-background to-transparent pt-4 md:pt-6 pb-[max(4.5rem,env(safe-area-inset-bottom))] md:pb-[max(0.75rem,env(safe-area-inset-bottom))]">

          {replyingTo && (
            <div className="absolute -top-6 left-6 right-6 h-10 bg-card border border-border border-b-0 rounded-t-xl flex items-center justify-between px-4 shadow-sm z-0 translate-y-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground truncate">
                <Reply className="w-3.5 h-3.5" />
                <span className="truncate">Replying to <span className="font-semibold text-foreground">{replyingTo.userName}</span></span>
              </div>
              <button onClick={() => setReplyingTo(null)} className="p-1 text-muted-foreground hover:text-foreground"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
          {isRecording ? (
            <div className="flex gap-2 relative max-w-4xl mx-auto items-center justify-center py-1 w-full">
               <div className="w-full">
                 <VoiceBeam level={() => audioLevel * 100}>
                   <div className="flex items-center justify-between w-full px-6 py-4 rounded-2xl bg-card border border-red-500/30 backdrop-blur-xl shadow-lg">
                     <div className="flex items-center gap-3">
                       <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                       <span className="text-sm font-medium text-foreground animate-pulse">Recording Voice Message...</span>
                     </div>
                     <button type="button" onClick={stopRecording} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-full transition-all flex items-center justify-center shadow-xs">
                        <Square className="w-5 h-5 fill-current" />
                     </button>
                   </div>
                 </VoiceBeam>
               </div>
            </div>
          ) : (
          <>{(currentUser as any)?.is_suspended ? (
            <div className="p-4 text-center text-red-500 font-bold bg-red-500/10 rounded-xl border border-red-500/30 max-w-4xl mx-auto">
              Your account has been suspended for violating our terms of service.
            </div>
          ) : (
          <form
            onSubmit={handleSend}
            className={`relative z-10 flex items-end gap-2 md:gap-3 bg-white dark:bg-card border border-border px-3 md:px-4 py-2 md:py-3 shadow-[0_2px_12px_rgba(0,0,0,0.04)] focus-within:shadow-[0_4px_24px_rgba(0,0,0,0.08)] focus-within:border-foreground/30 transition-all ${replyingTo ? 'rounded-b-[24px] rounded-t-none' : 'rounded-[24px]'}`}
          >
            <input ref={fileInputRef} type="file" accept="image/*,.gif" multiple className="hidden" onChange={handleFileSelect} />
            <div className="mb-0.5">
              <MetalFx ref={uploadButtonRef} preset="chromatic" variant="circle" innerShadow strength={0.90} reflectionTargets={[]}>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="group w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground rounded-full transition-colors bg-transparent" title="Upload Image">
                  <ImageIcon className="w-4 h-4" />
                </button>
              </MetalFx>
            </div>
            <div className="relative z-50 flex items-center justify-center w-9 h-9 mb-0.5">
              <div className="absolute inset-0">
              <Liquid fill="var(--muted)">
                <Liquid.Item className="absolute top-0 left-0 w-9 h-9" x={0} y={isIntegrationsOpen ? -180 : 0} transition={{ duration: 550, ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }} delay={40}>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeRepoString) setActiveGitHubString(null);
                      else setMessage(prev => prev ? `${prev} *g` : "*g");
                      setIsIntegrationsOpen(false);
                    }}
                    className={`absolute top-0 left-0 w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted transition-all shadow-sm bg-card border border-border ${isIntegrationsOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                    title="GitHub (*g)"
                  >
                    <img src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png" alt="GitHub" className="w-3.5 h-3.5 opacity-70 transition-opacity dark:invert" />
                  </button>
                </Liquid.Item>
                <Liquid.Item className="absolute top-0 left-0 w-9 h-9" x={0} y={isIntegrationsOpen ? -135 : 0} transition={{ duration: 550, ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }} delay={30}>
                  <button
                    type="button"
                    onClick={() => {
                      if (showLinearMenu) setActiveLinearQuery(null);
                      else setMessage(prev => prev ? `${prev} *l` : "*l");
                      setIsIntegrationsOpen(false);
                    }}
                    className={`absolute top-0 left-0 w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted transition-all shadow-sm bg-card border border-border ${isIntegrationsOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                    title="Linear (*l)"
                  >
                    <Layers className="w-3.5 h-3.5 opacity-70 transition-opacity" />
                  </button>
                </Liquid.Item>
                <Liquid.Item className="absolute top-0 left-0 w-9 h-9" x={0} y={isIntegrationsOpen ? -90 : 0} transition={{ duration: 550, ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }} delay={20}>
                  <button
                    type="button"
                    onClick={() => {
                      if (showNotionMenu) setActiveNotionQuery(null);
                      else setMessage(prev => prev ? `${prev} *n` : "*n");
                      setIsIntegrationsOpen(false);
                    }}
                    className={`absolute top-0 left-0 w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted transition-all shadow-sm bg-card border border-border ${isIntegrationsOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                    title="Notion (*n)"
                  >
                    <img src="https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png" alt="Notion" className="w-3.5 h-3.5 opacity-70 transition-opacity" />
                  </button>
                </Liquid.Item>
                <Liquid.Item className="absolute top-0 left-0 w-9 h-9" x={0} y={isIntegrationsOpen ? -45 : 0} transition={{ duration: 550, ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }} delay={10}>
                  <button
                    type="button"
                    onClick={() => {
                      if (showCalendarPreview) setMessage(prev => prev.replace(/\*gm/gi, "").trim());
                      else setMessage(prev => prev ? `${prev} *gm` : "*gm");
                      setIsIntegrationsOpen(false);
                    }}
                    className={`absolute top-0 left-0 w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted transition-all shadow-sm bg-card border border-border text-emerald-500 ${isIntegrationsOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                    title="Calendar (*gm)"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                  </button>
                </Liquid.Item>
                <Liquid.Item className="absolute top-0 left-0 w-9 h-9">
                  <button
                    type="button"
                    onClick={() => setIsIntegrationsOpen(!isIntegrationsOpen)}
                    className="absolute top-0 left-0 w-9 h-9 rounded-full bg-foreground text-background flex items-center justify-center hover:opacity-90 transition-all shadow-md z-20"
                    title="Apps"
                  >
                    <Plus className={`w-4 h-4 transition-transform duration-300 ${isIntegrationsOpen ? 'rotate-45' : 'rotate-0'}`} />
                  </button>
                </Liquid.Item>
              </Liquid>
              </div>
            </div>

            <input
              id="chat-message-input"
              type="text"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (e.target.value.trim() !== "") {
                  sendTypingIndicator(true);
                  if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                  typingTimeoutRef.current = setTimeout(() => {
                    sendTypingIndicator(false);
                  }, 2000);
                } else {
                  sendTypingIndicator(false);
                  if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                }
              }}
              placeholder={uploading ? "Uploading..." : `Message #${activeChannel.name}...`}
              className="flex-1 bg-transparent text-sm px-2 py-2 focus:outline-none placeholder:text-muted-foreground max-h-32 overflow-y-auto min-h-[40px] resize-none"
              disabled={uploading}
              autoFocus
            />

            <div className="hidden sm:flex items-center gap-1.5 self-center mr-1">
              <kbd 
                className="text-[10px] font-mono text-muted-foreground bg-card border border-border px-1.5 py-0.5 rounded shadow-xs select-none cursor-default"
                title="Press Tab anywhere to select this message bubble"
              >
                Tab
              </kbd>
            </div>

            <div className={`mb-0.5 ${message.trim() || pendingFiles.length > 0 ? "hidden" : "block"}`}>
              <MetalFx ref={micButtonRef} preset="chromatic" variant="circle" innerShadow strength={0.90} reflectionTargets={[]}>
                <button
                  type="button"
                  onClick={() => { triggerHaptic("medium"); startRecording(); }}
                  className="w-10 h-10 flex items-center justify-center rounded-full text-foreground bg-transparent hover:opacity-90 transition-opacity"
                  title="Record Voice Message"
                >
                  <Mic className="w-5 h-5" />
                </button>
              </MetalFx>
            </div>
            <div className={(!message.trim() && pendingFiles.length === 0) ? "hidden" : "block mb-0.5"}>
              <MetalFx ref={sendButtonRef} preset="chromatic" variant="circle" innerShadow strength={0.90} reflectionTargets={[]}>
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={(!message.trim() && pendingFiles.length === 0) || uploading}
                  className="w-10 h-10 rounded-full bg-zinc-800 dark:bg-zinc-200 text-white dark:text-black flex items-center border-none justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
                >
                  <Send className="w-4 h-4 ml-[-2px]" />
                </button>
              </MetalFx>
            </div>
          </form>
          )}
          </>
          )}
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
