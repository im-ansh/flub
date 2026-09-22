"use client";

import { useAppStore } from "@/store/app-store";
import { Search, UserPlus, UserMinus, MessageSquare, Compass, X, Loader2, UserCheck, Lock, Clock, Check, Users } from "lucide-react";
import { useState, useEffect } from "react";

export function DiscoverView() {
  const { 
    currentUser, 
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
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState("");
  const [showRequests, setShowRequests] = useState(false);

  useEffect(() => {
    if (currentUser.id && currentUser.id !== "pending") {
      fetchFollowers(currentUser.id);
      fetchFollowing(currentUser.id);
      fetchFollowRequests(currentUser.id);
    }
    // Load users live
    fetchDiscoverUsers(searchQuery.trim());

    // Live realtime sync: poll every 4 seconds so newly registered Supabase users appear automatically
    const interval = setInterval(() => {
      fetchDiscoverUsers(searchQuery.trim());
      if (currentUser.id && currentUser.id !== "pending") {
        fetchFollowRequests(currentUser.id);
      }
    }, 30000);

    const handleFocus = () => {
      fetchDiscoverUsers(searchQuery.trim());
      if (currentUser.id && currentUser.id !== "pending") {
        fetchFollowRequests(currentUser.id);
      }
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [currentUser.id, searchQuery, fetchFollowers, fetchFollowing, fetchDiscoverUsers, fetchFollowRequests]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim();
    setIsSearching(true);
    setSearchedQuery(query);
    try {
      await fetchDiscoverUsers(query);
      const currentList = useAppStore.getState().discoverUsers;
      if (currentList.length === 1) {
        setProfilePanelUserId(currentList[0].id);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleClear = () => {
    setSearchQuery("");
    setSearchedQuery("");
    fetchDiscoverUsers("");
  };

  const users = discoverUsers;

  const getFollowingRecord = (targetId: string) => {
    return following.find(f => f.id === targetId);
  };

  const handleMessage = async (targetId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await openDM(targetId);
    } catch (err: any) {
      alert(err.message || "Cannot message this user due to privacy settings.");
    }
  };

  return (
    <div className="flex-1 bg-background flex flex-col min-w-0">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3 text-foreground font-semibold">
          <Compass className="w-5 h-5 text-muted-foreground" />
          <span>Discover Users</span>
        </div>
        {followRequests && followRequests.length > 0 && (
          <button 
            onClick={() => setShowRequests(!showRequests)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-foreground text-background text-xs font-bold hover:opacity-90 transition-opacity"
          >
            <Clock className="w-4 h-4" />
            {followRequests.length} Pending Request{followRequests.length !== 1 ? 's' : ''}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-8">
          
          {showRequests && followRequests && followRequests.length > 0 && (
            <div className="mb-8 border border-border rounded-xl bg-card overflow-hidden">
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

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Network Directory</h1>
            <p className="text-muted-foreground text-sm">Search the ecosystem. Find peers and build your network.</p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex gap-2 mb-8">
            <div className="relative group flex-1">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors" />
              <input 
                type="text" 
                placeholder="Search network..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-b-2 border-border focus:border-foreground py-3 pl-10 pr-10 text-sm font-medium transition-colors outline-none placeholder:text-muted-foreground"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-full text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

          {/* Active search indicator */}
          {searchedQuery && (
            <div className="flex items-center justify-between mb-4 px-1">
              <p className="text-xs text-muted-foreground">
                Showing results for &ldquo;<span className="font-semibold text-foreground">{searchedQuery}</span>&rdquo; ({users.length} found)
              </p>
              <button 
                onClick={handleClear}
                className="text-xs text-muted-foreground hover:text-foreground underline"
              >
                Clear search
              </button>
            </div>
          )}

          {/* Users List (Notion Style) */}
          <div className="flex flex-col gap-1">
            {users.map(user => {
              const isMe = user.id === currentUser.id;
              const followingRecord = getFollowingRecord(user.id);
              const isFollowing = !!followingRecord && followingRecord.follow_status === 'accepted';
              const isRequested = !!followingRecord && followingRecord.follow_status === 'pending';
              const isPrivate = user.public_profile === false || user.public_profile === 0;

              return (
                <div 
                  key={user.id} 
                  onClick={() => setProfilePanelUserId(user.id)}
                  className="group flex items-center justify-between p-3 rounded-lg hover:bg-muted/40 border border-transparent hover:border-border transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center font-bold text-foreground shrink-0 overflow-hidden border border-border">
                      {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0).toUpperCase()}
                    </div>
                    
                    <div className="flex flex-col min-w-0 pr-4 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm text-foreground truncate">
                          {user.name}
                        </h3>
                        {isPrivate && (
                          <span title="Private Profile"><Lock className="w-3 h-3 text-muted-foreground shrink-0" /></span>
                        )}
                        {isMe && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-foreground/10 text-foreground px-1.5 py-0.5 rounded-sm">
                            You
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground truncate">
                          @{user.name.toLowerCase().replace(/\s+/g, '')}
                        </span>
                        {user.institution && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-border shrink-0" />
                            <span className="text-xs font-medium text-foreground/80 truncate">
                              {user.institution}
                            </span>
                          </>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-medium bg-muted/50 px-1.5 py-0.5 rounded-sm border border-border/50">
                          <Users className="w-3 h-3" />
                          <span>{user.followers_count || 0} followers</span>
                        </div>
                        {user.bio && (
                          <p className="text-xs text-muted-foreground truncate flex-1">
                            {user.bio}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                    {isMe ? (
                      <button 
                        onClick={() => setUserSettingsOpen(true)} 
                        className="px-4 py-1.5 rounded-md text-xs font-medium border border-border hover:bg-muted text-foreground transition-colors"
                      >
                        Edit Profile
                      </button>
                    ) : (
                      <>
                        {isFollowing ? (
                          <button 
                            onClick={() => unfollowUser(currentUser.id, user.id)} 
                            className="px-4 py-1.5 rounded-md text-xs font-medium border border-border hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-foreground transition-colors flex items-center gap-1.5"
                          >
                            <UserCheck className="w-3.5 h-3.5" /> Following
                          </button>
                        ) : isRequested ? (
                          <button 
                            onClick={() => unfollowUser(currentUser.id, user.id)} 
                            className="px-4 py-1.5 rounded-md text-xs font-medium border border-border bg-muted/50 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-muted-foreground hover:text-red-500 transition-colors flex items-center gap-1.5"
                            title="Click to cancel request"
                          >
                            <Clock className="w-3.5 h-3.5" /> Requested
                          </button>
                        ) : (
                          <button 
                            onClick={() => followUser(currentUser.id, user.id)} 
                            className="px-4 py-1.5 rounded-md text-xs font-medium bg-foreground hover:opacity-90 text-background transition-colors flex items-center gap-1.5"
                          >
                            <UserPlus className="w-3.5 h-3.5" /> Follow
                          </button>
                        )}
                        <button 
                          onClick={(e) => handleMessage(user.id, e)} 
                          title="Direct Message" 
                          className="p-1.5 rounded-md border border-border hover:bg-muted text-foreground transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {users.length === 0 && (
            <div className="text-center py-20 border border-dashed border-border rounded-xl bg-card/30 mt-8">
              <Compass className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-foreground">No users found</h3>
              <p className="text-muted-foreground text-xs mt-1">
                {searchedQuery 
                  ? `No user found matching "${searchedQuery}".`
                  : "No users registered yet."}
              </p>
              {searchedQuery && (
                <button 
                  onClick={handleClear}
                  className="mt-4 px-4 py-1.5 border border-border text-foreground text-xs font-medium rounded-md hover:bg-muted transition-colors"
                >
                  Clear search
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
