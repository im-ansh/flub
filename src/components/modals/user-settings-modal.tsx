"use client"

import { useAppStore } from "@/store/app-store"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Close, Cog, Bell, Palette, User, Eye, Moon, Sun } from "flowbite-react-icons/outline"
import { cn } from "cn"
import { useState, useEffect } from "react"

type SettingsSection = "account" | "appearance" | "notifications"

export function UserSettingsModal() {
  const { isUserSettingsOpen, setUserSettingsOpen, currentUser } = useAppStore()
  const [activeSection, setActiveSection] = useState<SettingsSection>("account")

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setUserSettingsOpen(false)
    }
    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [setUserSettingsOpen])

  if (!isUserSettingsOpen) return null

  const sections: { id: SettingsSection; label: string; icon: React.ReactNode }[] = [
    { id: "account", label: "My Account", icon: <User className="h-4 w-4" /> },
    { id: "appearance", label: "Appearance", icon: <Palette className="h-4 w-4" /> },
    { id: "notifications", label: "Notifications", icon: <Bell className="h-4 w-4" /> },
  ]

  return (
    <div className="fixed inset-0 bg-zinc-900 z-[200] flex">
      {/* Sidebar */}
      <div className="w-56 bg-zinc-800 flex flex-col shrink-0">
        <div className="flex-1 overflow-y-auto py-16 px-2">
          <div className="text-[11px] font-bold uppercase text-zinc-400 px-3 mb-1 tracking-wide">User Settings</div>
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors mb-0.5",
                activeSection === section.id
                  ? "bg-zinc-700 text-zinc-100"
                  : "text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200"
              )}
            >
              {section.icon}
              {section.label}
            </button>
          ))}
          <div className="h-px bg-zinc-700 my-2 mx-2" />
          <button className="w-full flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors">
            Log Out
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto py-16 px-10 relative">
          <button
            onClick={() => setUserSettingsOpen(false)}
            className="absolute top-4 right-4 flex items-center gap-1 group"
          >
            <div className="w-9 h-9 rounded-full border-2 border-zinc-600 flex items-center justify-center group-hover:border-zinc-400 transition-colors">
              <Close className="h-4 w-4 text-zinc-400 group-hover:text-zinc-200" />
            </div>
            <span className="text-[11px] text-zinc-500 font-semibold uppercase">ESC</span>
          </button>

          {activeSection === "account" && (
            <>
              <h2 className="text-xl font-bold text-zinc-100 mb-6">My Account</h2>
              <div className="bg-zinc-800 rounded-xl overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-indigo-600 to-purple-600" />
                <div className="px-6 pb-6">
                  <div className="flex items-end gap-4 -mt-10">
                    <div className="relative">
                      <Avatar className="h-20 w-20 border-[6px] border-zinc-800">
                        <AvatarImage src={currentUser.avatar} />
                        <AvatarFallback className="text-xl">{currentUser.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 rounded-full border-[3px] border-zinc-800" />
                    </div>
                    <div className="pb-1">
                      <h3 className="text-xl font-bold text-zinc-100">{currentUser.name}</h3>
                      <p className="text-sm text-zinc-400">Online</p>
                    </div>
                  </div>
                  <div className="mt-6 bg-zinc-900 rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold uppercase text-zinc-400 mb-0.5">Username</div>
                        <div className="text-sm text-zinc-200">{currentUser.name}</div>
                      </div>
                      <button className="bg-zinc-700 hover:bg-zinc-600 text-sm text-zinc-100 px-4 py-1.5 rounded-[3px] transition-colors font-medium">Edit</button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold uppercase text-zinc-400 mb-0.5">Email</div>
                        <div className="text-sm text-zinc-200">you@example.com</div>
                      </div>
                      <button className="bg-zinc-700 hover:bg-zinc-600 text-sm text-zinc-100 px-4 py-1.5 rounded-[3px] transition-colors font-medium">Edit</button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeSection === "appearance" && (
            <>
              <h2 className="text-xl font-bold text-zinc-100 mb-6">Appearance</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-bold uppercase text-zinc-400 mb-3 tracking-wide">Theme</h3>
                  <div className="flex gap-3">
                    <button className="flex-1 bg-zinc-800 border-2 border-indigo-500 rounded-lg p-4 text-center">
                      <Moon className="h-8 w-8 mx-auto mb-2 text-zinc-300" />
                      <span className="text-sm font-medium text-zinc-100">Dark</span>
                    </button>
                    <button className="flex-1 bg-zinc-800 border-2 border-zinc-700 rounded-lg p-4 text-center hover:border-zinc-500 transition-colors">
                      <Sun className="h-8 w-8 mx-auto mb-2 text-zinc-400" />
                      <span className="text-sm font-medium text-zinc-300">Light</span>
                    </button>
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase text-zinc-400 mb-3 tracking-wide">Message Display</h3>
                  <div className="bg-zinc-800 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-zinc-200">Compact Mode</span>
                      <div className="w-10 h-6 bg-zinc-700 rounded-full relative cursor-pointer">
                        <div className="absolute left-1 top-1 w-4 h-4 bg-zinc-400 rounded-full transition-all" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-zinc-200">Show Embeds</span>
                      <div className="w-10 h-6 bg-indigo-500 rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-all" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeSection === "notifications" && (
            <>
              <h2 className="text-xl font-bold text-zinc-100 mb-6">Notifications</h2>
              <div className="bg-zinc-800 rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-zinc-200">Enable Desktop Notifications</div>
                    <div className="text-xs text-zinc-400 mt-0.5">Show notification popups on your desktop</div>
                  </div>
                  <div className="w-10 h-6 bg-indigo-500 rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-zinc-200">Message Notifications</div>
                    <div className="text-xs text-zinc-400 mt-0.5">Play sound on new messages</div>
                  </div>
                  <div className="w-10 h-6 bg-indigo-500 rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-zinc-200">Mute All</div>
                    <div className="text-xs text-zinc-400 mt-0.5">Suppress all notifications</div>
                  </div>
                  <div className="w-10 h-6 bg-zinc-700 rounded-full relative cursor-pointer">
                    <div className="absolute left-1 top-1 w-4 h-4 bg-zinc-400 rounded-full" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
