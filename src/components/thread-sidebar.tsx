"use client";

import { useAppStore } from "@/store/app-store";
import { X, Send, Smile, Paperclip, Loader2, GitBranch, CornerDownRight, MessageSquare, Check, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { MetalFx, useMetalBend } from "metal-fx";
import { formatDistanceToNow } from "date-fns";
import { RichText } from "./rich-text";

export function ThreadSidebar() {
  const { messages, activeThreadId, setActiveThreadId, currentUser, sendMessage, deleteMessage, servers, activeServerId } = useAppStore();
  const [replyContent, setReplyContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const sendButtonRef = useRef<any>(null);
  useMetalBend(sendButtonRef);
  const bottomRef = useRef<HTMLDivElement>(null);

  if (!activeThreadId) return null;

  const allMessages = Object.values(messages).flat();
  const rootMessage = allMessages.find(m => m.id === activeThreadId);
  const replies = allMessages
    .filter(m => m.reply_to_id === activeThreadId)
    .sort((a: any, b: any) => new Date(a.timestamp || a.created_at).getTime() - new Date(b.timestamp || b.created_at).getTime());

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [replies.length, activeThreadId]);

  if (!rootMessage) {
    return (
      <div className="w-full md:w-[360px] lg:w-[420px] border-l border-border bg-card flex flex-col flex-shrink-0 z-50 shadow-2xl md:shadow-none fixed inset-0 md:static">
        <div className="p-4 border-b border-border flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-emerald-400" />
            <h3 className="font-semibold text-sm">Thread</h3>
          </div>
          <button onClick={() => setActiveThreadId(null)} className="p-1 hover:bg-muted rounded"><X className="w-4 h-4"/></button>
        </div>
        <div className="p-8 text-center text-muted-foreground text-sm flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Loading thread...</span>
        </div>
      </div>
    );
  }

  const activeServer = servers.find(s => s.id === activeServerId);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || isSending) return;
    
    setIsSending(true);
    try {
      await sendMessage(
        rootMessage.channelId || (rootMessage as any).channel_id,
        replyContent.trim(),
        undefined,
        activeThreadId
      );
      setReplyContent("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-full md:w-[360px] lg:w-[430px] border-l border-border bg-card/95 backdrop-blur flex flex-col flex-shrink-0 z-50 shadow-2xl md:shadow-none fixed inset-0 md:static animate-in slide-in-from-right-8 duration-200">
      
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-background/80 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <GitBranch className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm text-foreground truncate">Thread Branch</h3>
            <p className="text-[10px] text-muted-foreground truncate flex items-center gap-1.5">
              <span>{replies.length} {replies.length === 1 ? "reply" : "replies"}</span>
              <span>•</span>
              <span>from @{rootMessage.userName}</span>
            </p>
          </div>
        </div>
        <button 
          onClick={() => setActiveThreadId(null)} 
          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
          title="Close thread"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tree Branches Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative scrollbar-thin">
        
        {/* ROOT MESSAGE (The Trunk) */}
        <div className="relative group">
          {/* Root Message Box */}
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/80 shadow-sm relative z-10 transition-all hover:border-emerald-500/40">
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <GitBranch className="w-2.5 h-2.5" />
                Root Message
              </span>
              <span className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(rootMessage.timestamp || (rootMessage as any).created_at), { addSuffix: true })}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <div className="relative shrink-0">
                <img 
                  src={rootMessage.userAvatar || "https://github.com/shadcn.png"} 
                  alt={rootMessage.userName} 
                  className="w-9 h-9 rounded-full bg-muted object-cover ring-2 ring-emerald-500/30" 
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-xs text-foreground mb-1">
                  {rootMessage.userName}
                </div>
                <div className="text-xs text-foreground/90 leading-relaxed whitespace-pre-wrap break-words">
                  <RichText content={rootMessage.content} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TREE CONNECTOR LINE & REPLIES */}
        <div className="relative pl-6 pt-1">
          {/* Continuous vertical trunk spine line */}
          <div className="absolute left-[13px] top-0 bottom-4 w-[2px] bg-gradient-to-b from-emerald-500/50 via-zinc-700/60 to-zinc-700/20 pointer-events-none" />

          {replies.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground pl-2">
              <CornerDownRight className="w-6 h-6 mx-auto mb-2 text-muted-foreground/60" />
              <p>No replies in this branch yet.</p>
              <p className="text-[10px] text-muted-foreground mt-1">Be the first to reply below!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {replies.map((r, i) => (
                <div key={r.id} className="relative group/reply">
                  {/* Curved branch line connecting to the spine */}
                  <div className="absolute -left-[11px] top-3.5 w-4 h-4 border-b-2 border-l-2 border-zinc-600/70 rounded-bl-[8px] pointer-events-none group-hover/reply:border-emerald-400 transition-colors" />
                  
                  {/* Branch node dot */}
                  <div className="absolute -left-[14px] top-[18px] w-2 h-2 rounded-full bg-zinc-600 group-hover/reply:bg-emerald-400 transition-colors ring-2 ring-card pointer-events-none" />

                  {/* Reply Card */}
                  <div className="p-3 rounded-xl bg-card border border-border/70 hover:border-border/50 hover:bg-muted/30 transition-all shadow-sm">
                    <div className="flex items-start gap-2.5">
                      <img 
                        src={r.userAvatar || "https://github.com/shadcn.png"} 
                        alt={r.userName} 
                        className="w-7 h-7 rounded-full bg-muted object-cover shrink-0 mt-0.5" 
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-1 mb-1">
                          <span className="font-semibold text-xs text-foreground truncate">{r.userName}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[9px] text-muted-foreground">
                              {formatDistanceToNow(new Date(r.timestamp || (r as any).created_at), { addSuffix: true })}
                            </span>
                            {r.userId === currentUser.id && (
                              <button 
                                onClick={() => deleteMessage(r.channelId || (rootMessage as any).channelId || (rootMessage as any).channel_id, r.id)}
                                className="opacity-0 group-hover/reply:opacity-100 p-0.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded transition-all"
                                title="Delete reply"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-foreground/90 leading-relaxed whitespace-pre-wrap break-words">
                          <RichText content={r.content} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Form */}
      <div className="p-3.5 bg-background/90 border-t border-border shrink-0">
        <form onSubmit={handleSend} className="relative flex items-center">
          <input 
            id="thread-message-input"
            type="text" 
            value={replyContent}
            onChange={e => setReplyContent(e.target.value)}
            placeholder={`Reply to branch...`}
            className="w-full bg-muted/60 border border-border rounded-xl pl-3.5 pr-28 py-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition-all placeholder:text-muted-foreground"
            autoFocus
          />

          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            <kbd 
              className="hidden sm:inline-flex text-[10px] font-mono text-muted-foreground bg-card border border-border px-1.5 py-0.5 rounded shadow-xs select-none cursor-default"
              title="Press Tab anywhere to select this message bubble"
            >
              Tab
            </kbd>
            <div className="shrink-0 w-8 h-8">
              <MetalFx ref={sendButtonRef} preset="chromatic" variant="circle" innerShadow strength={0.90} reflectionTargets={[]}>
                <button 
                  type="submit" 
                  disabled={!replyContent.trim() || isSending}
                  className="w-full h-full bg-zinc-800 dark:bg-zinc-200 text-white dark:text-black rounded-full border-none disabled:opacity-40 transition-all flex items-center justify-center shadow-sm border border-border"
                >
                  {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5 ml-[-1px]" />}
                </button>
              </MetalFx>
            </div>
          </div>
        </form>
      </div>
      
    </div>
  );
}
