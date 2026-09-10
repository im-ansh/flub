"use client"

import { useAppStore } from "@/store/app-store"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "cn"

export function MembersSidebar() {
  const { servers, activeServerId, isMembersSidebarOpen } = useAppStore()

  if (!isMembersSidebarOpen) return null

  const activeServer = servers.find((s) => s.id === activeServerId)
  if (!activeServer) return null

  const online = activeServer.members.filter((m) => m.status === "online" || m.status === "idle" || m.status === "dnd")
  const offline = activeServer.members.filter((m) => m.status === "offline")

  const statusColor: Record<string, string> = {
    online: "bg-emerald-500",
    idle: "bg-amber-400",
    dnd: "bg-red-500",
    offline: "bg-zinc-500",
  }

  return (
    <div className="w-60 bg-zinc-800 flex flex-col shrink-0 h-full hidden lg:flex">
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-6 [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-zinc-900 [&::-webkit-scrollbar-thumb]:rounded-full">

        {/* Roles */}
        {online.length > 0 && (
          <div>
            <h3 className="text-[11px] font-bold uppercase text-zinc-400 px-2 mb-1 tracking-wide">
              Online — {online.length}
            </h3>
            <div className="space-y-[1px]">
              {online.map((member) => (
                <div key={member.id} className="flex items-center px-2 py-1.5 hover:bg-zinc-700/50 rounded cursor-pointer group text-zinc-300 hover:text-zinc-100 transition-colors">
                  <div className="relative shrink-0">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback>{member.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className={cn(
                      "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-[2.5px] border-zinc-800",
                      statusColor[member.status]
                    )} />
                  </div>
                  <div className="ml-3 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium truncate">{member.name}</span>
                      {member.role && (
                        <span className={cn(
                          "text-[10px] font-semibold px-1.5 py-0.5 rounded-sm",
                          member.role === "Admin" ? "bg-red-500/20 text-red-400" : "bg-indigo-500/20 text-indigo-400"
                        )}>
                          {member.role}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {offline.length > 0 && (
          <div>
            <h3 className="text-[11px] font-bold uppercase text-zinc-500 px-2 mb-1 tracking-wide">
              Offline — {offline.length}
            </h3>
            <div className="space-y-[1px]">
              {offline.map((member) => (
                <div key={member.id} className="flex items-center px-2 py-1.5 hover:bg-zinc-700/50 rounded cursor-pointer group text-zinc-500 hover:text-zinc-300 transition-colors">
                  <div className="relative shrink-0 opacity-50">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback>{member.name[0]}</AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="ml-3 min-w-0">
                    <span className="text-sm font-medium truncate">{member.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
