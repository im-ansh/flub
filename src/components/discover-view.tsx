"use client";

import { useAppStore } from "@/store/app-store";
import { Search, UserPlus, UserMinus, MessageSquare, Compass, X, Loader2, UserCheck } from "lucide-react";
import { useState, useEffect } from "react";

export function DiscoverView() {
  const { 
    currentUser, 
    discoverUsers, 
    followers, 
    following, 
    fetchDiscoverUsers, 
    fetchFollowers, 
    fetchFollowing, 
    followUser, 
    unfollowUser,
    openDM,
    setProfilePanelUserId,
    setUserSettingsOpen
  } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState("");

  useEffect(() => {
    if (currentUser.id && currentUser.id !== "pending") {
      fetchFollowers(currentUser.id);
      fetchFollowing(currentUser.id);
    }
    // Load users live
    fetchDiscoverUsers(searchQuery.trim());

    // Live realtime sync: poll every 4 seconds so newly registered Supabase users appear automatically
    const interval = setInterval(() => {
      fetchDiscoverUsers(searchQuery.trim());
    }, 4000);

    const handleFocus = () => {
      fetchDiscoverUsers(searchQuery.trim());
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [currentUser.id, searchQuery, fetchFollowers, fetchFollowing, fetchDiscoverUsers]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim();
    setIsSearching(true);
    setSearchedQuery(query);
    try {
      await fetchDiscoverUsers(query);
      // If exactly one user found, auto-open profile panel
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

  // We DO NOT filter out the current user! If the user searches for themselves, show their profile with a "(You)" badge!
  const users = discoverUsers;

  const isFollowing = (targetId: string) => {
    return following.some(f => f.id === targetId);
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
      <div className="h-14 border-b border-border flex items-center px-4 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3 text-foreground font-semibold">
          <Compass className="w-5 h-5 text-muted-foreground" />
          <span>Discover Users</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8">
          
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-2">Find your people</h1>
            <p className="text-muted-foreground">Search by username or display name to connect with others.</p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex gap-2 mb-8">
            <div className="relative group flex-1">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors" />
              <input 
                type="text" 
                placeholder="Type username or display name..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-card border-2 border-border focus:border-foreground/20 rounded-2xl py-4 pl-12 pr-10 text-sm font-medium transition-colors outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button 
              type="submit"
              disabled={isSearching}
              className="px-6 py-4 bg-foreground text-background font-bold rounded-2xl hover:bg-foreground/90 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </button>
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

          {/* Users Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(user => {
              const isMe = user.id === currentUser.id;
              const followingUser = isFollowing(user.id);

              return (
                <div 
                  key={user.id} 
                  onClick={() => setProfilePanelUserId(user.id)}
                  className="bg-card border border-border hover:border-foreground/20 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group flex flex-col cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center font-bold text-foreground shrink-0 overflow-hidden ring-2 ring-background">
                      {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0).toUpperCase()}
                    </div>
                    {isMe ? (
                      <span className="text-[11px] font-bold uppercase tracking-wider bg-foreground/10 text-foreground px-2.5 py-1 rounded-full">
                        You
                      </span>
                    ) : followingUser ? (
                      <span className="text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <UserCheck className="w-3 h-3" /> Following
                      </span>
                    ) : null}
                  </div>
                  
                  <div className="mb-4 flex-1">
                    <h3 className="font-bold text-foreground text-lg truncate flex items-center gap-2">
                      {user.name}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">{user.institution || "Flub Member"}</p>
                    <p className="text-sm mt-2 text-foreground/80 line-clamp-2 leading-relaxed">
                      {user.bio || "No bio provided."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mt-auto" onClick={(e) => e.stopPropagation()}>
                    {isMe ? (
                      <button 
                        onClick={() => setUserSettingsOpen(true)} 
                        className="flex-1 py-2 rounded-xl text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground transition-colors"
                      >
                        Edit Profile
                      </button>
                    ) : (
                      <>
                        {followingUser ? (
                          <button 
                            onClick={() => unfollowUser(currentUser.id, user.id)} 
                            className="flex-1 py-2 rounded-xl text-xs font-semibold bg-muted hover:bg-red-500/10 hover:text-red-500 text-foreground transition-colors flex items-center justify-center gap-2"
                          >
                            <UserMinus className="w-4 h-4" /> Unfollow
                          </button>
                        ) : (
                          <button 
                            onClick={() => followUser(currentUser.id, user.id)} 
                            className="flex-1 py-2 rounded-xl text-xs font-semibold bg-foreground hover:bg-foreground/90 text-background transition-colors flex items-center justify-center gap-2"
                          >
                            <UserPlus className="w-4 h-4" /> Follow
                          </button>
                        )}
                        <button 
                          onClick={(e) => handleMessage(user.id, e)} 
                          title="Send Direct Message" 
                          className="w-10 h-10 rounded-xl bg-muted hover:bg-accent text-foreground flex items-center justify-center transition-colors shrink-0"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button 
                      onClick={() => setProfilePanelUserId(user.id)}
                      title="View Full Profile"
                      className="px-3 py-2 rounded-xl bg-muted hover:bg-accent text-foreground text-xs font-medium transition-colors shrink-0"
                    >
                      Profile
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {users.length === 0 && (
            <div className="text-center py-20">
              <Compass className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground">No users found</h3>
              <p className="text-muted-foreground text-sm mt-2">
                {searchedQuery 
                  ? `No user found matching "${searchedQuery}". Try another username or display name.`
                  : "No users registered yet."}
              </p>
              {searchedQuery && (
                <button 
                  onClick={handleClear}
                  className="mt-4 px-4 py-2 bg-muted text-foreground text-xs font-semibold rounded-xl hover:bg-muted/80 transition-colors"
                >
                  Show all users
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
