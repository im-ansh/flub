"use client"

import { useAppStore } from "@/store/app-store"
import { Close } from "flowbite-react-icons/outline"
import { useState, useEffect } from "react"
import { cn } from "cn"

export function CreateChannelModal() {
  const { isCreateChannelModalOpen, setCreateChannelModalOpen, createChannel, activeServerId, createChannelCategoryId } = useAppStore()
  const [name, setName] = useState("")
  const [type, setType] = useState<"text" | "voice">("text")

  useEffect(() => {
    if (!isCreateChannelModalOpen) { setName(""); setType("text"); }
  }, [isCreateChannelModalOpen])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCreateChannelModalOpen(false)
    }
    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [setCreateChannelModalOpen])

  if (!isCreateChannelModalOpen || !activeServerId) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim() && createChannelCategoryId) {
      createChannel(activeServerId, name.trim().toLowerCase().replace(/\s+/g, "-"), type, createChannelCategoryId)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100]" onClick={() => setCreateChannelModalOpen(false)}>
      <div className="bg-zinc-800 rounded-xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative pt-6 pb-2 px-6">
          <button onClick={() => setCreateChannelModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-200 transition-colors">
            <Close className="h-6 w-6" />
          </button>
          <h2 className="text-xl font-bold text-zinc-100">Create Channel</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-3">
          {/* Channel Type */}
          <div className="mb-4">
            <label className="text-xs font-bold uppercase text-zinc-300 tracking-wide block mb-2">Channel Type</label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setType("text")}
                className={cn(
                  "w-full flex items-center p-3 rounded-lg border transition-colors",
                  type === "text" ? "border-zinc-500 bg-zinc-700/50" : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                )}
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-zinc-400 mr-3 shrink-0" fill="currentColor">
                  <path d="M5.88657 21C5.57547 21 5.3399 20.7189 5.39427 20.4126L6.00001 17H2.59511C2.28449 17 2.04905 16.7198 2.10259 16.4138L2.27759 15.4138C2.31946 15.1746 2.52722 15 2.77011 15H6.35001L7.41001 9H4.00511C3.69449 9 3.45905 8.71977 3.51259 8.41381L3.68759 7.41381C3.72946 7.17456 3.93722 7 4.18011 7H7.76001L8.39677 3.41262C8.43914 3.17391 8.64664 3 8.88907 3H9.87344C10.1845 3 10.4201 3.28107 10.3657 3.58738L9.76001 7H15.76L16.3968 3.41262C16.4391 3.17391 16.6466 3 16.8891 3H17.8734C18.1845 3 18.4201 3.28107 18.3657 3.58738L17.76 7H21.1649C21.4755 7 21.711 7.28023 21.6574 7.58619L21.4824 8.58619C21.4406 8.82544 21.2328 9 20.9899 9H17.41L16.35 15H19.7549C20.0655 15 20.301 15.2802 20.2474 15.5862L20.0724 16.5862C20.0306 16.8254 19.8228 17 19.5799 17H16L15.3632 20.5874C15.3209 20.8261 15.1134 21 14.8709 21H13.8866C13.5755 21 13.3399 20.7189 13.3943 20.4126L14 17H8.00001L7.36325 20.5874C7.32088 20.8261 7.11337 21 6.87094 21H5.88657ZM9.41045 9L8.35045 15H14.3504L15.4104 9H9.41045Z" />
                </svg>
                <div className="text-left">
                  <div className="text-sm font-medium text-zinc-100">Text</div>
                  <div className="text-xs text-zinc-400">Send messages, images, GIFs, and more</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setType("voice")}
                className={cn(
                  "w-full flex items-center p-3 rounded-lg border transition-colors",
                  type === "voice" ? "border-zinc-500 bg-zinc-700/50" : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                )}
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-zinc-400 mr-3 shrink-0" fill="currentColor">
                  <path d="M12 3C10.34 3 9 4.37 9 6.07V12c0 1.66 1.34 3 3 3s3-1.34 3-3V6.07C15 4.37 13.66 3 12 3zm5.5 9c0 3.03-2.47 5.5-5.5 5.5S6.5 15.03 6.5 12H5c0 3.53 2.61 6.43 6 6.92V21h2v-2.08c3.39-.49 6-3.39 6-6.92h-1.5z" />
                </svg>
                <div className="text-left">
                  <div className="text-sm font-medium text-zinc-100">Voice</div>
                  <div className="text-xs text-zinc-400">Hang out together with voice and video</div>
                </div>
              </button>
            </div>
          </div>

          {/* Channel Name */}
          <div className="mb-6">
            <label className="text-xs font-bold uppercase text-zinc-300 tracking-wide block mb-2">Channel Name</label>
            <div className="flex items-center bg-zinc-900 rounded-[4px] border border-zinc-700 px-3">
              <span className="text-zinc-500 mr-1">{type === "text" ? "#" : "🔊"}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="new-channel"
                className="flex-1 bg-transparent py-2.5 text-zinc-100 placeholder:text-zinc-500 focus:outline-none text-sm"
                autoFocus
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCreateChannelModalOpen(false)} className="text-sm text-zinc-400 hover:text-zinc-200 hover:underline transition-colors px-4 py-2.5">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/30 disabled:cursor-not-allowed text-white font-medium px-6 py-2.5 rounded-[4px] text-sm transition-colors"
            >
              Create Channel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
