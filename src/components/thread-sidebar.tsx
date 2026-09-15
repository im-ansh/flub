"use client";

import { useAppStore } from "@/store/app-store";
import { X, Send, Smile, Paperclip, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";

export function ThreadSidebar() {
  const { messages, activeThreadId, setActiveThreadId, currentUser, sendMessage } = useAppStore();
  const [replyContent, setReplyContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  if (!activeThreadId) return null;

  const allMessages = Object.values(messages).flat();
  const rootMessage = allMessages.find(m => m.id === activeThreadId);
  const replies = allMessages.filter(m => m.reply_to_id === activeThreadId).sort((a: any, b: any) => new Date(a.timestamp || a.created_at).getTime() - new Date(b.timestamp || b.created_at).getTime());

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [replies.length, activeThreadId]);

  if (!rootMessage) {
    return (
      <div className="w-[350px] border-l border-border bg-background flex flex-col">
        <div className="p-4 border-b border-border flex justify-between items-center">
          <h3 className="font-semibold">Thread</h3>
          <button onClick={() => setActiveThreadId(null)} className="p-1 hover:bg-muted rounded"><X className="w-4 h-4"/></button>
        </div>
        <div className="p-4 text-center text-muted-foreground text-sm">Message not found.</div>
      </div>
    );
  }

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

  const MessageItem = ({ msg }: { msg: any }) => (
    <div className="flex gap-3 group">
      <img src={msg.userAvatar || msg.user?.avatar || "https://github.com/shadcn.png"} alt="Avatar" className="w-8 h-8 rounded-full bg-muted object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="font-semibold text-sm">{msg.userName || msg.user?.name || "Unknown"}</span>
          <span className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(msg.timestamp || msg.created_at), { addSuffix: true })}</span>
        </div>
        <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap break-words">
          {msg.content}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-[350px] lg:w-[400px] border-l border-border bg-background flex flex-col flex-shrink-0 z-10 shadow-xl lg:shadow-none absolute right-0 inset-y-0 lg:relative animate-in slide-in-from-right-8 duration-200">
      
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-background">
        <h3 className="font-semibold text-sm">Thread</h3>
        <button onClick={() => setActiveThreadId(null)} className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Root Message */}
        <MessageItem msg={rootMessage} />
        
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-border" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase">{replies.length} Replies</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Replies */}
        <div className="space-y-6">
          {replies.map(r => <MessageItem key={r.id} msg={r} />)}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="p-4 bg-background border-t border-border">
        <form onSubmit={handleSend} className="relative">
          <button type="button" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1">
            <Paperclip className="w-4 h-4" />
          </button>
          
          <input 
            type="text" 
            value={replyContent}
            onChange={e => setReplyContent(e.target.value)}
            placeholder="Reply in thread..."
            className="w-full bg-muted/50 border border-border rounded-lg pl-10 pr-20 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
            autoFocus
          />

          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button type="button" className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-md">
              <Smile className="w-4 h-4" />
            </button>
            <button 
              type="submit" 
              disabled={!replyContent.trim() || isSending}
              className="p-1.5 bg-foreground text-background rounded-md hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </form>
      </div>
      
    </div>
  );
}
