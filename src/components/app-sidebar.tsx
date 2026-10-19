"use client"

import { useAppStore } from "@/store/app-store"
import { canUserAccessServerSettings } from "@/lib/permissions"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ChevronDown, ChevronRight, Plus, Cog, Microphone, Headphones, Close } from "flowbite-react-icons/outline"
import { cn } from "cn"
import { useState } from "react"

export function AppSidebar() {
  const {
    servers, activeServerId, activeChannelId,
    setActiveChannel, toggleCategory,
    setCreateChannelModalOpen, setServerSettingsOpen, setUserSettingsOpen,
    currentUser, leaveServer,
  } = useAppStore()

  const [serverDropdownOpen, setServerDropdownOpen] = useState(false)

  const activeServer = servers.find((s) => s.id === activeServerId)
  if (!activeServer) return null

  const textChannelIcon = (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor">
      <path d="M5.88657 21C5.57547 21 5.3399 20.7189 5.39427 20.4126L6.00001 17H2.59511C2.28449 17 2.04905 16.7198 2.10259 16.4138L2.27759 15.4138C2.31946 15.1746 2.52722 15 2.77011 15H6.35001L7.41001 9H4.00511C3.69449 9 3.45905 8.71977 3.51259 8.41381L3.68759 7.41381C3.72946 7.17456 3.93722 7 4.18011 7H7.76001L8.39677 3.41262C8.43914 3.17391 8.64664 3 8.88907 3H9.87344C10.1845 3 10.4201 3.28107 10.3657 3.58738L9.76001 7H15.76L16.3968 3.41262C16.4391 3.17391 16.6466 3 16.8891 3H17.8734C18.1845 3 18.4201 3.28107 18.3657 3.58738L17.76 7H21.1649C21.4755 7 21.711 7.28023 21.6574 7.58619L21.4824 8.58619C21.4406 8.82544 21.2328 9 20.9899 9H17.41L16.35 15H19.7549C20.0655 15 20.301 15.2802 20.2474 15.5862L20.0724 16.5862C20.0306 16.8254 19.8228 17 19.5799 17H16L15.3632 20.5874C15.3209 20.8261 15.1134 21 14.8709 21H13.8866C13.5755 21 13.3399 20.7189 13.3943 20.4126L14 17H8.00001L7.36325 20.5874C7.32088 20.8261 7.11337 21 6.87094 21H5.88657ZM9.41045 9L8.35045 15H14.3504L15.4104 9H9.41045Z" />
    </svg>
  )

  return (
    <div className="w-56 bg-sidebar flex flex-col shrink-0 h-full text-sidebar-foreground/80">
      {/* Server Header */}
      <div className="relative">
        <button
          onClick={() => setServerDropdownOpen(!serverDropdownOpen)}
          className="h-16 border-b border-sidebar-border/40 flex items-center px-4 cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors w-full"
        >
          <h2 className="font-bold truncate text-sidebar-foreground flex-1 text-left text-[14px]">{activeServer.name}</h2>
          <ChevronDown className={cn("h-4 w-4 text-sidebar-foreground/60 transition-transform", serverDropdownOpen && "rotate-180")} />
        </button>

        {/* Dropdown */}
        {serverDropdownOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setServerDropdownOpen(false)} />
            <div className="absolute top-14 left-2 right-2 bg-popover rounded-lg shadow-xl z-50 p-1.5 border border-sidebar-border">
              {canUserAccessServerSettings(activeServer, currentUser).allowed && (
                <button onClick={() => { setServerSettingsOpen(true); setServerDropdownOpen(false); }} className="w-full flex items-center px-2 py-1 hover:bg-emerald-600 hover:text-white rounded text-sm text-sidebar-foreground/80 transition-colors">
                  <span className="flex-1 text-left">Server Settings</span>
                  <Cog className="h-4 w-4" />
                </button>
              )}
              <button onClick={() => { setCreateChannelModalOpen(true, activeServer.categories[0]?.id); setServerDropdownOpen(false); }} className="w-full flex items-center px-2 py-1 hover:bg-emerald-600 hover:text-white rounded text-sm text-sidebar-foreground/80 transition-colors">
                <span className="flex-1 text-left">Create Channel</span>
                <Plus className="h-4 w-4" />
              </button>
              <div className="h-px bg-sidebar-accent my-1" />
              <button 
                onClick={async () => {
                  try {
                    await leaveServer(activeServer.id);
                    setServerDropdownOpen(false);
                  } catch (err: any) {
                    alert(err.message);
                  }
                }} 
                className="w-full flex items-center px-2 py-1 hover:bg-red-500 hover:text-white rounded text-sm text-red-400 transition-colors"
              >
                <span className="flex-1 text-left">Leave Server</span>
                <Close className="h-4 w-4" />
              </button>
              <div className="h-px bg-sidebar-accent my-1" />
              <button onClick={() => setServerDropdownOpen(false)} className="w-full flex items-center px-2 py-1 hover:bg-red-500 hover:text-white rounded text-sm text-red-400 transition-colors">
                <span className="flex-1 text-left">Close Menu</span>
                <Close className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Channels List */}
      <div className="flex-1 overflow-y-auto py-2 px-1.5 space-y-3 [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-sidebar-accent [&::-webkit-scrollbar-thumb]:rounded-full">
        {activeServer.categories.map((category) => {
          const channels = activeServer.channels.filter((ch) => ch.categoryId === category.id)
          if (channels.length === 0) return null

          return (
            <div key={category.id}>
              <div
                onClick={() => toggleCategory(category.id)}
                className="group flex items-center text-[11px] font-bold uppercase text-sidebar-foreground/40 hover:text-sidebar-foreground/70 cursor-pointer px-1 py-1 mt-2 mb-1 w-full tracking-wider"
              >
                {category.collapsed
                  ? <ChevronRight className="h-3 w-3 mr-0.5 shrink-0" />
                  : <ChevronDown className="h-3 w-3 mr-0.5 shrink-0" />
                }
                <span className="flex-1 text-left">{category.name}</span>
                <Tooltip>
                  <TooltipTrigger>
                    <span
                      onClick={(e) => { e.stopPropagation(); setCreateChannelModalOpen(true, category.id); }}
                      className="opacity-0 group-hover:opacity-100 hover:text-sidebar-foreground/90"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="bg-sidebar text-sidebar-foreground border-sidebar-border text-xs">Create Channel</TooltipContent>
                </Tooltip>
              </div>

              {!category.collapsed && (
                <div className="space-y-[1px] mt-1">
                  {channels.map((channel) => (
                    <button
                      key={channel.id}
                      onClick={() => channel.type === "text" && setActiveChannel(channel.id)}
                      className={cn(
                        "w-full flex items-center px-3 py-1.5 rounded-lg cursor-pointer group transition-colors text-left",
                        activeChannelId === channel.id
                          ? "bg-black/[0.04] dark:bg-white/[0.04] text-sidebar-foreground font-semibold"
                          : "hover:bg-sidebar-accent/40 text-sidebar-foreground/60 hover:text-sidebar-foreground/90"
                      )}
                    >
                      {channel.type === "text" ? (
                        <span className={cn(
                          "mr-1.5",
                          activeChannelId === channel.id ? "text-sidebar-foreground/80" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/60"
                        )}>
                          {textChannelIcon}
                        </span>
                      ) : (
                        <span className={cn("mr-1.5", activeChannelId === channel.id ? "text-sidebar-foreground/80" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/60")}>
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M12 3C10.34 3 9 4.37 9 6.07V12c0 1.66 1.34 3 3 3s3-1.34 3-3V6.07C15 4.37 13.66 3 12 3zm5.5 9c0 3.03-2.47 5.5-5.5 5.5S6.5 15.03 6.5 12H5c0 3.53 2.61 6.43 6 6.92V21h2v-2.08c3.39-.49 6-3.39 6-6.92h-1.5z" /></svg>
                        </span>
                      )}
                      <span className={cn(
                        "text-sm flex-1 truncate",
                        channel.unread && activeChannelId !== channel.id ? "font-bold text-sidebar-foreground" : "font-medium"
                      )}>
                        {channel.name}
                      </span>
                      {channel.unread && activeChannelId !== channel.id && (
                        <div className="h-2 w-2 rounded-full bg-white shrink-0 ml-1" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* User Panel */}
      <div className="h-16 bg-sidebar/80 flex items-center px-3 shrink-0 border-t border-sidebar-border/40">
        <div className="flex items-center flex-1 hover:bg-sidebar-accent/50 px-1 py-1 rounded cursor-pointer min-w-0">
          <div className="relative shrink-0">
            <Avatar className="h-7 w-7">
              <AvatarImage src={currentUser.avatar} />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-[2.5px] border-zinc-950" />
          </div>
          <div className="ml-2 flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-sidebar-foreground truncate leading-tight">{currentUser.name}</div>
            <div className="text-[11px] text-sidebar-foreground/60 truncate leading-tight">Online</div>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger>
              <div role="button" className="p-1.5 hover:bg-sidebar-accent rounded text-sidebar-foreground/60 hover:text-sidebar-foreground/90 transition-colors">
                <Microphone className="h-4 w-4" />
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-sidebar text-sidebar-foreground border-sidebar-border text-xs">Mute</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger>
              <div role="button" className="p-1.5 hover:bg-sidebar-accent rounded text-sidebar-foreground/60 hover:text-sidebar-foreground/90 transition-colors">
                <Headphones className="h-4 w-4" />
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-sidebar text-sidebar-foreground border-sidebar-border text-xs">Deafen</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger>
              <div role="button" onClick={() => setUserSettingsOpen(true)} className="p-1.5 hover:bg-sidebar-accent rounded text-sidebar-foreground/60 hover:text-sidebar-foreground/90 transition-colors">
                <Cog className="h-4 w-4" />
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-sidebar text-sidebar-foreground border-sidebar-border text-xs">User Settings</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  )
}
