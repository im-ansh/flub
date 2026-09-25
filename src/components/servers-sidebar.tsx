"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Plus } from "flowbite-react-icons/outline";
import { Compass, Link2 } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { cn } from "cn";

export function ServersSidebar() {
  const { 
    servers, 
    activeServerId, 
    activeView,
    setActiveServer, 
    setActiveView,
    setCreateServerModalOpen, 
    setJoinInviteModalOpen,
    readReceipts 
  } = useAppStore();

  const handleOpenDiscover = () => {
    setActiveServer(null);
    setActiveView("discover");
  };

  const handleOpenDMs = () => {
    setActiveServer(null);
    setActiveView("dm");
  };

  const isDMsActive = activeServerId === null && activeView === "dm";
  const isDiscoverActive = activeServerId === null && activeView === "discover";

  return (
    <div className="w-[64px] bg-zinc-950 flex flex-col items-center py-2.5 gap-2 shrink-0 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden border-r border-zinc-900 select-none">
      
      {/* Home / Direct Messages */}
      <Tooltip>
        <TooltipTrigger
          className="group relative flex items-center justify-center cursor-pointer w-full"
          onClick={handleOpenDMs}
        >
          <div className={cn(
            "absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200",
            isDMsActive ? "h-8 scale-100" : "h-4 scale-0 group-hover:scale-100"
          )} />
          <div className={cn(
            "h-11 w-11 flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm",
            isDMsActive
              ? "rounded-[14px] bg-emerald-500 text-white shadow-emerald-500/20"
              : "rounded-[22px] bg-zinc-900 text-zinc-300 hover:rounded-[14px] hover:bg-emerald-500 hover:text-white"
          )}>
            <img src="/flub-icon.png" alt="Flub" className="h-6 w-6 object-contain" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold text-xs">
          Direct Messages & Friends
        </TooltipContent>
      </Tooltip>

      {/* Explore Flubs / Marketplace (Compass) */}
      <Tooltip>
        <TooltipTrigger
          className="group relative flex items-center justify-center cursor-pointer w-full"
          onClick={handleOpenDiscover}
        >
          <div className={cn(
            "absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200",
            isDiscoverActive ? "h-8 scale-100" : "h-4 scale-0 group-hover:scale-100"
          )} />
          <div className={cn(
            "h-11 w-11 flex items-center justify-center transition-all duration-200 cursor-pointer",
            isDiscoverActive
              ? "rounded-[14px] bg-emerald-500 text-white shadow-emerald-500/20 shadow-md"
              : "rounded-[22px] bg-zinc-900 text-zinc-400 hover:rounded-[14px] hover:bg-emerald-500 hover:text-white"
          )}>
            <Compass className="h-5 w-5" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold text-xs">
          Flubs Marketplace & Communities
        </TooltipContent>
      </Tooltip>

      <Separator className="w-8 mx-auto my-0.5 bg-zinc-800/80" />

      {/* Joined Server Icons */}
      <div className="flex flex-col items-center gap-2 w-full">
        {servers.map((server) => {
          const hasUnread = server.channels?.some(c => c.last_message_id && readReceipts[c.id] !== c.last_message_id);
          const isSelected = activeServerId === server.id;

          return (
            <Tooltip key={server.id}>
              <TooltipTrigger
                className="group relative flex items-center justify-center cursor-pointer w-full"
                onClick={() => setActiveServer(server.id)}
              >
                <div className={cn(
                  "absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200",
                  isSelected ? "h-8 scale-100" : (hasUnread ? "h-2 scale-100" : "h-4 scale-0 group-hover:scale-100")
                )} />
                <Avatar className={cn(
                  "h-11 w-11 transition-all duration-200 shadow-sm",
                  isSelected ? "rounded-[14px] ring-2 ring-emerald-500/50" : "rounded-[22px] hover:rounded-[14px]"
                )}>
                  <AvatarImage src={server.icon || undefined} className="object-cover" />
                  <AvatarFallback className="bg-zinc-900 text-zinc-300 font-bold text-xs border border-zinc-800">
                    {server.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold text-xs">
                {server.name}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <Separator className="w-8 mx-auto my-0.5 bg-zinc-800/80" />

      {/* Join via Invite Code Button */}
      <Tooltip>
        <TooltipTrigger
          className="group relative flex items-center justify-center cursor-pointer w-full"
          onClick={() => setJoinInviteModalOpen(true)}
        >
          <div className={cn(
            "h-11 w-11 flex items-center justify-center rounded-[22px] bg-zinc-900 text-zinc-400 transition-all duration-200 border border-zinc-800/80",
            "hover:rounded-[14px] hover:bg-emerald-600 hover:text-white hover:border-transparent"
          )}>
            <Link2 className="h-4 w-4" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold text-xs">
          Join Flub via Invite
        </TooltipContent>
      </Tooltip>

      {/* Add / Create Server Button */}
      <Tooltip>
        <TooltipTrigger
          className="group relative flex items-center justify-center cursor-pointer w-full"
          onClick={() => setCreateServerModalOpen(true)}
        >
          <div className={cn(
            "h-11 w-11 flex items-center justify-center rounded-[22px] bg-zinc-900 text-emerald-400 transition-all duration-200 border border-zinc-800/80",
            "hover:rounded-[14px] hover:bg-emerald-600 hover:text-white hover:border-transparent"
          )}>
            <Plus className="h-5 w-5" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold text-xs">
          Create a New Flub
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
