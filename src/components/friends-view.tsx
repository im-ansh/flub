"use client"

import { useAppStore } from "@/store/app-store"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { MessageDots, UserAdd, Search } from "flowbite-react-icons/outline"
import { cn } from "cn"
import { useState } from "react"

type FriendsTab = "online" | "all" | "pending" | "add"

export function FriendsView() {
  const { friends } = useAppStore()
  const [activeTab, setActiveTab] = useState<FriendsTab>("online")
  const [addFriendInput, setAddFriendInput] = useState("")

  const statusColor: Record<string, string> = {
    online: "bg-emerald-500",
    idle: "bg-amber-400",
    dnd: "bg-red-500",
    offline: "bg-zinc-500",
  }

  const statusLabel: Record<string, string> = {
    online: "Online",
    idle: "Idle",
    dnd: "Do Not Disturb",
    offline: "Offline",
  }

  const tabs: { id: FriendsTab; label: string }[] = [
    { id: "online", label: "Online" },
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "add", label: "Add Friend" },
  ]

  const filteredFriends = friends.filter((f) => {
    if (activeTab === "online") return f.status !== "offline"
    if (activeTab === "all") return true
    return false
  })

  return (
    <div className="flex flex-col h-full bg-zinc-700">
      {/* Header */}
      <div className="h-12 border-b border-zinc-900/50 flex items-center px-4 shadow-sm shrink-0 bg-zinc-800 gap-4">
        <div className="flex items-center gap-2 text-zinc-300">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
            <path d="M13 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-2 2a7 7 0 0 0-7 7 1 1 0 0 0 1 1h16a1 1 0 0 0 1-1 7 7 0 0 0-7-7h-4z" />
          </svg>
          <span className="font-bold text-[15px]">Friends</span>
        </div>
        <div className="h-6 w-px bg-zinc-600" />
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3 py-1 rounded text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? tab.id === "add"
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-700 text-zinc-100"
                  : "text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200",
                tab.id === "add" && activeTab !== "add" && "bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "add" ? (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-zinc-100 mb-2">Add Friend</h2>
            <p className="text-sm text-zinc-400 mb-4">You can add friends with their username.</p>
            <div className="bg-zinc-900 rounded-lg p-3 flex items-center gap-3">
              <input
                type="text"
                placeholder="Enter a username"
                value={addFriendInput}
                onChange={(e) => setAddFriendInput(e.target.value)}
                className="flex-1 bg-transparent border-none focus:outline-none text-zinc-100 placeholder:text-zinc-500"
              />
              <button
                disabled={!addFriendInput.trim()}
                className={cn(
                  "px-4 py-1.5 rounded text-sm font-semibold transition-colors",
                  addFriendInput.trim()
                    ? "bg-indigo-500 text-white hover:bg-indigo-600"
                    : "bg-indigo-500/30 text-indigo-300/50 cursor-not-allowed"
                )}
              >
                Send Friend Request
              </button>
            </div>
          </div>
        ) : activeTab === "pending" ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-400">
            <div className="text-6xl mb-4">📬</div>
            <p className="text-lg font-medium text-zinc-300">No pending friend requests</p>
            <p className="text-sm mt-1">When someone sends you a request, it will show up here.</p>
          </div>
        ) : (
          <>
            {/* Search */}
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Search"
                className="w-full bg-zinc-900 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none border border-zinc-700"
              />
              <Search className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            </div>

            <h3 className="text-[11px] font-bold uppercase text-zinc-400 mb-2 tracking-wide px-1">
              {activeTab === "online" ? "Online" : "All Friends"} — {filteredFriends.length}
            </h3>

            <div className="space-y-[1px]">
              {filteredFriends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center px-3 py-2.5 hover:bg-zinc-800/50 rounded-lg cursor-pointer group transition-colors border-t border-zinc-600/30"
                >
                  <div className="relative shrink-0">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={friend.avatar} />
                      <AvatarFallback>{friend.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className={cn(
                      "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-[2.5px] border-zinc-700",
                      statusColor[friend.status]
                    )} />
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="text-sm font-semibold text-zinc-100 truncate">{friend.name}</div>
                    <div className="text-xs text-zinc-400">{statusLabel[friend.status]}</div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Tooltip>
                      <TooltipTrigger>
                        <button className="p-2 bg-zinc-900 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-zinc-200 transition-colors">
                          <MessageDots className="h-5 w-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Message</TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
