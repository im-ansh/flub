"use client";

import { useAppStore } from "@/store/app-store";
import { Bookmark, Trash2, Hash, Server, ChevronRight, MessageSquare } from "lucide-react";
import { RichText } from "./rich-text";
import { useEffect } from "react";

export function BookmarksView() {
  const { 
    bookmarkedMessages, 
    toggleBookmark, 
    fetchBookmarks, 
    servers, 
    fetchChannels,
    setActiveServer, 
    setActiveChannel, 
    setActiveView,
    dms,
    setActiveDmId,
    currentUser 
  } = useAppStore();

  useEffect(() => {
    if (currentUser?.id && currentUser.id !== "pending") {
      fetchBookmarks();
    }
  }, [currentUser?.id, fetchBookmarks]);

  useEffect(() => {
    servers.forEach(s => {
      if (!s.channels || s.channels.length === 0) {
        fetchChannels(s.id);
      }
    });
  }, [servers, fetchChannels]);

  const handleTeleport = (serverId: string, channelId: string, messageId: string) => {
    const isDm = dms.some(d => d.id === channelId);
    if (isDm) {
      setActiveServer(null);
      setActiveDmId(channelId);
      setActiveView("dm");
    } else {
      if (serverId && serverId !== "unknown") {
        setActiveServer(serverId);
      }
      if (channelId && channelId !== "unknown") {
        setActiveChannel(channelId);
      }
      setActiveView("chat");
    }

    // Wait for render then scroll
    setTimeout(() => {
      const el = document.getElementById(`message-${messageId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("bg-emerald-500/20");
        setTimeout(() => el.classList.remove("bg-emerald-500/20"), 2000);
      }
    }, 500);
  };

  // Group bookmarks by server then channel
  const grouped: Record<string, Record<string, any>> = {};

  bookmarkedMessages.forEach(msg => {
    const cId = msg.channelId || (msg as any).channel_id || "unknown";
    let sId = "unknown";
    let sName = "Direct Messages / Saved";
    let cName = "Saved Messages";

    const matchingDm = dms.find(d => d.id === cId);
    if (matchingDm) {
      sName = "Direct Messages";
      const otherUser = matchingDm.user1_id === currentUser.id ? matchingDm.user2_name : matchingDm.user1_name;
      cName = otherUser ? `@${otherUser}` : "Direct Message";
    } else {
      servers.forEach(s => {
        const ch = s.channels?.find(c => c.id === cId);
        if (ch) {
          sId = s.id;
          sName = s.name;
          cName = ch.name;
        }
      });
    }

    if (!grouped[sId]) grouped[sId] = { _meta: { name: sName } };
    if (!grouped[sId][cId]) grouped[sId][cId] = { _meta: { name: cName }, msgs: [] };
    
    grouped[sId][cId].msgs.push(msg);
  });

  return (
    <div className="flex-1 flex flex-col bg-background h-full animate-in fade-in duration-200">
      <div className="h-12 border-b border-border flex items-center px-4 shrink-0 shadow-sm z-10 bg-card/50 backdrop-blur-md">
        <Bookmark className="w-5 h-5 text-emerald-400 mr-2" />
        <h2 className="font-semibold text-foreground">Bookmarks</h2>
        <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
          {bookmarkedMessages.length}
        </span>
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
                  {sId === "unknown" ? <MessageSquare className="w-5 h-5 text-muted-foreground" /> : <Server className="w-5 h-5 text-muted-foreground" />}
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
                          {channelGroup.msgs.map((msg: any) => {
                            const userAvatar = msg.userAvatar || msg.user_avatar;
                            const userName = msg.userName || msg.user_name || "User";
                            const timestamp = msg.timestamp || msg.created_at;
                            const timeFormatted = timestamp ? new Date(timestamp).toLocaleString() : "";
                            const channelId = msg.channelId || msg.channel_id || cId;

                            return (
                              <div 
                                key={msg.id} 
                                className="group flex gap-4 p-4 rounded-xl border border-border bg-card hover:bg-accent/50 hover:shadow-md transition-all cursor-pointer relative overflow-hidden"
                                onClick={() => handleTeleport(sId, channelId, msg.id)}
                              >
                                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-medium text-sm shrink-0 overflow-hidden">
                                  {userAvatar ? (
                                    <img 
                                      src={userAvatar} 
                                      alt="Avatar" 
                                      loading="lazy" 
                                      decoding="async" 
                                      className="w-full h-full object-cover" 
                                    />
                                  ) : (
                                    userName.charAt(0).toUpperCase()
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-baseline gap-2">
                                      <span className="font-semibold text-sm text-foreground">{userName}</span>
                                      <span className="text-[11px] text-muted-foreground">{timeFormatted}</span>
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
                                
                                <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs font-medium text-emerald-400">
                                  Teleport <ChevronRight className="w-3 h-3" />
                                </div>
                              </div>
                            );
                          })}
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
