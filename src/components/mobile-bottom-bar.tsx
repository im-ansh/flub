"use client";

import React from "react";
import { useAppStore } from "@/store/app-store";
import { Hash, MessageSquare, ListTodo, Compass, Plus, X } from "lucide-react";
import { triggerHaptic } from "@/lib/utils";

export function MobileBottomBar() {
  const { 
    activeView, 
    activeServerId, 
    setActiveView, 
    setActiveServer,
    setMobileNavOpen,
    isMobileNavOpen
  } = useAppStore();

  const isDMs = !activeServerId && activeView === "dm";
  const isDiscover = !activeServerId && activeView === "discover";
  const isKanban = activeView === "projects";
  const isChat = activeServerId && activeView === "chat";

  const navItems = [
    {
      id: "chat",
      icon: Hash,
      label: "Chat",
      active: !!isChat,
      action: () => {
        if (activeServerId) {
          setActiveView("chat");
        } else {
          setMobileNavOpen(!isMobileNavOpen);
        }
      }
    },
    {
      id: "dm",
      icon: MessageSquare,
      label: "DMs",
      active: isDMs,
      action: () => {
        setActiveServer(null);
        setActiveView("dm");
      }
    },
    {
      id: "discover",
      icon: Compass,
      label: "Explore",
      active: isDiscover,
      action: () => {
        setActiveServer(null);
        setActiveView("discover");
      }
    },
    {
      id: "projects",
      icon: ListTodo,
      label: "Tasks",
      active: isKanban,
      action: () => setActiveView("projects")
    },
  ];

  return (
    <>
      {/* Pill-shaped floating bottom bar */}
      <nav className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-50 select-none">
        <div className="flex items-center gap-1 bg-card/95 backdrop-blur-xl border border-border/60 rounded-full px-2 py-1.5 shadow-[0_8px_40px_rgba(0,0,0,0.15),0_2px_8px_rgba(0,0,0,0.1)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  triggerHaptic("light");
                  item.action();
                }}
                className={`relative flex items-center gap-1.5 px-3.5 py-2.5 rounded-full transition-all duration-300 ${
                  item.active
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground active:scale-95"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                {item.active && (
                  <span className="text-[11px] font-semibold leading-none">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}

          {/* Divider */}
          <div className="w-px h-6 bg-border/60 mx-0.5" />

          {/* Servers / Menu toggle */}
          <button
            onClick={() => {
              triggerHaptic("medium");
              setMobileNavOpen(!isMobileNavOpen);
            }}
            className={`flex items-center justify-center w-9 h-9 rounded-full transition-all duration-300 active:scale-90 ${
              isMobileNavOpen 
                ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/30"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {isMobileNavOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </nav>
    </>
  );
}
