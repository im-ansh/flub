"use client";

import React from "react";
import { useAppStore } from "@/store/app-store";
import { triggerHaptic } from "@/lib/utils";
import { ServersSidebar } from "@/components/servers-sidebar";
import { ChannelSidebar } from "@/components/channel-sidebar";
import { X, MessageSquare, Compass, ListTodo, BookOpen, ChevronRight } from "lucide-react";

export function MobileDrawer() {
  const { 
    isMobileNavOpen, 
    setMobileNavOpen, 
    activeServerId,
    setActiveServer,
    setActiveView
  } = useAppStore();

  if (!isMobileNavOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden flex select-none animate-in fade-in duration-150">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm" 
        onClick={() => setMobileNavOpen(false)} 
      />

      {/* Drawer Content - slides from bottom on mobile for a sheet feel */}
      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col max-h-[85vh] bg-card rounded-t-3xl border-t border-border shadow-[0_-8px_40px_rgba(0,0,0,0.2)] overflow-hidden animate-in slide-in-from-bottom duration-300">
        
        {/* Handle */}
        <div className="flex items-center justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 shrink-0">
          <h2 className="text-sm font-bold text-foreground tracking-tight">
            {activeServerId ? "Channels" : "Navigation"}
          </h2>
          <button
            onClick={() => setMobileNavOpen(false)}
            className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 pb-8 overscroll-contain">
          {activeServerId ? (
            /* Server channels */
            <div className="rounded-2xl border border-border overflow-hidden bg-background">
              <ChannelSidebar />
            </div>
          ) : (
            /* Quick navigation cards */
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => { 
                  triggerHaptic("light");
                  setActiveServer(null);
                  setActiveView("dm");
                  setMobileNavOpen(false);
                }}
                className="flex flex-col items-start gap-2 p-4 rounded-2xl border border-border bg-background hover:bg-muted/50 text-left transition-all active:scale-[0.97]"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-foreground">Messages</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">Direct chats</div>
                </div>
              </button>

              <button
                onClick={() => { 
                  triggerHaptic("light");
                  setActiveServer(null);
                  setActiveView("discover");
                  setMobileNavOpen(false);
                }}
                className="flex flex-col items-start gap-2 p-4 rounded-2xl border border-border bg-background hover:bg-muted/50 text-left transition-all active:scale-[0.97]"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-foreground">Discover</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">Find communities</div>
                </div>
              </button>

              <button
                onClick={() => { 
                  triggerHaptic("light");
                  setActiveView("projects");
                  setMobileNavOpen(false);
                }}
                className="flex flex-col items-start gap-2 p-4 rounded-2xl border border-border bg-background hover:bg-muted/50 text-left transition-all active:scale-[0.97]"
              >
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
                  <ListTodo className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-foreground">Tasks</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">Kanban boards</div>
                </div>
              </button>

              <button
                onClick={() => { 
                  triggerHaptic("light");
                  setActiveView("courses");
                  setMobileNavOpen(false);
                }}
                className="flex flex-col items-start gap-2 p-4 rounded-2xl border border-border bg-background hover:bg-muted/50 text-left transition-all active:scale-[0.97]"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-foreground">Courses</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">Learn together</div>
                </div>
              </button>
            </div>
          )}

          {/* Servers List */}
          {!activeServerId && (
            <div className="mt-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 px-1">Your Servers</div>
              <div className="rounded-2xl border border-border overflow-hidden bg-background">
                <ServersSidebar />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
