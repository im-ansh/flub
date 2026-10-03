"use client";

import { useAppStore } from "@/store/app-store";
import { useEffect, useState } from "react";
import { X, Keyboard, MessageSquare, Compass, Sliders, Sparkles, Search } from "lucide-react";

interface ShortcutItem {
  keys: string[];
  description: string;
  badge?: string;
}

interface ShortcutSection {
  title: string;
  icon: any;
  shortcuts: ShortcutItem[];
}

export function ShortcutsModal() {
  const { isShortcutsModalOpen, setShortcutsModalOpen } = useAppStore();
  const [searchFilter, setSearchFilter] = useState("");

  const isMac = typeof window !== "undefined" && navigator.platform.toUpperCase().indexOf("MAC") >= 0;
  const modKey = isMac ? "⌘" : "Ctrl";

  const sections: ShortcutSection[] = [
    {
      title: "Chat & Messaging",
      icon: MessageSquare,
      shortcuts: [
        {
          keys: ["Tab"],
          description: "Select messaging bubble & start typing instantly",
          badge: "Featured",
        },
        {
          keys: ["/"],
          description: "Focus message input when idle",
        },
        {
          keys: ["Enter"],
          description: "Send message",
        },
        {
          keys: ["Shift", "Enter"],
          description: "Add new line without sending",
        },
        {
          keys: ["Esc"],
          description: "Unfocus input / Cancel reply or message edit",
        },
      ],
    },
    {
      title: "Navigation & Quick Switching",
      icon: Compass,
      shortcuts: [
        {
          keys: [modKey, "K"],
          description: "Focus global search bar",
        },
        {
          keys: [modKey, "B"],
          description: "Open saved bookmarks",
        },
        {
          keys: [modKey, "Shift", "D"],
          description: "Switch to Discussion Rooms",
        },
        {
          keys: [modKey, "Shift", "P"],
          description: "Switch to Projects & Kanban Tracker",
        },
        {
          keys: [modKey, "Shift", "C"],
          description: "Switch to Courses & Playables",
        },
        {
          keys: [modKey, "Shift", "V"],
          description: "Switch to Voice Rooms",
        },
        {
          keys: [modKey, "Shift", "H"],
          description: "Return to Channel Chat",
        },
      ],
    },
    {
      title: "App & Modals",
      icon: Sliders,
      shortcuts: [
        {
          keys: ["?"],
          description: "Open this keyboard shortcuts cheat sheet",
        },
        {
          keys: [modKey, ","],
          description: "Open User Settings",
        },
        {
          keys: ["Esc"],
          description: "Close active modal, thread sidebar, or menu",
        },
      ],
    },
  ];

  const filteredSections = sections.map((sec) => ({
    ...sec,
    shortcuts: sec.shortcuts.filter(
      (s) =>
        s.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
        s.keys.some((k) => k.toLowerCase().includes(searchFilter.toLowerCase()))
    ),
  })).filter((sec) => sec.shortcuts.length > 0);

  if (!isShortcutsModalOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={() => setShortcutsModalOpen(false)}
    >
      <div 
        className="w-full max-w-2xl bg-card border border-border text-card-foreground rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between bg-muted/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-emerald-500 shadow-xs">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-foreground tracking-tight">Keyboard Shortcuts</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  Custom Keys
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">Quickly navigate Flub and control messaging hands-free.</p>
            </div>
          </div>
          <button
            onClick={() => setShortcutsModalOpen(false)}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search input */}
        <div className="px-5 py-3 border-b border-border bg-card flex items-center gap-2.5">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search shortcuts (e.g. Tab, chat, bookmarks)..."
            className="w-full bg-transparent text-xs text-foreground/90 placeholder:text-muted-foreground focus:outline-none"
            autoFocus
          />
          {searchFilter && (
            <button onClick={() => setSearchFilter("")} className="text-xs text-muted-foreground hover:text-foreground/80">
              Clear
            </button>
          )}
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 divide-y divide-zinc-800/40">
          {filteredSections.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              No shortcuts found matching &ldquo;{searchFilter}&rdquo;
            </div>
          ) : (
            filteredSections.map((section, idx) => {
              const Icon = section.icon;
              return (
                <div key={section.title} className={idx > 0 ? "pt-5 space-y-3" : "space-y-3"}>
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{section.title}</span>
                  </div>

                  <div className="grid gap-2">
                    {section.shortcuts.map((sc, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 hover:bg-muted border border-border/50 transition-colors"
                      >
                        <div className="flex items-center gap-2 text-xs text-foreground/80 font-medium">
                          <span>{sc.description}</span>
                          {sc.badge && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              {sc.badge}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {sc.keys.map((k, kIdx) => (
                            <kbd
                              key={kIdx}
                              className={`min-w-[24px] text-center px-2 py-1 rounded-md text-[11px] font-mono font-medium shadow-xs select-none ${
                                k === "Tab"
                                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 font-semibold"
                                  : "bg-muted/90 text-foreground/90 border border-border/50/70"
                              }`}
                            >
                              {k}
                            </kbd>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer tip */}
        <div className="p-4 bg-muted/30 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border/50 font-mono text-[11px] text-emerald-400">Tab</kbd> anytime outside typing to jump straight to chat input.</span>
          </div>
          <button
            onClick={() => setShortcutsModalOpen(false)}
            className="px-3 py-1.5 rounded-lg bg-muted hover:bg-accent text-foreground/90 font-medium text-xs transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
