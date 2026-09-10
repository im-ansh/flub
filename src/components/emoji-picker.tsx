"use client"

import { useState } from "react"

const EMOJI_CATEGORIES = [
  { name: "Smileys", emojis: ["😀", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "😊", "😇", "🥰", "😍", "🤩", "😘", "😗", "😚", "😙", "🥲", "😋", "😛", "😜", "🤪", "😝", "🤑", "🤗", "🤭", "🫢", "🤫", "🤔", "🫡"] },
  { name: "Gestures", emojis: ["👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞", "🫰", "🤟", "🤘", "🤙", "👈", "👉", "👆", "🖕", "👇", "☝️", "🫵", "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "🫶"] },
  { name: "Hearts", emojis: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❤️‍🔥", "❤️‍🩹", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟"] },
  { name: "Objects", emojis: ["🎉", "🎊", "🎈", "🎁", "🏆", "🎯", "🔥", "⭐", "🌟", "✨", "💫", "🌈", "☀️", "🌙", "💡", "🎵", "🎶", "🎸", "🎮", "🎲", "🚀", "💻", "📱", "⌨️", "🖥️", "💾", "📸", "🔑", "🔒", "📌"] },
  { name: "Reactions", emojis: ["👀", "💀", "🗿", "💯", "‼️", "⁉️", "❓", "❗", "✅", "❌", "🔴", "🟢", "🔵", "⚡", "💤", "🫠", "🤡", "💩", "👻", "🤖"] },
]

interface EmojiPickerProps {
  onSelect: (emoji: { native: string }) => void
}

export function EmojiPicker({ onSelect }: EmojiPickerProps) {
  const [activeCategory, setActiveCategory] = useState(0)

  return (
    <div className="w-[352px] h-[380px] bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl flex flex-col overflow-hidden">
      {/* Category Tabs */}
      <div className="flex items-center gap-1 px-2 pt-2 pb-1 border-b border-zinc-700/50 shrink-0">
        {EMOJI_CATEGORIES.map((cat, i) => (
          <button
            key={cat.name}
            onClick={() => setActiveCategory(i)}
            className={`px-2 py-1 text-xs font-medium rounded transition-colors ${
              activeCategory === i
                ? "bg-zinc-700 text-zinc-100"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Emoji Grid */}
      <div className="flex-1 overflow-y-auto p-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-zinc-700 [&::-webkit-scrollbar-thumb]:rounded-full">
        <div className="grid grid-cols-10 gap-0.5">
          {EMOJI_CATEGORIES[activeCategory].emojis.map((emoji) => (
            <button
              key={emoji}
              onClick={() => onSelect({ native: emoji })}
              className="w-8 h-8 flex items-center justify-center text-xl hover:bg-zinc-700 rounded transition-colors"
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
