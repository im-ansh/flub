"use client";

import { useAppStore } from "@/store/app-store";
import { Users, UserPlus, MessageSquare, Check } from "lucide-react";
import { useState } from "react";

type FriendsTab = "online" | "all" | "pending" | "add";

export function FriendsView() {
  const { friends, setActiveServer, servers } = useAppStore();
  const [activeTab, setActiveTab] = useState<FriendsTab>("online");
  const [addFriendInput, setAddFriendInput] = useState("");
  const [sent, setSent] = useState(false);

  const tabs: { id: FriendsTab; label: string }[] = [
    { id: "online", label: "Online" },
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "add", label: "Add Friend" },
  ];

  const filteredFriends = friends.filter((f) => {
    if (activeTab === "online") return f.status !== "offline";
    if (activeTab === "all") return true;
    return false;
  });

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (addFriendInput.trim()) {
      setSent(true);
      setAddFriendInput("");
      setTimeout(() => setSent(false), 2500);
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
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto scrollbar-thin">
        {activeTab === "add" ? (
          <div className="max-w-md space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Add a Friend</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Enter their Flub username or email.</p>
            </div>
            <form onSubmit={handleAddFriend} className="flex gap-2">
              <input
                type="text"
                value={addFriendInput}
                onChange={(e) => setAddFriendInput(e.target.value)}
                placeholder="username or email..."
                className="flex-1 bg-muted border border-border rounded-md px-3 py-2 text-xs focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all"
              />
              <button
                type="submit"
                disabled={!addFriendInput.trim()}
                className="px-4 py-2 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity flex items-center gap-1.5"
              >
                <UserPlus className="w-3 h-3" /> Send
              </button>
            </form>
            {sent && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <Check className="w-3.5 h-3.5" /> Request sent!
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-2xl space-y-3">
            <div className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">
              {activeTab === "online" ? `Online — ${filteredFriends.length}` : `All — ${filteredFriends.length}`}
            </div>
            {filteredFriends.length === 0 && (
              <p className="text-xs text-muted-foreground py-8 text-center">No friends yet. Add someone to get started!</p>
            )}
            <div className="space-y-1">
              {filteredFriends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-md bg-foreground text-background flex items-center justify-center font-medium text-xs">
                        {friend.name.charAt(0)}
                      </div>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-2 border-background rounded-full ${
                        friend.status === "online" ? "bg-emerald-500" :
                        friend.status === "idle" ? "bg-amber-400" :
                        friend.status === "dnd" ? "bg-red-500" : "bg-zinc-300"
                      }`} />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-foreground">{friend.name}</div>
                      <div className="text-[10px] text-muted-foreground">{friend.status === "online" ? "Active" : friend.status}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => { if (servers.length > 0) setActiveServer(servers[0].id); }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  >
                    <MessageSquare className="w-3 h-3" /> Message
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
