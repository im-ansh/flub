"use client"

import { useAppStore } from "@/store/app-store"
import { Close } from "flowbite-react-icons/outline"
import { useState, useEffect } from "react"

export function CreateServerModal() {
  const { isCreateServerModalOpen, setCreateServerModalOpen, createServer } = useAppStore()
  const [name, setName] = useState("")

  useEffect(() => {
    if (!isCreateServerModalOpen) setName("")
  }, [isCreateServerModalOpen])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCreateServerModalOpen(false)
    }
    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [setCreateServerModalOpen])

  if (!isCreateServerModalOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) createServer(name.trim())
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100]" onClick={() => setCreateServerModalOpen(false)}>
      <div className="bg-zinc-800 rounded-xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="relative pt-6 pb-2 px-6">
          <button onClick={() => setCreateServerModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-200 transition-colors">
            <Close className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-bold text-zinc-100 text-center">Create a server</h2>
          <p className="text-sm text-zinc-400 text-center mt-2 leading-relaxed">
            Your server is where you and your friends hang out. Create yours and start chatting.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 pt-4">
          <div className="mb-6">
            <label className="text-xs font-bold uppercase text-zinc-300 tracking-wide block mb-2">
              Server Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter server name"
              className="w-full bg-zinc-900 rounded-[4px] px-3 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-zinc-700 text-sm"
              autoFocus
            />
          </div>

          <p className="text-xs text-zinc-500 mb-4">
            By creating a server, you agree to Flub&apos;s Community Guidelines.
          </p>

          <div className="flex justify-between items-center">
            <button type="button" onClick={() => setCreateServerModalOpen(false)} className="text-sm text-zinc-400 hover:text-zinc-200 hover:underline transition-colors">
              Back
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/30 disabled:cursor-not-allowed text-white font-medium px-6 py-2.5 rounded-[4px] text-sm transition-colors"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
