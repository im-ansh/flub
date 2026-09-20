"use client";

import { useAppStore } from "@/store/app-store";
import { Bookmark, Trash2, Hash, Server, ChevronRight } from "lucide-react";
import { RichText } from "./rich-text";

export function BookmarksView() {
  const { bookmarkedMessages, toggleBookmark, servers, setActiveServer, setActiveChannel, setActiveView } = useAppStore();

  const handleTeleport = (serverId: string, channelId: string, messageId: string) => {
    setActiveServer(serverId);
    setActiveChannel(channelId);
    setActiveView("chat");
    // Wait for render then scroll
    setTimeout(() => {
      const el = document.getElementById(`message-${messageId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("bg-indigo-500/20");
        setTimeout(() => el.classList.remove("bg-indigo-500/20"), 2000);
      }
    }, 500);
  };

  // Group bookmarks by server then channel
  const grouped: Record<string, Record<string, any>> = {};

  bookmarkedMessages.forEach(msg => {
    // Need to find server and channel for the message
    // Actually, bookmarkedMessages currently does not have serverId or channelName out of the box unless we fetch it.
    // Wait, let's see what bookmarkedMessages contains. It's fetched from /api/users/:uid/bookmarks.
    // We should modify the API or just use the channelId to find it in the state.
    
    let sId = "unknown";
    let sName = "Unknown Server";
    let cName = "Unknown Channel";

    servers.forEach(s => {
      const ch = s.channels.find(c => c.id === (msg as any).channelId);
      if (ch) {
        sId = s.id;
        sName = s.name;
        cName = ch.name;
      }
    });

    if (!grouped[sId]) grouped[sId] = { _meta: { name: sName } };
    const cId = (msg as any).channelId || "unknown";
    if (!grouped[sId][cId]) grouped[sId][cId] = { _meta: { name: cName }, msgs: [] };
    
    grouped[sId][cId].msgs.push(msg);
  });

  return (
    <div className="flex-1 flex flex-col bg-background h-full animate-in fade-in duration-200">
      <div className="h-12 border-b border-border flex items-center px-4 shrink-0 shadow-sm z-10 bg-card/50 backdrop-blur-md">
        <Bookmark className="w-5 h-5 text-indigo-500 mr-2" />
        <h2 className="font-semibold text-foreground">Bookmarks</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {bookmarkedMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Bookmark className="w-16 h-16 opacity-20 mb-4" />
            <p className="text-lg font-medium">No bookmarks yet</p>
            <p className="text-sm mt-2 max-w-md text-center">Hover over a message and click the bookmark icon to save it here for quick access later.</p>
          </div>
        ) : (
          Object.keys(grouped).map(sId => {
            const serverGroup = grouped[sId];
            return (
              <div key={sId} className="space-y-4">
                <div className="flex items-center gap-2 text-foreground font-bold text-lg border-b border-border pb-2">
                  <Server className="w-5 h-5 text-muted-foreground" />
                  {serverGroup._meta.name as string}
                </div>
                
                <div className="space-y-6 pl-2">
                  {Object.keys(serverGroup).filter(k => k !== "_meta").map(cId => {
                    const channelGroup = serverGroup[cId];
                    return (
                      <div key={cId} className="space-y-3">
                        <div className="flex items-center gap-1.5 text-muted-foreground font-semibold text-sm">
                          <Hash className="w-4 h-4" />
                          {channelGroup._meta.name as string}
                        </div>
                        
                        <div className="grid gap-3 pl-5">
                          {channelGroup.msgs.map((msg: any) => (
                            <div 
                              key={msg.id} 
                              className="group flex gap-4 p-4 rounded-xl border border-border bg-card hover:bg-accent/50 hover:shadow-md transition-all cursor-pointer relative overflow-hidden"
                              onClick={() => handleTeleport(sId, msg.channelId, msg.id)}
                            >
                              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-medium text-sm shrink-0 overflow-hidden">
                                {msg.userAvatar ? <img src={msg.userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : msg.userName?.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-baseline gap-2">
                                    <span className="font-semibold text-sm text-foreground">{msg.userName}</span>
                                    <span className="text-[11px] text-muted-foreground">{new Date(msg.timestamp).toLocaleString()}</span>
                                  </div>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); toggleBookmark(msg.id); }}
                                    className="p-1.5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-md transition-all z-10"
                                    title="Remove Bookmark"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                                <div className="text-sm text-foreground/90 whitespace-pre-wrap break-words line-clamp-3">
                                  <RichText content={msg.content} />
                                </div>
                              </div>
                              
                              <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs font-medium text-indigo-400">
                                Teleport <ChevronRight className="w-3 h-3" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
