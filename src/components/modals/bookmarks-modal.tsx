"use client";

import { useAppStore } from "@/store/app-store";
import { X, Bookmark, Hash, Trash2 } from "lucide-react";

export function BookmarksModal() {
  const { isBookmarksModalOpen, setBookmarksModalOpen, bookmarkedMessages, toggleBookmark } = useAppStore();

  if (!isBookmarksModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setBookmarksModalOpen(false)} />
      <div className="relative bg-card w-full max-w-2xl rounded-xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border border-border animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-border bg-card shrink-0">
          <div className="flex items-center gap-3 text-foreground">
            <Bookmark className="w-5 h-5 text-indigo-500" />
            <h2 className="font-semibold text-lg">Bookmarks</h2>
          </div>
          <button
            onClick={() => setBookmarksModalOpen(false)}
            className="p-2 -mr-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {(!bookmarkedMessages || bookmarkedMessages.length === 0) ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Bookmark className="w-12 h-12 opacity-20 mb-4" />
              <p className="text-sm font-medium">No bookmarks yet</p>
              <p className="text-xs mt-1">Hover over a message and click the bookmark icon to save it here.</p>
            </div>
          ) : (
            bookmarkedMessages.map((msg) => (
              <div key={msg.id} className="group flex gap-4 p-4 rounded-lg border border-border bg-accent/30 hover:bg-accent/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center font-medium text-sm shrink-0 overflow-hidden shadow-sm">
                  {msg.userAvatar ? <img src={msg.userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : msg.userName?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-sm text-foreground">{msg.userName}</span>
                      <span className="text-[11px] text-muted-foreground">{new Date(msg.timestamp).toLocaleString()}</span>
                    </div>
                    <button 
                      onClick={() => toggleBookmark(msg.id)}
                      className="p-1.5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-md transition-all"
                      title="Remove Bookmark"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words">{msg.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
