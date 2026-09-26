"use client";

import React from "react";
import { useAppStore } from "@/store/app-store";
import { Hash, MessageSquare, ListTodo, BookOpen, Compass, Menu } from "lucide-react";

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
  const isCourses = activeView === "courses";
  const isChat = activeServerId && activeView === "chat";

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-card/90 backdrop-blur-lg border-t border-border flex items-center justify-around px-2 select-none safe-bottom">
      {/* Channels / Menu Button */}
      <button
        onClick={() => setMobileNavOpen(!isMobileNavOpen)}
        className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-colors ${
          isMobileNavOpen ? "text-emerald-400" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <div className="w-5 h-5 flex items-center justify-center">
          <Menu className="w-4 h-4" />
        </div>
        <span className="text-[10px] font-medium leading-none">Servers</span>
      </button>

      {/* DMs Button */}
      <button
        onClick={() => {
          setActiveServer(null);
          setActiveView("dm");
        }}
        className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-colors ${
          isDMs ? "text-emerald-400 font-semibold" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <div className="w-5 h-5 flex items-center justify-center">
          <MessageSquare className="w-4 h-4" />
        </div>
        <span className="text-[10px] font-medium leading-none">DMs</span>
      </button>

      {/* Chat / Channels Button (if on server) */}
      {activeServerId && (
        <button
          onClick={() => setActiveView("chat")}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-colors ${
            isChat ? "text-emerald-400 font-semibold" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <div className="w-5 h-5 flex items-center justify-center">
            <Hash className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-medium leading-none">Chat</span>
        </button>
      )}

      {/* Kanban / Projects Button */}
      <button
        onClick={() => setActiveView("projects")}
        className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-colors ${
          isKanban ? "text-emerald-400 font-semibold" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <div className="w-5 h-5 flex items-center justify-center">
          <ListTodo className="w-4 h-4" />
        </div>
        <span className="text-[10px] font-medium leading-none">Kanban</span>
      </button>

      {/* Courses Button */}
      <button
        onClick={() => setActiveView("courses")}
        className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-colors ${
          isCourses ? "text-emerald-400 font-semibold" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <div className="w-5 h-5 flex items-center justify-center">
          <BookOpen className="w-4 h-4" />
        </div>
        <span className="text-[10px] font-medium leading-none">Courses</span>
      </button>

      {/* Discover Button */}
      <button
        onClick={() => {
          setActiveServer(null);
          setActiveView("discover");
        }}
        className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-colors ${
          isDiscover ? "text-emerald-400 font-semibold" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <div className="w-5 h-5 flex items-center justify-center">
          <Compass className="w-4 h-4" />
        </div>
        <span className="text-[10px] font-medium leading-none">Discover</span>
      </button>
    </nav>
  );
}
