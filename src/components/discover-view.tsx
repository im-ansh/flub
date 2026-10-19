"use client";

import { useAppStore, type Server } from "@/store/app-store";
import { 
  Search, 
  UserPlus, 
  UserMinus, 
  MessageSquare, 
  Compass, 
  X, 
  Loader2, 
  UserCheck, 
  Lock, 
  Clock, 
  Check, 
  Users, 
  Plus, 
  Link2, 
  ArrowRight, 
  Sparkles, 
  Layers, 
  LogOut, 
  GraduationCap, 
  Hash, 
  ShieldCheck 
} from "lucide-react";
import { useState, useEffect } from "react";

export function DiscoverView() {
  const { 
    currentUser, 
    servers,
    discoverServers,
    fetchDiscoverServers,
    joinServer,
    leaveServer,
    setActiveServer,
    setCreateServerModalOpen,
    setJoinInviteModalOpen,
    discoverUsers, 
    followers, 
    following, 
    followRequests,
    fetchDiscoverUsers, 
    fetchFollowers, 
    fetchFollowing, 
    fetchFollowRequests,
    followUser, 
    unfollowUser,
    acceptFollowRequest,
    rejectFollowRequest,
    openDM,
    setProfilePanelUserId,
    setUserSettingsOpen
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<"flubs" | "people">("flubs");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [showRequests, setShowRequests] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [leavingId, setLeavingId] = useState<string | null>(null);

  useEffect(() => {
    fetchDiscoverServers();
    if (currentUser.id && currentUser.id !== "pending") {
      fetchFollowers(currentUser.id);
      fetchFollowing(currentUser.id);
      fetchFollowRequests(currentUser.id);
    }
    fetchDiscoverUsers("");

    const interval = setInterval(() => {
      fetchDiscoverServers();
      if (currentUser.id && currentUser.id !== "pending") {
        fetchFollowRequests(currentUser.id);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [currentUser.id, fetchDiscoverServers, fetchDiscoverUsers, fetchFollowRequests, fetchFollowers, fetchFollowing]);

  const handleJoin = async (serverId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setJoiningId(serverId);
    try {
      await joinServer(serverId);
    } finally {
      setJoiningId(null);
    }
  };

  const handleLeave = async (serverId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm("Are you sure you want to leave this Flub?")) return;
    setLeavingId(serverId);
    try {
      await leaveServer(serverId);
    } finally {
      setLeavingId(null);
    }
  };

  const filteredFlubs = discoverServers.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q);
  });

  const filteredUsers = discoverUsers.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || (u.institution && u.institution.toLowerCase().includes(q));
  });

  return (
    <div className="flex-1 bg-background flex flex-col min-w-0 h-full overflow-hidden select-none">
      
      {/* Top Header Bar */}
      <div className="border-b border-border shrink-0 bg-card/60 backdrop-blur z-10">
        {/* Desktop row */}
        <div className="hidden md:flex h-14 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 font-bold text-sm text-foreground">
              <Compass className="w-5 h-5 text-emerald-500" />
              <span>Marketplace & Discovery</span>
            </div>
            <div className="flex items-center bg-muted/60 p-0.5 rounded-xl border border-border/80 ml-2">
              <button
                onClick={() => setActiveTab("flubs")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === "flubs"
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Explore Flubs ({discoverServers.length})</span>
              </button>
              <button
                onClick={() => setActiveTab("people")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === "people"
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>People & Friends</span>
                {followRequests && followRequests.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {activeTab === "flubs" ? (
              <>
                <button
                  onClick={() => setJoinInviteModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-semibold text-foreground transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Join with Invite</span>
                </button>
                <button
                  onClick={() => setCreateServerModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition-all shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Flub</span>
                </button>
              </>
            ) : (
              followRequests && followRequests.length > 0 && (
                <button 
                  onClick={() => setShowRequests(!showRequests)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-foreground text-background text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{followRequests.length} Pending</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* Mobile row */}
        <div className="flex md:hidden flex-col gap-2 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center bg-muted/60 p-0.5 rounded-xl border border-border/80 flex-1 max-w-[250px]">
              <button
                onClick={() => setActiveTab("flubs")}
                className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all text-center ${
                  activeTab === "flubs"
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                Flubs ({discoverServers.length})
              </button>
              <button
                onClick={() => setActiveTab("people")}
                className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all text-center relative ${
                  activeTab === "people"
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                People
                {followRequests && followRequests.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </button>
            </div>
            <div className="flex items-center gap-1.5 ml-2">
              {activeTab === "flubs" && (
                <>
                  <button
                    onClick={() => setJoinInviteModalOpen(true)}
                    className="p-2 rounded-xl border border-border hover:bg-muted transition-colors"
                    title="Join with Invite"
                  >
                    <Link2 className="w-4 h-4 text-emerald-500" />
                  </button>
                  <button
                    onClick={() => setCreateServerModalOpen(true)}
                    className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-sm"
                    title="Create Flub"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </>
              )}
              {activeTab === "people" && followRequests && followRequests.length > 0 && (
                <button 
                  onClick={() => setShowRequests(!showRequests)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-foreground text-background text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{followRequests.length}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        
        {/* ======================================================== */}
        {/* TAB 1: FLUBS MARKETPLACE                                */}
        {/* ======================================================== */}
        {activeTab === "flubs" && (
          <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6 md:space-y-8 pb-24 md:pb-8">
            
            {/* Hero Section */}
            <div className="relative rounded-2xl overflow-hidden border border-border bg-card p-5 md:p-10 shadow-sm">
              
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Community Marketplace
                </span>
                <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
                  Discover and Join Flubs
                </h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Explore spaces for builders, learners, study groups, and creators. In Flub, you choose which communities you want to join.
                </p>

                {/* Search Bar */}
                <div className="pt-2 flex items-center gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search flubs by name or keyword..."
                      className="w-full bg-background/80 backdrop-blur border border-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-muted-foreground"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery("")} 
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Joined Status Indicator */}
            {servers.length === 0 && (
              <div className="p-4 rounded-xl bg-card/90 border border-border flex items-center justify-between gap-3 text-foreground/80 text-xs font-medium">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>You have not joined any Flubs yet! Browse the marketplace below to join your first community, or join with an invite code.</span>
                </div>
                <button
                  onClick={() => setJoinInviteModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-muted hover:bg-accent text-foreground border border-border/50 font-bold shrink-0 transition-colors"
                >
                  Enter Invite Code
                </button>
              </div>
            )}

            {/* Communities Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Featured Communities ({filteredFlubs.length})
                </h2>
              </div>

              {filteredFlubs.length === 0 ? (
                <div className="py-16 text-center border border-dashed border-border rounded-2xl p-8 bg-card/40">
                  <Compass className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                  <h3 className="text-sm font-semibold text-foreground mb-1">No Flubs Found</h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                    {searchQuery ? `No communities matched "${searchQuery}". Try a different search.` : "Be the first to create a public Flub!"}
                  </p>
                  <button
                    onClick={() => setCreateServerModalOpen(true)}
                    className="px-4 py-2 bg-foreground text-background rounded-xl text-xs font-bold"
                  >
                    Create a Flub
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
                  {filteredFlubs.map((flub) => {
                    const isJoined = servers.some((s) => s.id === flub.id);
                    const isJoining = joiningId === flub.id;
                    const isLeaving = leavingId === flub.id;

                    return (
                      <div
                        key={flub.id}
                        className="rounded-2xl border border-border bg-card/90 hover:border-border/50/80 transition-all flex flex-col overflow-hidden shadow-sm hover:shadow-lg group"
                      >
                        {/* Flub Banner */}
                        <div className="h-28 bg-muted relative border-b border-border/60">
                          {flub.banner ? (
                            <img src={flub.banner} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl font-black text-foreground/10 select-none">
                              {flub.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}

                          {/* Member count pill */}
                          <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur text-[10px] font-bold text-foreground/80 border border-white/10 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{flub.memberCount ?? 0} {flub.memberCount === 1 ? "member" : "members"}</span>
                          </div>
                        </div>

                        {/* Flub Details & Icon */}
                        <div className="p-4 pt-0 flex-1 flex flex-col relative">
                          {/* Flub Avatar overlapping banner */}
                          <div className="-mt-7 mb-3 relative flex items-center justify-between">
                            <div className="w-14 h-14 rounded-2xl bg-background border-2 border-background shadow-md overflow-hidden flex items-center justify-center text-foreground font-black text-lg">
                              {flub.icon ? (
                                <img src={flub.icon} alt={flub.name} className="w-full h-full object-cover" />
                              ) : (
                                <span>{flub.name.slice(0, 2).toUpperCase()}</span>
                              )}
                            </div>

                            {isJoined && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                                <Check className="w-3 h-3" /> Joined
                              </span>
                            )}
                          </div>

                          <h3 className="font-bold text-sm text-foreground group-hover:text-emerald-500 transition-colors truncate">
                            {flub.name}
                          </h3>

                          {/* Stats row */}
                          <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1 mb-4">
                            <span className="flex items-center gap-1">
                              <Hash className="w-3 h-3 text-muted-foreground" />
                              <span>{(flub as any).channelCount || 1} channels</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <GraduationCap className="w-3 h-3 text-emerald-500" />
                              <span>{(flub as any).courseCount || 0} courses</span>
                            </span>
                          </div>

                          <div className="mt-auto pt-3 border-t border-border/60 flex items-center gap-2">
                            {isJoined ? (
                              <>
                                <button
                                  onClick={() => setActiveServer(flub.id)}
                                  className="flex-1 py-2 px-3 rounded-xl bg-foreground text-background text-xs font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 shadow-sm"
                                >
                                  <span>Enter Flub</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => handleLeave(flub.id, e)}
                                  disabled={isLeaving}
                                  className="p-2 rounded-xl border border-border text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                  title="Leave Flub"
                                >
                                  {isLeaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={(e) => handleJoin(flub.id, e)}
                                disabled={isJoining}
                                className="w-full py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                              >
                                {isJoining ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Joining...</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Join Flub</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: PEOPLE & FRIENDS                                 */}
        {/* ======================================================== */}
        {activeTab === "people" && (
          <div className="max-w-5xl mx-auto p-6 md:p-8 space-y-6">
            
            {/* Follow Requests Drawer */}
            {showRequests && followRequests && followRequests.length > 0 && (
              <div className="mb-6 border border-border rounded-xl bg-card overflow-hidden shadow-lg">
                <div className="px-4 py-3 bg-muted/50 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Follow Requests</h3>
                  <button onClick={() => setShowRequests(false)} className="text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="divide-y divide-border">
                  {followRequests.map((req: any) => (
                    <div key={req.follower_id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-foreground overflow-hidden">
                          {req.follower_avatar ? <img src={req.follower_avatar} alt="Avatar" className="w-full h-full object-cover" /> : req.follower_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{req.follower_name}</p>
                          <p className="text-xs text-muted-foreground">wants to follow you</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => rejectFollowRequest(currentUser.id, req.follower_id)}
                          className="p-2 rounded-md bg-muted text-foreground hover:bg-red-500/10 hover:text-red-500 transition-colors"
                          title="Decline"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => acceptFollowRequest(currentUser.id, req.follower_id)}
                          className="px-4 py-2 rounded-md bg-foreground text-background text-xs font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
                        >
                          <Check className="w-4 h-4" /> Accept
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* People Search */}
            <div className="relative flex-1 max-w-md mb-6">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people by name or institution..."
                className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground shadow-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")} 
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* People List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredUsers.map((u) => {
                const isFollowing = following.some((f) => f.id === u.id);
                return (
                  <div
                    key={u.id}
                    onClick={() => setProfilePanelUserId(u.id)}
                    className="p-4 rounded-xl border border-border bg-card/80 hover:border-border/50 transition-all cursor-pointer flex flex-col justify-between group shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-full bg-muted overflow-hidden flex items-center justify-center text-foreground font-bold shrink-0">
                        {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : u.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-sm text-foreground truncate group-hover:text-emerald-500 transition-colors">
                          {u.name}
                        </h4>
                        <p className="text-xs text-muted-foreground truncate">{u.institution || "Flub Member"}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isFollowing) unfollowUser(currentUser.id, u.id);
                          else followUser(currentUser.id, u.id);
                        }}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          isFollowing
                            ? "bg-muted text-muted-foreground hover:bg-red-500/10 hover:text-red-400"
                            : "bg-foreground text-background hover:opacity-90"
                        }`}
                      >
                        {isFollowing ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" /> Following
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" /> Follow
                          </>
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openDM(u.id);
                        }}
                        className="p-1.5 rounded-lg border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Direct Message"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
