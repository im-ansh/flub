"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Plus, Home } from "flowbite-react-icons/outline"
import { useAppStore } from "@/store/app-store"
import { cn } from "cn"

export function ServersSidebar() {
  const { servers, activeServerId, setActiveServer, setCreateServerModalOpen, readReceipts } = useAppStore()

  return (
    <div className="w-[60px] bg-zinc-950 flex flex-col items-center py-2 gap-1.5 shrink-0 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
      {/* Home Button */}
      <Tooltip>
        <TooltipTrigger
          className="group relative flex items-center justify-center cursor-pointer w-full"
          onClick={() => setActiveServer(null)}
        >
            <div className={cn(
              "absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200",
              activeServerId === null ? "h-8 scale-100" : "h-4 scale-0 group-hover:scale-100"
            )} />
            <div className={cn(
              "h-10 w-10 flex items-center justify-center transition-all duration-200 cursor-pointer",
              activeServerId === null
                ? "rounded-[12px] bg-indigo-500 text-white"
                : "rounded-[20px] bg-zinc-800 text-zinc-300 hover:rounded-[12px] hover:bg-indigo-500 hover:text-white"
            )}>
              <img src="/flub-icon.png" alt="Flub" className="h-6 w-6 object-contain" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold">
          Direct Messages
        </TooltipContent>
      </Tooltip>

      <Separator className="w-8 mx-auto my-0.5 bg-zinc-800" />

      {/* Server Icons */}
      {servers.map((server) => {
        const hasUnread = server.channels?.some(c => c.last_message_id && readReceipts[c.id] !== c.last_message_id);
        return (
        <Tooltip key={server.id}>
          <TooltipTrigger
            className="group relative flex items-center justify-center cursor-pointer w-full"
            onClick={() => setActiveServer(server.id)}
          >
              <div className={cn(
                "absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200",
                activeServerId === server.id ? "h-8 scale-100" : (hasUnread ? "h-2 scale-100" : "h-4 scale-0 group-hover:scale-100")
              )} />
              <Avatar className={cn(
                "h-10 w-10 transition-all duration-200",
                activeServerId === server.id ? "rounded-[12px]" : "rounded-[20px] hover:rounded-[12px]"
              )}>
                <AvatarImage src={server.icon || undefined} />
                <AvatarFallback className="bg-zinc-800 text-zinc-300 font-semibold text-xs">
                  {server.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
            </Avatar>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold">
            {server.name}
          </TooltipContent>
        </Tooltip>
      )})}

      {/* Add Server Button */}
      <Tooltip>
        <TooltipTrigger
          className="group relative flex items-center justify-center cursor-pointer mt-1 w-full"
          onClick={() => setCreateServerModalOpen(true)}
        >
            <div className={cn(
              "h-10 w-10 flex items-center justify-center rounded-[20px] bg-zinc-800 transition-all duration-200",
              "hover:rounded-[12px] hover:bg-emerald-600 text-emerald-400 hover:text-white"
            )}>
              <Plus className="h-5 w-5" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold">
          Add a Server
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
