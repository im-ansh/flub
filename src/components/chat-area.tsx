"use client"

import { useAppStore } from "@/store/app-store"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Bell, Search, Inbox, Users, Plus, PaperPlane, FaceGrin, Upload, GiftBox, Edit, TrashBin, MapPin } from "flowbite-react-icons/outline"
import { cn } from "cn"
import { useState, useRef, useEffect, useCallback } from "react"
import { EmojiPicker } from "@/components/emoji-picker"
import { MessageActions } from "@/components/message-actions"

export function ChatArea() {
  const {
    servers, activeServerId, activeChannelId,
    messages, addMessage, toggleMembersSidebar, isMembersSidebarOpen,
  } = useAppStore()

  const [inputValue, setInputValue] = useState("")
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const emojiPickerRef = useRef<HTMLDivElement>(null)

  const activeServer = servers.find((s) => s.id === activeServerId)
  const activeChannel = activeServer?.channels.find((ch) => ch.id === activeChannelId)
  const channelMessages = activeChannelId ? (messages[activeChannelId] || []) : []

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [channelMessages.length, scrollToBottom])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
        setShowEmojiPicker(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSend = () => {
    if (!inputValue.trim() || !activeChannelId) return
    addMessage(activeChannelId, inputValue.trim())
    setInputValue("")
    if (textareaRef.current) {
      textareaRef.current.style.height = "44px"
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value)
    const ta = e.target
    ta.style.height = "44px"
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px"
  }

  const handleEmojiSelect = (emoji: { native: string }) => {
    setInputValue((prev) => prev + emoji.native)
    setShowEmojiPicker(false)
    textareaRef.current?.focus()
  }

  const formatTime = (d: Date) => {
    const date = new Date(d)
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
  }

  const formatDate = (d: Date) => {
    const date = new Date(d)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) return `Today at ${formatTime(d)}`
    if (date.toDateString() === yesterday.toDateString()) return `Yesterday at ${formatTime(d)}`
    return `${date.toLocaleDateString()} ${formatTime(d)}`
  }

  const shouldGroupMessage = (msg: typeof channelMessages[0], idx: number) => {
    if (idx === 0) return false
    const prev = channelMessages[idx - 1]
    const timeDiff = new Date(msg.timestamp).getTime() - new Date(prev.timestamp).getTime()
    return prev.userId === msg.userId && timeDiff < 420000
  }

  if (!activeChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-800 text-zinc-400">
        <div className="text-center">
          <div className="text-6xl mb-4">💬</div>
          <h2 className="text-xl font-semibold text-zinc-200 mb-2">Select a channel</h2>
          <p className="text-zinc-400">Pick a text channel from the sidebar to start chatting</p>
        </div>
      </div>
    )
  }

  const textChannelIcon = (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-zinc-400 mr-2 shrink-0" fill="currentColor">
      <path d="M5.88657 21C5.57547 21 5.3399 20.7189 5.39427 20.4126L6.00001 17H2.59511C2.28449 17 2.04905 16.7198 2.10259 16.4138L2.27759 15.4138C2.31946 15.1746 2.52722 15 2.77011 15H6.35001L7.41001 9H4.00511C3.69449 9 3.45905 8.71977 3.51259 8.41381L3.68759 7.41381C3.72946 7.17456 3.93722 7 4.18011 7H7.76001L8.39677 3.41262C8.43914 3.17391 8.64664 3 8.88907 3H9.87344C10.1845 3 10.4201 3.28107 10.3657 3.58738L9.76001 7H15.76L16.3968 3.41262C16.4391 3.17391 16.6466 3 16.8891 3H17.8734C18.1845 3 18.4201 3.28107 18.3657 3.58738L17.76 7H21.1649C21.4755 7 21.711 7.28023 21.6574 7.58619L21.4824 8.58619C21.4406 8.82544 21.2328 9 20.9899 9H17.41L16.35 15H19.7549C20.0655 15 20.301 15.2802 20.2474 15.5862L20.0724 16.5862C20.0306 16.8254 19.8228 17 19.5799 17H16L15.3632 20.5874C15.3209 20.8261 15.1134 21 14.8709 21H13.8866C13.5755 21 13.3399 20.7189 13.3943 20.4126L14 17H8.00001L7.36325 20.5874C7.32088 20.8261 7.11337 21 6.87094 21H5.88657ZM9.41045 9L8.35045 15H14.3504L15.4104 9H9.41045Z" />
    </svg>
  )

  return (
    <div className="flex flex-col h-full bg-zinc-700 text-zinc-100">
      {/* Header */}
      <div className="h-12 border-b border-zinc-900/50 flex items-center px-4 shadow-sm shrink-0 bg-zinc-800">
        <div className="flex items-center flex-1 min-w-0">
          {textChannelIcon}
          <h3 className="font-bold text-zinc-100 text-[15px] truncate">{activeChannel.name}</h3>
          {activeChannel.description && (
            <>
              <Separator orientation="vertical" className="h-6 mx-3 bg-zinc-700" />
              <span className="text-sm text-zinc-400 font-medium truncate hidden md:block">{activeChannel.description}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-4 text-zinc-400 shrink-0">
          <Tooltip>
            <TooltipTrigger>
              <button className="hover:text-zinc-200 transition-colors"><Bell className="h-5 w-5" /></button>
            </TooltipTrigger>
            <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Notification Settings</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger>
              <button className="hover:text-zinc-200 transition-colors"><MapPin className="h-5 w-5" /></button>
            </TooltipTrigger>
            <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Pinned Messages</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger>
              <button onClick={toggleMembersSidebar} className={cn("hover:text-zinc-200 transition-colors", isMembersSidebarOpen && "text-zinc-100")}>
                <Users className="h-5 w-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">
              {isMembersSidebarOpen ? "Hide Member List" : "Show Member List"}
            </TooltipContent>
          </Tooltip>
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Search"
              className="bg-zinc-900 rounded h-7 w-[140px] px-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:w-[220px] transition-all duration-200 border-none"
            />
            <Search className="h-4 w-4 absolute right-2 text-zinc-500 pointer-events-none" />
          </div>
          <Tooltip>
            <TooltipTrigger>
              <button className="hover:text-zinc-200 transition-colors"><Inbox className="h-5 w-5" /></button>
            </TooltipTrigger>
            <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Inbox</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-zinc-900 [&::-webkit-scrollbar-thumb]:rounded-full">
        <div className="px-4 pt-4 pb-2">
          {/* Welcome Message */}
          <div className="mt-8 mb-4">
            <div className="h-[68px] w-[68px] bg-zinc-600 rounded-full flex items-center justify-center mb-4">
              <svg viewBox="0 0 24 24" className="h-10 w-10 text-white" fill="currentColor">
                <path d="M5.88657 21C5.57547 21 5.3399 20.7189 5.39427 20.4126L6.00001 17H2.59511C2.28449 17 2.04905 16.7198 2.10259 16.4138L2.27759 15.4138C2.31946 15.1746 2.52722 15 2.77011 15H6.35001L7.41001 9H4.00511C3.69449 9 3.45905 8.71977 3.51259 8.41381L3.68759 7.41381C3.72946 7.17456 3.93722 7 4.18011 7H7.76001L8.39677 3.41262C8.43914 3.17391 8.64664 3 8.88907 3H9.87344C10.1845 3 10.4201 3.28107 10.3657 3.58738L9.76001 7H15.76L16.3968 3.41262C16.4391 3.17391 16.6466 3 16.8891 3H17.8734C18.1845 3 18.4201 3.28107 18.3657 3.58738L17.76 7H21.1649C21.4755 7 21.711 7.28023 21.6574 7.58619L21.4824 8.58619C21.4406 8.82544 21.2328 9 20.9899 9H17.41L16.35 15H19.7549C20.0655 15 20.301 15.2802 20.2474 15.5862L20.0724 16.5862C20.0306 16.8254 19.8228 17 19.5799 17H16L15.3632 20.5874C15.3209 20.8261 15.1134 21 14.8709 21H13.8866C13.5755 21 13.3399 20.7189 13.3943 20.4126L14 17H8.00001L7.36325 20.5874C7.32088 20.8261 7.11337 21 6.87094 21H5.88657ZM9.41045 9L8.35045 15H14.3504L15.4104 9H9.41045Z" />
              </svg>
            </div>
            <h1 className="text-[32px] font-bold mb-2 leading-tight">Welcome to #{activeChannel.name}!</h1>
            <p className="text-zinc-400 text-[15px]">This is the start of the #{activeChannel.name} channel. {activeChannel.description}</p>
          </div>

          <Separator className="bg-zinc-600/30 my-4" />

          {/* Messages */}
          <div className="space-y-0">
            {channelMessages.map((msg, idx) => {
              const grouped = shouldGroupMessage(msg, idx)
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex group hover:bg-zinc-800/30 -mx-4 px-4 relative",
                    grouped ? "py-0.5" : "py-2 mt-1"
                  )}
                >
                  {grouped ? (
                    <span className="w-10 shrink-0 text-[11px] text-zinc-500 opacity-0 group-hover:opacity-100 flex items-center justify-center font-mono mt-0.5">
                      {formatTime(msg.timestamp)}
                    </span>
                  ) : (
                    <Avatar className="h-10 w-10 mt-0.5 cursor-pointer hover:opacity-80 shrink-0">
                      <AvatarImage src={msg.userAvatar} />
                      <AvatarFallback>{msg.userName[0]}</AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn("flex-1", grouped ? "ml-4" : "ml-4")}>
                    {!grouped && (
                      <div className="flex items-baseline gap-2">
                        <span className="font-semibold text-[15px] text-zinc-100 hover:underline cursor-pointer">{msg.userName}</span>
                        <span className="text-xs text-zinc-500 font-medium">{formatDate(msg.timestamp)}</span>
                      </div>
                    )}
                    <p className="text-zinc-200 leading-[1.375rem] text-[15px] whitespace-pre-wrap break-words">
                      {msg.content}
                      {msg.edited && <span className="text-[10px] text-zinc-500 ml-1">(edited)</span>}
                    </p>
                  </div>
                  <MessageActions message={msg} channelId={activeChannelId!} />
                </div>
              )
            })}
          </div>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="px-4 pb-6 pt-2 shrink-0 bg-zinc-700">
        <div className="bg-zinc-600/60 rounded-lg flex items-end px-4 py-1 relative">
          <Tooltip>
            <TooltipTrigger>
              <button className="shrink-0 mb-2.5 bg-zinc-400/80 hover:bg-zinc-300 text-zinc-800 rounded-full p-1 transition-colors">
                <Plus className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Upload a File</TooltipContent>
          </Tooltip>
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={`Message #${activeChannel.name}`}
            className="flex-1 bg-transparent border-none focus:outline-none resize-none text-zinc-100 px-4 py-2.5 placeholder:text-zinc-400/70 min-h-[44px] max-h-[200px] text-[15px] leading-[1.375rem]"
            rows={1}
          />
          <div className="flex items-center gap-1 mb-2 shrink-0">
            <Tooltip>
              <TooltipTrigger>
                <button className="p-1.5 text-zinc-400 hover:text-zinc-200 transition-colors">
                  <GiftBox className="h-6 w-6" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Send a Gift</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger>
                <button className="p-1.5 text-zinc-400 hover:text-zinc-200 transition-colors">
                  <Upload className="h-6 w-6" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Upload File</TooltipContent>
            </Tooltip>
            <div className="relative" ref={emojiPickerRef}>
              <Tooltip>
                <TooltipTrigger>
                  <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="p-1.5 text-zinc-400 hover:text-zinc-200 transition-colors">
                    <FaceGrin className="h-6 w-6" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="bg-zinc-900 text-zinc-100 border-zinc-800 text-xs">Emoji</TooltipContent>
              </Tooltip>
              {showEmojiPicker && (
                <div className="absolute bottom-12 right-0 z-50">
                  <EmojiPicker onSelect={handleEmojiSelect} />
                </div>
              )}
            </div>
            {inputValue.trim() && (
              <button
                onClick={handleSend}
                className="p-1.5 text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                <PaperPlane className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
