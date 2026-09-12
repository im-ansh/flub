"use client";

import { useAppStore } from "@/store/app-store";
import { Users, UserPlus, MessageSquare, Check, X } from "lucide-react";
import { useState, useEffect } from "react";

type FriendsTab = "online" | "all" | "pending" | "add";

export function FriendsView() {
  const { friends, friendRequests, currentUser, fetchFriends, sendFriendRequest, acceptFriendRequest, rejectFriendRequest } = useAppStore();
  const [activeTab, setActiveTab] = useState<FriendsTab>("online");
  const [addFriendInput, setAddFriendInput] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (currentUser.id !== "pending") {
        fetchFriends(currentUser.id);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [currentUser.id, fetchFriends]);

  useEffect(() => {
    if (currentUser.id && currentUser.id !== "pending") {
      fetchFriends(currentUser.id);
    }
  }, [currentUser.id, fetchFriends]);

  const tabs: { id: FriendsTab; label: string; count?: number }[] = [
    { id: "online", label: "Online" },
    { id: "all", label: "All" },
    { id: "pending", label: "Pending", count: friendRequests?.filter(r => r.to_user_id === currentUser.id).length || 0 },
    { id: "add", label: "Add Friend" },
  ];

  const filteredFriends = (friends || []).filter((f) => {
    if (activeTab === "online") return f.status !== "offline";
    if (activeTab === "all") return true;
    return false;
  });

  const [error, setError] = useState<string | null>(null);

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (addFriendInput.trim()) {
      try {
        await sendFriendRequest(currentUser.id, addFriendInput.trim());
        setSent(true);
        setAddFriendInput("");
        setTimeout(() => setSent(false), 2500);
      } catch (err: any) {
        setError(err.message || "Failed to send request");
      }
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-background h-full select-none">
      <div className="h-14 border-b border-border flex items-center px-5 shrink-0 gap-4">
        <div className="flex items-center gap-2 text-foreground">
          <Users className="w-4 h-4" />
          <span className="font-semibold text-sm">Friends</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? (tab.id === "add" ? "bg-emerald-500 text-white" : "bg-muted text-foreground")
                  : (tab.id === "add" ? "text-emerald-500 hover:bg-emerald-500/10" : "text-muted-foreground hover:text-foreground hover:bg-accent")
              }`}
            >
              {tab.label}
              {tab.count ? (
                <span className="bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center leading-none">{tab.count}</span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto scrollbar-thin">
        {activeTab === "add" ? (
          <div className="max-w-md space-y-3">
            <div>
              <h3 className="text-sm font-bold text-foreground">Add a Friend</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Enter their Flub username or email. They must have logged into Flub at least once.</p>
            </div>
            <form onSubmit={handleAddFriend} className="flex gap-2">
              <input
                type="text"
                value={addFriendInput}
                onChange={(e) => setAddFriendInput(e.target.value)}
                placeholder="Username or email..."
                className="flex-1 bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
              />
              <button
                type="submit"
                disabled={!addFriendInput.trim()}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-40 transition-colors flex items-center gap-1.5"
              >
                Send Request
              </button>
            </form>
            {sent && <p className="text-xs text-emerald-500 mt-2 font-medium">Friend request sent!</p>}
            {error && <p className="text-xs text-red-500 mt-2 font-medium">{error}</p>}
          </div>
        ) : activeTab === "pending" ? (
          <div className="max-w-2xl space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Pending Requests</h3>
            {friendRequests?.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3"><UserPlus className="w-5 h-5 opacity-50" /></div>
                <p className="text-sm">No pending friend requests.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {friendRequests?.map(req => {
                  const isIncoming = req.to_user_id === currentUser.id;
                  const name = isIncoming ? req.from_name : req.to_name;
                  
                  return (
                    <div key={req.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:border-border/80 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-sm">
                          {name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-foreground">{name}</div>
                          <div className="text-[10px] text-muted-foreground uppercase">{isIncoming ? "Incoming Request" : "Outgoing Request"}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {isIncoming && (
                          <button onClick={() => acceptFriendRequest(req.id)} className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-colors">
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button onClick={() => rejectFriendRequest(req.id)} className="w-8 h-8 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-3xl space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {activeTab === "online" ? `Online — ${filteredFriends.length}` : `All Friends — ${filteredFriends.length}`}
            </h3>
            
            {filteredFriends.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground border border-dashed border-border rounded-xl">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3"><Users className="w-5 h-5 opacity-50" /></div>
                <p className="text-sm">No friends to show here.</p>
                <button onClick={() => setActiveTab("add")} className="mt-3 text-sm text-emerald-500 font-medium hover:underline">Add some friends</button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredFriends.map((f) => (
                  <div key={f.id} className="flex items-center justify-between p-3 rounded-lg border border-transparent hover:bg-muted/50 transition-colors group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-sm">
                          {f.name.charAt(0).toUpperCase()}
                        </div>
                        <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 border-[3px] border-background rounded-full ${
                          f.status === "online" ? "bg-emerald-500" :
                          f.status === "idle" ? "bg-amber-400" :
                          f.status === "dnd" ? "bg-red-500" : "bg-zinc-400"
                        }`} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground group-hover:text-foreground/90 transition-colors">{f.name}</div>
                        <div className="text-xs text-muted-foreground">{f.status === "offline" ? "Offline" : "Online"}</div>
                      </div>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => { e.stopPropagation(); useAppStore.getState().openDM(f.id); }}
                        className="w-9 h-9 rounded-full bg-background flex items-center justify-center hover:text-foreground text-emerald-500 hover:bg-emerald-50 transition-colors shadow-sm"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
