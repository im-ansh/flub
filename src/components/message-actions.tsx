"use client"

import { useAppStore, type Message } from "@/store/app-store"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { FaceGrin, Edit, TrashBin, Reply } from "flowbite-react-icons/outline"
import { useState } from "react"
import { EmojiPicker } from "@/components/emoji-picker"

interface MessageActionsProps {
  message: Message
  channelId: string
}

export function MessageActions({ message, channelId }: MessageActionsProps) {
  const { editMessage, deleteMessage, currentUser } = useAppStore()
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(message.content)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const { toggleReaction } = useAppStore()

  const isOwn = message.userId === currentUser.id

  const handleSaveEdit = () => {
    if (editValue.trim()) {
      editMessage(channelId, message.id, editValue.trim())
    }
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditValue(message.content)
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className="absolute inset-x-4 top-0 bottom-0 bg-zinc-800/90 flex items-center px-14 z-10">
        <div className="flex-1 bg-zinc-600/60 rounded-lg px-3 py-2">
          <textarea
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSaveEdit(); }
              if (e.key === "Escape") handleCancelEdit();
            }}
            className="w-full bg-transparent text-zinc-100 resize-none focus:outline-none text-[15px]"
            autoFocus
            rows={1}
          />
          <div className="text-xs text-zinc-400 mt-1">
            escape to <button onClick={handleCancelEdit} className="text-emerald-400 hover:underline">cancel</button>
            {" · "}enter to <button onClick={handleSaveEdit} className="text-emerald-400 hover:underline">save</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="absolute -top-3 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
      {showEmojiPicker && (
        <div className="absolute bottom-full right-0 mb-2 z-50">
          <EmojiPicker onSelect={(emoji) => {
            toggleReaction(channelId, message.id, emoji.native);
            setShowEmojiPicker(false);
          }} />
        </div>
      )}
      <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-md shadow-lg overflow-hidden">
        <Tooltip>
          <TooltipTrigger>
              <div role="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">
              <FaceGrin className="h-4 w-4" />
            </div>
            </TooltipTrigger>
          <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Add Reaction</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger>
              <div role="button" className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">
              <Reply className="h-4 w-4" />
            </div>
            </TooltipTrigger>
          <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Reply</TooltipContent>
        </Tooltip>
        {isOwn && (
          <>
            <Tooltip>
              <TooltipTrigger>
              <div role="button" onClick={() => setIsEditing(true)} className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">
                  <Edit className="h-4 w-4" />
                </div>
            </TooltipTrigger>
              <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Edit</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger>
              <div role="button" onClick={() => deleteMessage(channelId, message.id)} className="p-1.5 text-red-400 hover:text-red-300 hover:bg-zinc-800 transition-colors">
                  <TrashBin className="h-4 w-4" />
                </div>
            </TooltipTrigger>
              <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Delete</TooltipContent>
            </Tooltip>
          </>
        )}
      </div>
    </div>
  )
}
