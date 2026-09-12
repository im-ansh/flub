"use client";

import { useAppStore } from "@/store/app-store";
import { Users, Search, UserPlus, UserMinus, MessageSquare, Compass } from "lucide-react";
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
    openDM
  } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState("");

  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (currentUser.id && currentUser.id !== "pending") {
      fetchFollowers(currentUser.id);
      fetchFollowing(currentUser.id);
    }
  }, [currentUser.id, fetchFollowers, fetchFollowing]);

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    setHasSearched(true);
    fetchDiscoverUsers(searchQuery);
  };
  
  const filteredUsers = discoverUsers.filter(u => u.id !== currentUser.id);

  const isFollowing = (targetId: string) => {
    return following.some(f => f.id === targetId);
  };

  const handleMessage = async (targetId: string) => {
    try {
      await openDM(targetId);
    } catch (e: any) {
      alert(e.message || "Cannot message this user due to privacy settings.");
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
            <p className="text-muted-foreground">Search for users and grow your network.</p>
          </div>

          {/* Search Bar */}
          <div className="flex gap-2 mb-8">
            <div className="relative group flex-1">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors" />
              <input 
                type="text" 
                placeholder="Search by name..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full bg-card border-2 border-border focus:border-foreground/20 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium transition-colors outline-none"
              />
            </div>
            <button 
              onClick={handleSearch}
              className="px-6 py-4 bg-foreground text-background font-bold rounded-2xl hover:bg-foreground/90 transition-colors"
            >
              Search
            </button>
          </div>

          {/* Users Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map(user => {
              const followingUser = isFollowing(user.id);

              return (
                <div key={user.id} className="bg-card border border-border hover:border-foreground/20 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center font-bold text-foreground shrink-0 overflow-hidden ring-2 ring-background">
                      {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  
                  <div className="mb-4 flex-1">
                    <h3 className="font-bold text-foreground text-lg truncate">{user.name}</h3>
                    <p className="text-xs text-muted-foreground truncate">{user.institution || "Mysterious User"}</p>
                    <p className="text-sm mt-2 text-foreground/80 line-clamp-2 leading-relaxed">
                      {user.bio || "No bio provided."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mt-auto">
                    {followingUser ? (
                      <button onClick={() => unfollowUser(currentUser.id, user.id)} className="flex-1 py-2 rounded-xl text-xs font-semibold bg-muted hover:bg-red-500/10 hover:text-red-500 text-foreground transition-colors flex items-center justify-center gap-2">
                        <UserMinus className="w-4 h-4" /> Unfollow
                      </button>
                    ) : (
                      <button onClick={() => followUser(currentUser.id, user.id)} className="flex-1 py-2 rounded-xl text-xs font-semibold bg-foreground hover:bg-foreground/90 text-background transition-colors flex items-center justify-center gap-2">
                        <UserPlus className="w-4 h-4" /> Follow
                      </button>
                    )}
                    <button onClick={() => handleMessage(user.id)} title="Message" className="w-10 h-10 rounded-xl bg-muted hover:bg-accent text-foreground flex items-center justify-center transition-colors shrink-0">
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredUsers.length === 0 && hasSearched && (
            <div className="text-center py-20">
              <Compass className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground">No users found</h3>
              <p className="text-muted-foreground text-sm mt-2">Try searching for something else.</p>
            </div>
          )}
          {filteredUsers.length === 0 && !hasSearched && (
            <div className="text-center py-20">
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground">Search for users</h3>
              <p className="text-muted-foreground text-sm mt-2">Enter a name above to find and connect with people.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
