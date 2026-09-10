"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Plus, Home } from "flowbite-react-icons/outline"
import { useAppStore } from "@/store/app-store"
import { cn } from "cn"

export function ServersSidebar() {
  const { servers, activeServerId, setActiveServer, setCreateServerModalOpen } = useAppStore()

  return (
    <div className="w-[72px] bg-zinc-950 flex flex-col items-center py-3 gap-2 shrink-0 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
      {/* Home Button */}
      <Tooltip>
        <TooltipTrigger>
          <div className="group relative flex items-center justify-center cursor-pointer w-full" onClick={() => setActiveServer(null)}>
            <div className={cn(
              "absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200",
              activeServerId === null ? "h-10 scale-100" : "h-5 scale-0 group-hover:scale-100"
            )} />
            <div className={cn(
              "h-12 w-12 flex items-center justify-center transition-all duration-200 cursor-pointer",
              activeServerId === null
                ? "rounded-[16px] bg-indigo-500 text-white"
                : "rounded-[24px] bg-zinc-800 text-zinc-300 hover:rounded-[16px] hover:bg-indigo-500 hover:text-white"
            )}>
              <Home className="h-6 w-6" />
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold">
          Direct Messages
        </TooltipContent>
      </Tooltip>

      <Separator className="w-8 mx-auto my-0.5 bg-zinc-800" />

      {/* Server Icons */}
      {servers.map((server) => (
        <Tooltip key={server.id}>
          <TooltipTrigger>
            <div
              className="group relative flex items-center justify-center cursor-pointer w-full"
              onClick={() => setActiveServer(server.id)}
            >
              <div className={cn(
                "absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200",
                activeServerId === server.id ? "h-10 scale-100" : "h-5 scale-0 group-hover:scale-100"
              )} />
              <Avatar className={cn(
                "h-12 w-12 transition-all duration-200",
                activeServerId === server.id ? "rounded-[16px]" : "rounded-[24px] hover:rounded-[16px]"
              )}>
                <AvatarImage src={server.icon} />
                <AvatarFallback className="bg-zinc-800 text-zinc-300 font-semibold text-sm">
                  {server.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold">
            {server.name}
          </TooltipContent>
        </Tooltip>
      ))}

      {/* Add Server Button */}
      <Tooltip>
        <TooltipTrigger>
          <div
            className="group relative flex items-center justify-center cursor-pointer mt-1 w-full"
            onClick={() => setCreateServerModalOpen(true)}
          >
            <div className={cn(
              "h-12 w-12 flex items-center justify-center rounded-[24px] bg-zinc-800 transition-all duration-200",
              "hover:rounded-[16px] hover:bg-emerald-600 text-emerald-400 hover:text-white"
            )}>
              <Plus className="h-6 w-6" />
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-zinc-900 text-zinc-100 border-zinc-800 font-semibold">
          Add a Server
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
