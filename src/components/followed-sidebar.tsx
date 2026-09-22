"use client";

import { useAppStore } from "@/store/app-store";
import { Search, MessageSquare, Users } from "lucide-react";
import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function FollowedSidebar() {
  const { following, currentUser, openDM, setProfilePanelUserId } = useAppStore();
  const [searchQuery, setSearchQuery] = useState("");

  // Live polling for followed users
  useEffect(() => {
    if (currentUser.id && currentUser.id !== "pending") {
      const interval = setInterval(() => {
        useAppStore.getState().fetchFollowing(currentUser.id);
      }, 60000);
      const handleFocus = () => {
        useAppStore.getState().fetchFollowing(currentUser.id);
      };
      window.addEventListener("focus", handleFocus);
      return () => {
        clearInterval(interval);
        window.removeEventListener("focus", handleFocus);
      };
    }
  }, [currentUser.id]);

  const filteredFollowing = following.filter(user => 
    (user.name || "").toLowerCase().includes((searchQuery || "").toLowerCase())
  );

  const handleMessage = async (targetId: string) => {
    try {
      await openDM(targetId);
    } catch (e: any) {
      alert(e.message || "Cannot message this user due to privacy settings.");
    }
  };

  return (
    <div className="w-[280px] bg-background border-l border-border flex flex-col h-full shrink-0">
      {/* Header & Search */}
      <div className="p-4 border-b border-border shadow-sm shrink-0 z-10 bg-card/50">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-bold text-foreground">Following</h2>
          <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-full ml-auto">
            {following.length}
          </span>
        </div>
        <div className="relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors" />
          <input 
            type="text"
            placeholder="Search followed..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-muted focus:bg-background border-2 border-transparent focus:border-foreground/20 rounded-xl py-2 pl-9 pr-3 text-xs font-medium transition-all outline-none"
          />
        </div>
      </div>

      {/* User List */}
      <ScrollArea className="flex-1 p-3">
        {filteredFollowing.length === 0 ? (
          <div className="text-center py-8 px-4">
            <Users className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-xs font-medium text-muted-foreground">
              {searchQuery ? "No matching users found." : "You aren't following anyone yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredFollowing.map((user) => (
              <div 
                key={user.id} 
                className="group flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => handleMessage(user.id)}
              >
                {/* Avatar */}
                <div 
                  className="relative hover:opacity-80 transition-opacity" 
                  title="View Profile"
                  onClick={(e) => {
                    e.stopPropagation();
                    setProfilePanelUserId(user.id);
                  }}
                >
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-bold text-foreground text-xs overflow-hidden shrink-0 border border-border">
                    {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-background ${user.status === 'online' ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
                </div>
                
                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                  <p className="text-[10px] font-medium text-muted-foreground truncate">{user.status === 'online' ? 'Online' : 'Offline'}</p>
                </div>

                {/* Quick Action */}
                <Tooltip>
                  <TooltipTrigger
                    className="w-7 h-7 rounded-lg bg-background border border-border shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent text-muted-foreground hover:text-foreground shrink-0"
                    onClick={(e: any) => {
                      e.stopPropagation();
                      handleMessage(user.id);
                    }}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </TooltipTrigger>
                  <TooltipContent side="left" className="text-xs">Message</TooltipContent>
                </Tooltip>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
