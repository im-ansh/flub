"use client";

import { useAppStore } from "@/store/app-store";
import { Plus, Search, User, Settings, LogOut, Bookmark, Keyboard } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export function TopNav() {
  const { servers, activeServerId, setActiveServer, currentUser, setCreateServerModalOpen, setUserSettingsOpen, setActiveView, setShortcutsModalOpen } = useAppStore();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="h-14 border-b border-border bg-card flex items-center px-5 shrink-0 z-30 select-none">
      {/* Brand */}
      <div
        className="flex items-center gap-2.5 mr-8 cursor-pointer group"
        onClick={() => setActiveServer(null)}
      >
        <div className="w-8 h-8 rounded-lg bg-foreground text-background flex items-center justify-center font-bold text-sm tracking-tight">
          F
        </div>
        <span className="text-foreground font-bold text-base tracking-tight group-hover:opacity-70 transition-opacity">
          flub
        </span>
      </div>

      {/* Flub Tabs */}
      <div className="flex-1"></div>

      {/* Utilities */}
      <div className="flex items-center gap-2 ml-4 shrink-0">
        <Tooltip>
          <TooltipTrigger
            onClick={() => setActiveView("bookmarks")}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
              <Bookmark className="w-4 h-4" />
          </TooltipTrigger>
          <TooltipContent>Bookmarks (⌘B)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            onClick={() => setShortcutsModalOpen(true)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
              <Keyboard className="w-4 h-4" />
          </TooltipTrigger>
          <TooltipContent>Shortcuts (?)</TooltipContent>
        </Tooltip>

        {/* Search */}
        <div className="hidden md:flex items-center h-8 bg-accent border border-border rounded-md px-2.5 w-52 focus-within:border-foreground focus-within:ring-1 focus-within:ring-ring transition-all">
          <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <input
            id="global-search-input"
            type="text"
            placeholder="Search..."
            className="text-xs text-foreground bg-transparent flex-1 ml-2 focus:outline-none placeholder:text-muted-foreground"
          />
          <kbd className="text-[10px] font-mono text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded border border-border/80 select-none">⌘K</kbd>
        </div>

        {/* User */}
        <Tooltip>
          <TooltipTrigger
            onClick={() => setUserSettingsOpen(true)}
            className="flex items-center gap-2 py-1 px-2 rounded-md hover:bg-accent transition-colors"
          >
              <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center font-medium text-xs overflow-hidden">
                {currentUser?.avatar ? <img src={currentUser.avatar} alt="Avatar" loading="lazy" decoding="async" className="w-full h-full object-cover" /> : currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-medium text-foreground leading-tight truncate max-w-[80px]">
                  {currentUser?.name || "User"}
                </div>
                <div className="text-[10px] text-emerald-600 leading-tight flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Online
                </div>
              </div>
          </TooltipTrigger>
          <TooltipContent>Settings</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            onClick={handleLogout}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
              <LogOut className="w-3.5 h-3.5" />
          </TooltipTrigger>
          <TooltipContent>Log out</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
