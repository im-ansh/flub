"use client";

import React from "react";
import { useAppStore } from "@/store/app-store";
import { triggerHaptic } from "@/lib/utils";
import { ServersSidebar } from "@/components/servers-sidebar";
import { ChannelSidebar } from "@/components/channel-sidebar";
import { X, MessageSquare, Compass, ListTodo, BookOpen, Layers } from "lucide-react";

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
    <div className="fixed inset-0 z-50 md:hidden flex select-none animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity" 
        onClick={() => setMobileNavOpen(false)} 
      />

      {/* Drawer Content */}
      <div className="relative z-10 flex h-full max-w-[85vw] sm:max-w-sm bg-background border-r border-border shadow-2xl overflow-hidden animate-in slide-in-from-left duration-250">
        {/* Left Server Column */}
        <div className="h-full shrink-0 border-r border-border">
          <ServersSidebar />
        </div>

        {/* Right Channel / Views Column */}
        <div className="flex-1 flex flex-col min-w-0 bg-card overflow-hidden">
          {/* Drawer Mobile Header */}
          <div className="h-14 border-b border-border flex items-center justify-between px-4 shrink-0 bg-muted/30">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {activeServerId ? "Server Navigation" : "Workspace Hub"}
            </span>
            <button
              onClick={() => setMobileNavOpen(false)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* If server is active, show ChannelSidebar, else show quick navigation views */}
          <div className="flex-1 overflow-y-auto">
            {activeServerId ? (
              <ChannelSidebar />
            ) : (
              <div className="p-4 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Direct Hubs</div>
                <button
                  onClick={() => { triggerHaptic("light");
                    setActiveServer(null);
                    setActiveView("dm");
                    setMobileNavOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-muted text-left transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-foreground">Direct Messages</div>
                    <div className="text-[10px] text-muted-foreground">Private chats and friends</div>
                  </div>
                </button>

                <button
                  onClick={() => { triggerHaptic("light");
                    setActiveServer(null);
                    setActiveView("discover");
                    setMobileNavOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-muted text-left transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-foreground">Discover Servers</div>
                    <div className="text-[10px] text-muted-foreground">Explore communities</div>
                  </div>
                </button>

                <button
                  onClick={() => { triggerHaptic("light");
                    setActiveServer(null);
                    setActiveView("projects");
                    setMobileNavOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-muted text-left transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                    <ListTodo className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-foreground">Personal Kanban</div>
                    <div className="text-[10px] text-muted-foreground">Track personal tasks & GitHub</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
