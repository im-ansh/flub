"use client";

import { useAppStore } from "@/store/app-store";
import { Plus, Search, User, Settings, LogOut, Bookmark, Keyboard, Menu, Download, Sun, Moon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { triggerHaptic } from "@/lib/utils";
import { usePWA } from "@/providers/pwa-provider";

export function TopNav() {
  const { 
    servers, 
    activeServerId, 
    activeChannelId,
    activeView,
    setActiveServer, 
    currentUser, 
    setCreateServerModalOpen, 
    setUserSettingsOpen, 
    setActiveView: setActiveViewFn, 
    setShortcutsModalOpen,
    isMobileNavOpen,
    setMobileNavOpen,
    theme,
    setTheme
  } = useAppStore();
  
  const activeServer = servers.find((s) => s.id === activeServerId);
  const activeChannel = activeServer?.channels?.find((c) => c.id === activeChannelId);

  let mobileTitle = "flub";
  if (activeView === "dm") mobileTitle = "Direct Messages";
  else if (activeView === "discover") mobileTitle = "Discover";
  else if (activeChannel) mobileTitle = `# ${activeChannel.name}`;
  else if (activeServer) mobileTitle = activeServer.name;

  const { isInstallable, installApp } = usePWA();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    useAppStore.setState({
      currentUser: { id: "pending", name: "User", avatar: "", status: "online", role: "Member" },
      joinedServerIds: [],
      servers: [],
      activeServerId: null,
      activeChannelId: null,
      activeView: "discover",
      dms: [],
      activeDmId: null,
      bookmarkedMessages: [],
    });
    router.push("/login");
  };

  return (
    <header className="h-14 md:h-16 border-b border-border/40 bg-background/95 backdrop-blur-sm flex items-center px-4 md:px-6 shrink-0 z-30 select-none">
      {/* Brand */}
      <div
        className="flex items-center gap-2 mr-4 md:mr-8 cursor-pointer group"
        onClick={() => { triggerHaptic("light"); setActiveServer(null); }}
      >
        <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-foreground text-background flex items-center justify-center font-black text-xs md:text-sm tracking-tight shadow-xs">
          F
        </div>
        <span className="text-foreground font-black text-sm md:text-base tracking-tight group-hover:opacity-70 transition-opacity truncate max-w-[180px]">
          {mobileTitle !== "flub" ? mobileTitle : "flub"}
        </span>
      </div>
      
      {/* Spacer for mobile */}
      <div className="flex md:hidden flex-1" />

      {/* Flub Tabs / Spacer */}
      <div className="hidden md:flex flex-1"></div>

      {/* Utilities */}
      <div className="flex items-center gap-1.5 sm:gap-2 ml-2 sm:ml-4 shrink-0">
        {/* PWA Download / Install App Button */}
        {isInstallable && (
          <button
            onClick={installApp}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/25 rounded-md transition-all shadow-sm active:scale-95"
            title="Download & Install Flub App"
          >
            <Download className="w-3.5 h-3.5 animate-bounce" />
            <span className="hidden sm:inline">Install App</span>
          </button>
        )}

        <Tooltip>
          <TooltipTrigger
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="hidden sm:flex p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </TooltipTrigger>
          <TooltipContent>{theme === "light" ? "Dark Mode" : "Light Mode"}</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            onClick={() => setActiveViewFn("bookmarks")}
            className="hidden sm:flex p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
              <Bookmark className="w-4 h-4" />
          </TooltipTrigger>
          <TooltipContent>Bookmarks (⌘B)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            onClick={() => setShortcutsModalOpen(true)}
            className="hidden sm:flex p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
              <Keyboard className="w-4 h-4" />
          </TooltipTrigger>
          <TooltipContent>Shortcuts (?)</TooltipContent>
        </Tooltip>

        {/* Search */}
        <div className="hidden md:flex items-center h-8 bg-muted/50 hover:bg-muted/75 focus-within:bg-background border border-border/60 focus-within:border-foreground/30 focus-within:ring-2 focus-within:ring-foreground/5 rounded-lg px-2.5 w-52 focus-within:w-60 transition-all duration-200 shadow-2xs">
          <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <input
            id="global-search-input"
            type="text"
            placeholder="Search..."
            className="text-xs text-foreground bg-transparent flex-1 ml-2 focus:outline-none placeholder:text-muted-foreground selection:bg-foreground/15"
          />
          <kbd className="text-[10px] font-mono text-muted-foreground/80 bg-background/80 dark:bg-muted/80 px-1.5 py-0.5 rounded border border-border/70 shadow-2xs select-none">⌘K</kbd>
        </div>

        {/* User */}
        <Tooltip>
          <TooltipTrigger
            onClick={() => { triggerHaptic("medium"); setUserSettingsOpen(true); }}
            className="flex items-center gap-2 py-1 px-1.5 sm:px-2 rounded-md hover:bg-accent transition-colors"
          >
              <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center font-medium text-xs overflow-hidden shrink-0">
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
            className="hidden sm:flex p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
              <LogOut className="w-3.5 h-3.5" />
          </TooltipTrigger>
          <TooltipContent>Log out</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
