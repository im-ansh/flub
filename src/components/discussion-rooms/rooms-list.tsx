"use client";

import { useAppStore } from "@/store/app-store";
import { MessageCircle, Plus, Users, Trash2, Lock, Shield, GitBranch, Check, Search } from "lucide-react";
import { useState, useEffect } from "react";
import { RoomView } from "./room-view";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function RoomsList() {
  const { 
    discussionRooms, 
    activeRoomId, 
    setActiveRoomId, 
    activeServerId, 
    currentUser, 
    fetchDiscussionRooms, 
    deleteDiscussionRoom,
    servers,
    githubRepos,
    fetchGitHubRepos
  } = useAppStore();

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [capacity, setCapacity] = useState(10);
  const [isPrivate, setIsPrivate] = useState(false);
  const [allowedMembers, setAllowedMembers] = useState<string[]>([]);
  const [attachedRepo, setAttachedRepo] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const currentServer = servers.find(s => s.id === activeServerId);
  const currentMember = currentServer?.members?.find(m => m.id === currentUser?.id);
  const isAdmin = currentMember?.role === "Admin" || currentMember?.role === "Owner";

  useEffect(() => {
    if (activeServerId && !activeRoomId) {
      fetchDiscussionRooms(activeServerId);
      fetchGitHubRepos(activeServerId);
      const interval = setInterval(() => {
        fetchDiscussionRooms(activeServerId);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [activeServerId, activeRoomId, fetchDiscussionRooms, fetchGitHubRepos]);

  if (activeRoomId) {
    return <RoomView onBack={() => setActiveRoomId(null)} />;
  }

  const handleToggleMember = (userId: string) => {
    if (allowedMembers.includes(userId)) {
      setAllowedMembers(allowedMembers.filter(id => id !== userId));
    } else {
      setAllowedMembers([...allowedMembers, userId]);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !activeServerId) return;
    setLoading(true);
    try {
      const payload: any = {
        name: name.trim(),
        topic: topic.trim(),
        maxCapacity: capacity,
        creatorId: currentUser.id,
        isPrivate: isPrivate,
        allowedMembers: isPrivate ? (allowedMembers.length > 0 ? allowedMembers : [currentUser.id]) : [],
        attachedRepo: attachedRepo.trim() ? attachedRepo.trim() : null
      };

      await fetch(`${API_URL}/api/servers/${activeServerId}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      await fetchDiscussionRooms(activeServerId);
      setShowCreate(false);
      setName("");
      setTopic("");
      setCapacity(10);
      setIsPrivate(false);
      setAllowedMembers([]);
      setAttachedRepo("");
    } catch (err) {}
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-background h-full relative select-none">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0 bg-card/60 backdrop-blur">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-sm text-foreground">Discussion Rooms</span>
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
            Ephemeral Audio & Text
          </span>
        </div>
        <button 
          onClick={() => {
            setIsPrivate(false);
            setAllowedMembers(currentUser.id ? [currentUser.id] : []);
            setShowCreate(true);
          }} 
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-foreground text-background hover:opacity-90 transition-opacity shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" /> New Room
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        {discussionRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <MessageCircle className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <h3 className="text-sm font-semibold text-foreground mb-1">No active discussion rooms</h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              Create an open room or an Admin Access-Only room to brainstorm, share code, or attach a GitHub repository.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {discussionRooms.map((room) => {
              const currentCount = typeof room.currentCount === "number" ? room.currentCount : ((room as any).current_count || 0);
              const maxCapacity = room.maxCapacity || (room as any).max_capacity || 10;
              const isFull = currentCount >= maxCapacity;
              const roomIsPrivate = !!room.isPrivate;
              
              // Check access permissions
              const hasAccess = !roomIsPrivate || isAdmin || room.creatorId === currentUser.id || 
                (Array.isArray(room.allowedMembers) && room.allowedMembers.includes(currentUser.id));

              // Format attached repo name
              let repoName = "";
              if (room.attachedRepo) {
                if (typeof room.attachedRepo === "string") {
                  repoName = room.attachedRepo;
                } else if (typeof room.attachedRepo === "object" && room.attachedRepo.repo) {
                  repoName = room.attachedRepo.repo;
                }
              }

              return (
                <div 
                  key={room.id} 
                  className={`p-4 rounded-2xl border bg-card flex flex-col h-full transition-all ${
                    !hasAccess 
                      ? "border-border/50 opacity-60 bg-muted/20" 
                      : roomIsPrivate 
                        ? "border-purple-500/30 hover:border-purple-500/50 shadow-sm" 
                        : "border-border hover:border-foreground/20 shadow-xs"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-1.5 min-w-0 pr-2">
                      {roomIsPrivate && (
                        <div className="p-1 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20 shrink-0" title="Access-Only Room">
                          <Lock className="w-3 h-3" />
                        </div>
                      )}
                      <h3 className="text-sm font-semibold text-foreground truncate" title={room.name}>
                        {room.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${isFull ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-muted text-muted-foreground border border-border"}`}>
                        <Users className="w-2.5 h-2.5" />
                        {currentCount}/{maxCapacity}
                      </div>

                      {(room.creatorId === currentUser.id || isAdmin) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm("Close this discussion room?") && activeServerId) {
                              deleteDiscussionRoom(activeServerId, room.id);
                            }
                          }}
                          className="p-1 hover:text-red-500 rounded text-muted-foreground transition-colors"
                          title="Delete room"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2 flex-1 mb-3">
                    {room.topic || "Open focused discussion"}
                  </p>

                  {/* Attached Repo Badge */}
                  {repoName && (
                    <div className="mb-3 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-1.5 text-[11px] text-zinc-300 truncate font-mono">
                      <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current shrink-0">
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                      </svg>
                      <span className="truncate">{repoName}</span>
                    </div>
                  )}

                  {/* Room status badges */}
                  {roomIsPrivate && (
                    <div className="mb-3 flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-purple-400">Access Only Room</span>
                      <span className="text-muted-foreground">
                        {room.allowedMembers?.length || 1} permitted member{room.allowedMembers?.length === 1 ? "" : "s"}
                      </span>
                    </div>
                  )}

                  <button 
                    onClick={() => setActiveRoomId(room.id)} 
                    disabled={!hasAccess || isFull} 
                    className={`w-full py-2 rounded-xl text-xs font-semibold transition-all ${
                      !hasAccess 
                        ? "bg-muted text-muted-foreground cursor-not-allowed border border-border" 
                        : isFull 
                          ? "bg-muted text-muted-foreground cursor-not-allowed" 
                          : "bg-foreground text-background hover:opacity-90 shadow-sm"
                    }`}
                  >
                    {!hasAccess ? "🔒 Access Restricted" : isFull ? "Room Full" : "Join Room"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Room Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" onClick={() => setShowCreate(false)}>
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-foreground">Create Discussion Room</h2>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Discussion</span>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Room Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. Frontend Architecture" 
                  className="w-full bg-muted/50 border border-border px-3 py-2 rounded-xl text-xs text-foreground focus:outline-none focus:border-foreground/30 transition-all" 
                  autoFocus 
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Topic / Focus</label>
                <input 
                  type="text" 
                  value={topic} 
                  onChange={(e) => setTopic(e.target.value)} 
                  placeholder="e.g. Reviewing pull requests and component state" 
                  className="w-full bg-muted/50 border border-border px-3 py-2 rounded-xl text-xs text-foreground focus:outline-none focus:border-foreground/30 transition-all" 
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Capacity</label>
                  <span className="text-xs font-mono font-semibold text-foreground">{capacity} members</span>
                </div>
                <input 
                  type="range" 
                  min="2" 
                  max="50" 
                  value={capacity} 
                  onChange={(e) => setCapacity(parseInt(e.target.value))} 
                  className="w-full accent-foreground cursor-pointer" 
                />
              </div>

              {/* Attach GitHub Repository */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Attach GitHub Repository (Optional)</span>
                  <span className="text-[9px] text-muted-foreground font-normal">Use *g shortcut in chat</span>
                </label>
                <input 
                  type="text" 
                  value={attachedRepo} 
                  onChange={(e) => setAttachedRepo(e.target.value)} 
                  placeholder="owner/repo:branch (e.g. octocat/Hello-World:main)" 
                  className="w-full bg-muted/50 border border-border px-3 py-2 rounded-xl text-xs text-foreground font-mono focus:outline-none focus:border-foreground/30 transition-all" 
                />
              </div>

              {/* Access-Only Room Toggle */}
              <div className="pt-2 border-t border-border">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-purple-400" />
                      <span className="text-xs font-semibold text-foreground">Access-Only Room</span>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        Admin Only
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Only specific server members chosen by administrators will be allowed to view and enter this room.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPrivate}
                    disabled={!isAdmin}
                    onChange={(e) => {
                      if (!isAdmin) {
                        alert("Only server administrators can create Access-Only rooms.");
                        return;
                      }
                      setIsPrivate(e.target.checked);
                    }}
                    className="w-4 h-4 rounded accent-purple-500 cursor-pointer mt-1"
                  />
                </div>

                {/* Member selection checklist when Access-Only is enabled */}
                {isPrivate && (
                  <div className="mt-3 p-3 rounded-xl border border-purple-500/20 bg-purple-500/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-purple-400">Select Allowed Members ({allowedMembers.length})</span>
                      <div className="relative w-36">
                        <input
                          type="text"
                          placeholder="Search..."
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          className="w-full bg-background border border-border rounded-lg px-2 py-0.5 text-[10px] text-foreground focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="max-h-36 overflow-y-auto space-y-1 scrollbar-thin pr-1">
                      {currentServer?.members && currentServer.members.length > 0 ? (
                        currentServer.members
                          .filter(m => !memberSearch || m.name.toLowerCase().includes(memberSearch.toLowerCase()))
                          .map(m => {
                            const isSelected = allowedMembers.includes(m.id);
                            return (
                              <div
                                key={m.id}
                                onClick={() => handleToggleMember(m.id)}
                                className={`flex items-center justify-between p-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                                  isSelected 
                                    ? "bg-purple-500/20 border-purple-500/40 text-foreground" 
                                    : "bg-background/80 border-border/80 text-muted-foreground hover:bg-muted"
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-5 h-5 rounded-full bg-foreground text-background flex items-center justify-center text-[9px] font-bold overflow-hidden shrink-0">
                                    {m.avatar ? <img src={m.avatar} alt={m.name} className="w-full h-full object-cover" /> : m.name.charAt(0).toUpperCase()}
                                  </div>
                                  <span className="truncate text-[11px] font-medium">{m.name}</span>
                                </div>
                                <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${isSelected ? "bg-purple-500 border-purple-400 text-white" : "border-muted-foreground/30"}`}>
                                  {isSelected && <Check className="w-2.5 h-2.5" />}
                                </div>
                              </div>
                            );
                          })
                      ) : (
                        <div className="text-[10px] text-muted-foreground py-2 text-center">No server members found</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowCreate(false)} 
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-border text-muted-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={!name.trim() || loading} 
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity"
                >
                  {loading ? "Creating..." : "Create Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
