"use client";

import React, { useState, useRef, useEffect } from "react";
import { MetalFx, useMetalBend } from "metal-fx";
import { 
  Plus, Smile, Send, Image as ImageIcon, Calculator, GitBranch, 
  Code, Bot, Sparkles, X, ChevronUp, LayoutGrid, Check, Reply, MessageSquare, Layers, FileText
} from "lucide-react";
import { EmojiPicker } from "@/components/emoji-picker";
import { LatexModal } from "@/components/chat/latex-modal";

interface MessageInputBubbleProps {
  placeholder: string;
  onSend: (content: string, files?: File[]) => void;
  replyingTo?: { id: string; userName: string; content?: string } | null;
  onCancelReply?: () => void;
  disabled?: boolean;
  onTriggerGitHub?: () => void;
  onTriggerLinear?: () => void;
  onTriggerNotion?: () => void;
  isDM?: boolean;
  onTyping?: (isTyping: boolean) => void;
}

export function MessageInputBubble({
  placeholder,
  onSend,
  replyingTo,
  onCancelReply,
  disabled = false,
  onTriggerGitHub,
  onTriggerLinear,
  onTriggerNotion,
  isDM = false,
  onTyping,
}: MessageInputBubbleProps) {
  const [message, setMessage] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  
  // Collapsible menus state
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isBotMenuOpen, setIsBotMenuOpen] = useState(false);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const sendButtonRef = useRef<any>(null);
  useMetalBend(sendButtonRef);
  const [isAppsMenuOpen, setIsAppsMenuOpen] = useState(false);
  const [isLatexModalOpen, setIsLatexModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsAddMenuOpen(false);
        setIsBotMenuOpen(false);
        setIsEmojiOpen(false);
        setIsAppsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPendingFiles((prev) => [...prev, ...files]);
    e.target.value = "";
    setIsAddMenuOpen(false);
  };

  const removePendingFile = (idx: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!message.trim() && pendingFiles.length === 0) || disabled) return;

    onSend(message.trim(), pendingFiles.length > 0 ? pendingFiles : undefined);
    setMessage("");
    setPendingFiles([]);
    setIsAddMenuOpen(false);
    setIsBotMenuOpen(false);
    setIsEmojiOpen(false);
    setIsAppsMenuOpen(false);
  };

  const handleEmojiSelect = (emoji: any) => {
    const emojiChar = emoji.native || emoji;
    setMessage((prev) => prev + emojiChar);
    setIsEmojiOpen(false);
    inputRef.current?.focus();
  };

  const handleInsertLatex = (latexCode: string) => {
    setMessage((prev) => prev ? `${prev} ${latexCode}` : latexCode);
    inputRef.current?.focus();
  };

  const handleSendLatexDirect = (latexCode: string) => {
    onSend(latexCode);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Reply Banner */}
      {replyingTo && (
        <div className="absolute -top-7 left-3 right-3 h-9 bg-card border border-border border-b-0 rounded-t-xl flex items-center justify-between px-3 shadow-xs z-0 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground truncate">
            <Reply className="w-3.5 h-3.5 text-primary" />
            <span className="truncate">
              Replying to <span className="font-semibold text-foreground">{replyingTo.userName}</span>
            </span>
          </div>
          {onCancelReply && (
            <button 
              type="button"
              onClick={onCancelReply} 
              className="p-1 text-muted-foreground hover:text-foreground rounded transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Pending Files Preview */}
      {pendingFiles.length > 0 && (
        <div className="flex gap-2 p-2 bg-card border border-border border-b-0 rounded-t-xl overflow-x-auto">
          {pendingFiles.map((file, idx) => (
            <div key={idx} className="relative group shrink-0 w-16 h-16 rounded-lg bg-muted border border-border overflow-hidden flex items-center justify-center">
              {file.type.startsWith("image/") ? (
                <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] text-muted-foreground font-mono p-1 break-all">{file.name.slice(0, 8)}</span>
              )}
              <button
                type="button"
                onClick={() => removePendingFile(idx)}
                className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Collapsible Add (+) Menu */}
      {isAddMenuOpen && (
        <div className="absolute bottom-14 left-2 z-50 w-56 rounded-2xl bg-card border border-border shadow-2xl p-1.5 animate-in slide-in-from-bottom-2 duration-150 select-none">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2.5 py-1">Attach & Actions</div>
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <ImageIcon className="w-3.5 h-3.5" />
            </div>
            <span>Upload Media & Files</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAddMenuOpen(false);
              setIsLatexModalOpen(true);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs">
              <Calculator className="w-3.5 h-3.5" />
            </div>
            <span>LaTeX Math Formula</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onTriggerGitHub) onTriggerGitHub();
              else setMessage(prev => prev ? `${prev} *g` : "*g");
              setIsAddMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold text-xs">
              <GitBranch className="w-3.5 h-3.5" />
            </div>
            <span>GitHub Action (*g)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage(prev => `${prev}\n\`\`\`ts\n// Code snippet\n\`\`\`\n`);
              setIsAddMenuOpen(false);
              inputRef.current?.focus();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-xs">
              <Code className="w-3.5 h-3.5" />
            </div>
            <span>Code Snippet Block</span>
          </button>
        </div>
      )}

      {/* Collapsible Bot Menu */}
      {isBotMenuOpen && (
        <div className="absolute bottom-14 right-24 z-50 w-64 rounded-2xl bg-card border border-border shadow-2xl p-2 animate-in slide-in-from-bottom-2 duration-150 select-none">
          <div className="flex items-center gap-2 px-2 py-1 mb-1 border-b border-border/60">
            <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
              <Bot className="w-3 h-3" />
            </div>
            <span className="text-xs font-bold text-foreground">Flub Assistant & Bots</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsBotMenuOpen(false);
              setIsLatexModalOpen(true);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <Calculator className="w-4 h-4 text-emerald-500" />
            <div>
              <div className="font-semibold">LaTeX Math Studio</div>
              <div className="text-[10px] text-muted-foreground">Compile & format math formulas</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage(prev => prev ? `*gFlub/main` : "*gFlub/main");
              setIsBotMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <GitBranch className="w-4 h-4 text-purple-500" />
            <div>
              <div className="font-semibold">GitHub Repo Sync</div>
              <div className="text-[10px] text-muted-foreground">Pull / push code in this channel</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage(prev => prev ? `*l` : "*l");
              setIsBotMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <Layers className="w-4 h-4 text-[#5E6AD2]" />
            <div>
              <div className="font-semibold">Linear Issue Tracker</div>
              <div className="text-[10px] text-muted-foreground">Manage tickets & 2-way sync (*l)</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage(prev => prev ? `*n` : "*n");
              setIsBotMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <FileText className="w-4 h-4 text-foreground" />
            <div>
              <div className="font-semibold">Notion Workspace Docs</div>
              <div className="text-[10px] text-muted-foreground">Search pages & sync databases (*n)</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage(prev => `@flub-ai ` + prev);
              setIsBotMenuOpen(false);
              inputRef.current?.focus();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <Sparkles className="w-4 h-4 text-sky-500" />
            <div>
              <div className="font-semibold">Ask AI Assistant</div>
              <div className="text-[10px] text-muted-foreground">Solve equations or code review</div>
            </div>
          </button>
        </div>
      )}

      {/* Collapsible Apps & Tools Menu (4-Shapes Button) */}
      {isAppsMenuOpen && (
        <div className="absolute bottom-14 right-2 z-50 w-64 rounded-2xl bg-card border border-border shadow-2xl p-2 animate-in slide-in-from-bottom-2 duration-150 select-none">
          <div className="flex items-center gap-2 px-2 py-1 mb-1 border-b border-border/60">
            <LayoutGrid className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-foreground">Flub App Launcher</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsAppsMenuOpen(false);
              setIsLatexModalOpen(true);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold">LaTeX Equation Studio</div>
              <div className="text-[10px] text-muted-foreground">Math formatting & live preview</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onTriggerGitHub) onTriggerGitHub();
              else setMessage(prev => prev ? `${prev} *g` : "*g");
              setIsAppsMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold">
              <GitBranch className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold">GitHub Repos & Branches</div>
              <div className="text-[10px] text-muted-foreground">Quick *g command launcher</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onTriggerLinear) onTriggerLinear();
              else setMessage(prev => prev ? `${prev} *l` : "*l");
              setIsAppsMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold">Linear Integration & Sync</div>
              <div className="text-[10px] text-muted-foreground">Quick *l tickets, push/pull error logs</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onTriggerNotion) onTriggerNotion();
              else setMessage(prev => prev ? `${prev} *n` : "*n");
              setIsAppsMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-foreground/10 text-foreground flex items-center justify-center font-bold">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold">Notion Workspace & Docs</div>
              <div className="text-[10px] text-muted-foreground">Search pages, databases & Kanban sync (*n)</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage(prev => prev + " 📊 [Poll: What do you think? | Option A | Option B]");
              setIsAppsMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center font-bold">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold">Quick Poll</div>
              <div className="text-[10px] text-muted-foreground">Create channel poll in seconds</div>
            </div>
          </button>
        </div>
      )}

      {/* Collapsible Emoji Picker */}
      {isEmojiOpen && (
        <div className="absolute bottom-14 right-8 z-50 animate-in slide-in-from-bottom-2 duration-150">
          <EmojiPicker onSelect={handleEmojiSelect} />
        </div>
      )}

      {/* Main Unified Input Bubble (Matching Reference Image) */}
      <form
        onSubmit={handleFormSubmit}
        className={`relative z-10 flex items-center gap-2 bg-card dark:bg-[#1e1f22]/90 border border-border px-3 py-2 shadow-xs focus-within:shadow-md focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/25 transition-all ${
          replyingTo ? 'rounded-b-2xl rounded-t-none' : 'rounded-2xl'
        }`}
      >
        <input 
          ref={fileInputRef} 
          type="file" 
          multiple 
          className="hidden" 
          onChange={handleFileSelect} 
        />

        {/* 1. Far Left: The '+' Action Button */}
        <button
          type="button"
          onClick={() => {
            setIsAddMenuOpen(!isAddMenuOpen);
            setIsBotMenuOpen(false);
            setIsEmojiOpen(false);
            setIsAppsMenuOpen(false);
          }}
          className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shrink-0 ${
            isAddMenuOpen 
              ? "bg-foreground text-background" 
              : "bg-muted-foreground/15 text-muted-foreground hover:bg-muted-foreground/25 hover:text-foreground"
          }`}
          title="Add media, LaTeX, or GitHub command"
        >
          <Plus className={`w-4 h-4 transition-transform ${isAddMenuOpen ? "rotate-45" : ""}`} />
        </button>

        {/* 2. Center: Input Field */}
        <input
          ref={inputRef}
          type="text"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (onTyping) {
              if (e.target.value.trim() !== "") {
                onTyping(true);
                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = setTimeout(() => {
                  onTyping(false);
                }, 2000);
              } else {
                onTyping(false);
                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
              }
            }
          }}
          placeholder={disabled ? "Connecting..." : placeholder}
          disabled={disabled}
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[32px] px-1"
          autoFocus
        />

        {/* 3. Far Right Action Icons */}
        <div className="flex items-center gap-1.5 shrink-0 select-none">
          {/* Green Robot Bot / AI Button (from Reference Image) */}
          <button
            type="button"
            onClick={() => {
              setIsBotMenuOpen(!isBotMenuOpen);
              setIsAddMenuOpen(false);
              setIsEmojiOpen(false);
              setIsAppsMenuOpen(false);
            }}
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shadow-xs ${
              isBotMenuOpen
                ? "bg-emerald-500 text-white ring-2 ring-emerald-500/30"
                : "bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500 hover:text-white"
            }`}
            title="Flub AI & LaTeX Assistant"
          >
            <Bot className="w-3.5 h-3.5" />
          </button>

          {/* Emoji Button */}
          <button
            type="button"
            onClick={() => {
              setIsEmojiOpen(!isEmojiOpen);
              setIsAddMenuOpen(false);
              setIsBotMenuOpen(false);
              setIsAppsMenuOpen(false);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              isEmojiOpen
                ? "text-foreground bg-muted"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
            }`}
            title="Emoji Picker"
          >
            <Smile className="w-4 h-4" />
          </button>

          {/* 4-Shapes Discord-Style App Launcher Button (from Reference Image) */}
          <button
            type="button"
            onClick={() => {
              setIsAppsMenuOpen(!isAppsMenuOpen);
              setIsAddMenuOpen(false);
              setIsBotMenuOpen(false);
              setIsEmojiOpen(false);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              isAppsMenuOpen
                ? "text-foreground bg-muted"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
            }`}
            title="App Launcher & LaTeX Studio"
          >
            <div className="w-3.5 h-3.5 grid grid-cols-2 gap-0.5">
              <div className="w-1.5 h-1.5 rounded-[1px] bg-current" />
              <div className="w-1.5 h-1.5 rounded-full bg-current" />
              <div className="w-1.5 h-1.5 rounded-full bg-current" />
              <div className="w-1.5 h-1.5 rounded-[1px] rotate-45 bg-current" />
            </div>
          </button>

          {/* Send Button */}
          <div className="shrink-0">
            <MetalFx ref={sendButtonRef} preset="chromatic" variant="circle" innerShadow strength={0.90} reflectionTargets={[]}>
              <button
                type="submit"
                disabled={(!message.trim() && pendingFiles.length === 0) || disabled}
                className="w-8 h-8 rounded-full bg-zinc-800 dark:bg-zinc-200 text-white dark:text-black flex items-center border-none justify-center hover:opacity-90 disabled:opacity-20 disabled:cursor-not-allowed transition-all shadow-xs border border-border"
                title="Send Message"
              >
                <Send className="w-3.5 h-3.5 ml-[-1px]" />
              </button>
            </MetalFx>
          </div>
        </div>
      </form>

      {/* LaTeX Equation Studio Modal */}
      <LatexModal
        isOpen={isLatexModalOpen}
        onClose={() => setIsLatexModalOpen(false)}
        onInsert={handleInsertLatex}
        onSend={handleSendLatexDirect}
      />
    </div>
  );
}
