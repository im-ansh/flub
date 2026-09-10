"use client"

import { useAppStore } from "@/store/app-store"
import { Close, TrashBin } from "flowbite-react-icons/outline"
import { cn } from "cn"
import { useState, useEffect } from "react"

type ServerSettingsSection = "overview" | "members" | "delete"

export function ServerSettingsModal() {
  const { isServerSettingsOpen, setServerSettingsOpen, servers, activeServerId, updateServerName, deleteServer } = useAppStore()
  const [activeSection, setActiveSection] = useState<ServerSettingsSection>("overview")
  const [serverName, setServerName] = useState("")
  const [confirmDelete, setConfirmDelete] = useState("")

  const activeServer = servers.find((s) => s.id === activeServerId)

  useEffect(() => {
    if (activeServer) setServerName(activeServer.name)
    setActiveSection("overview")
    setConfirmDelete("")
  }, [isServerSettingsOpen, activeServer])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setServerSettingsOpen(false)
    }
    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [setServerSettingsOpen])

  if (!isServerSettingsOpen || !activeServer) return null

  return (
    <div className="fixed inset-0 bg-zinc-900 z-[200] flex">
      {/* Sidebar */}
      <div className="w-56 bg-zinc-800 flex flex-col shrink-0">
        <div className="flex-1 overflow-y-auto py-16 px-2">
          <div className="text-[11px] font-bold uppercase text-zinc-400 px-3 mb-1 tracking-wide">{activeServer.name}</div>
          <button
            onClick={() => setActiveSection("overview")}
            className={cn(
              "w-full flex items-center px-3 py-1.5 rounded text-sm font-medium transition-colors mb-0.5",
              activeSection === "overview" ? "bg-zinc-700 text-zinc-100" : "text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200"
            )}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveSection("members")}
            className={cn(
              "w-full flex items-center px-3 py-1.5 rounded text-sm font-medium transition-colors mb-0.5",
              activeSection === "members" ? "bg-zinc-700 text-zinc-100" : "text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200"
            )}
          >
            Members
          </button>
          <div className="h-px bg-zinc-700 my-2 mx-2" />
          <button
            onClick={() => setActiveSection("delete")}
            className={cn(
              "w-full flex items-center px-3 py-1.5 rounded text-sm font-medium transition-colors",
              activeSection === "delete" ? "bg-red-500/20 text-red-400" : "text-red-400 hover:bg-red-500/10"
            )}
          >
            Delete Server
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto py-16 px-10 relative">
          <button onClick={() => setServerSettingsOpen(false)} className="absolute top-4 right-4 flex items-center gap-1 group">
            <div className="w-9 h-9 rounded-full border-2 border-zinc-600 flex items-center justify-center group-hover:border-zinc-400 transition-colors">
              <Close className="h-4 w-4 text-zinc-400 group-hover:text-zinc-200" />
            </div>
            <span className="text-[11px] text-zinc-500 font-semibold uppercase">ESC</span>
          </button>

          {activeSection === "overview" && (
            <>
              <h2 className="text-xl font-bold text-zinc-100 mb-6">Server Overview</h2>
              <div className="bg-zinc-800 rounded-lg p-6">
                <label className="text-xs font-bold uppercase text-zinc-400 tracking-wide block mb-2">Server Name</label>
                <input
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full bg-zinc-900 rounded-[4px] px-3 py-2.5 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-zinc-700 text-sm mb-4"
                />
                <button
                  onClick={() => { if (serverName.trim()) updateServerName(activeServer.id, serverName.trim()); }}
                  disabled={serverName === activeServer.name}
                  className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-700 disabled:text-zinc-500 disabled:cursor-not-allowed text-white font-medium px-4 py-2 rounded-[4px] text-sm transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </>
          )}

          {activeSection === "members" && (
            <>
              <h2 className="text-xl font-bold text-zinc-100 mb-6">Members — {activeServer.members.length}</h2>
              <div className="bg-zinc-800 rounded-lg overflow-hidden">
                {activeServer.members.map((member) => (
                  <div key={member.id} className="flex items-center px-4 py-3 border-b border-zinc-700/50 last:border-0 hover:bg-zinc-750">
                    <img src={member.avatar} alt={member.name} className="h-9 w-9 rounded-full" />
                    <div className="ml-3 flex-1">
                      <span className="text-sm font-medium text-zinc-200">{member.name}</span>
                      {member.role && (
                        <span className={cn(
                          "ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded-sm",
                          member.role === "Admin" ? "bg-red-500/20 text-red-400" : "bg-indigo-500/20 text-indigo-400"
                        )}>
                          {member.role}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-zinc-500 capitalize">{member.status}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeSection === "delete" && (
            <>
              <h2 className="text-xl font-bold text-red-400 mb-2">Delete Server</h2>
              <p className="text-sm text-zinc-400 mb-6">
                Are you sure you want to delete <strong className="text-zinc-200">{activeServer.name}</strong>? This action cannot be undone.
              </p>
              <div className="bg-zinc-800 rounded-lg p-6">
                <label className="text-xs font-bold uppercase text-zinc-400 tracking-wide block mb-2">
                  Enter server name to confirm
                </label>
                <input
                  type="text"
                  value={confirmDelete}
                  onChange={(e) => setConfirmDelete(e.target.value)}
                  placeholder={activeServer.name}
                  className="w-full bg-zinc-900 rounded-[4px] px-3 py-2.5 text-zinc-100 focus:outline-none border border-zinc-700 text-sm mb-4"
                />
                <button
                  onClick={() => { if (confirmDelete === activeServer.name) deleteServer(activeServer.id); }}
                  disabled={confirmDelete !== activeServer.name}
                  className="bg-red-600 hover:bg-red-700 disabled:bg-red-900/30 disabled:text-red-300/30 disabled:cursor-not-allowed text-white font-medium px-4 py-2 rounded-[4px] text-sm transition-colors flex items-center gap-2"
                >
                  <TrashBin className="h-4 w-4" />
                  Delete Server
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
