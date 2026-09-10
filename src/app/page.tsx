"use client"

import { ServersSidebar } from "@/components/servers-sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { ChatArea } from "@/components/chat-area"
import { MembersSidebar } from "@/components/members-sidebar"
import { FriendsView } from "@/components/friends-view"
import { CreateServerModal } from "@/components/modals/create-server-modal"
import { CreateChannelModal } from "@/components/modals/create-channel-modal"
import { UserSettingsModal } from "@/components/modals/user-settings-modal"
import { ServerSettingsModal } from "@/components/modals/server-settings-modal"
import { useAppStore } from "@/store/app-store"

export default function Home() {
  const { activeServerId } = useAppStore()

  return (
    <>
      <div className="flex h-full w-full">
        <ServersSidebar />
        {activeServerId ? (
          <>
            <AppSidebar />
            <main className="flex-1 flex flex-col min-w-0">
              <ChatArea />
            </main>
            <MembersSidebar />
          </>
        ) : (
          <>
            {/* DM sidebar placeholder */}
            <div className="w-60 bg-zinc-900 flex flex-col shrink-0 h-full">
              <div className="h-12 border-b border-zinc-800 flex items-center px-3 shadow-md">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Find or start a conversation"
                    className="w-full bg-zinc-950 rounded-[4px] px-2 py-1.5 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto py-3 px-2">
                <button className="w-full flex items-center px-2 py-2 bg-zinc-800/50 text-zinc-100 rounded font-medium text-sm mb-4">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 mr-3 text-zinc-400" fill="currentColor">
                    <path d="M13 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-2 2a7 7 0 0 0-7 7 1 1 0 0 0 1 1h16a1 1 0 0 0 1-1 7 7 0 0 0-7-7h-4z" />
                  </svg>
                  Friends
                </button>
                <div className="text-[11px] font-bold uppercase text-zinc-500 px-2 mb-2 tracking-wide">
                  Direct Messages
                </div>
                <p className="text-xs text-zinc-500 px-2">No direct messages yet</p>
              </div>
            </div>
            <main className="flex-1 flex flex-col min-w-0">
              <FriendsView />
            </main>
          </>
        )}
      </div>

      {/* Modals */}
      <CreateServerModal />
      <CreateChannelModal />
      <UserSettingsModal />
      <ServerSettingsModal />
    </>
  )
}
