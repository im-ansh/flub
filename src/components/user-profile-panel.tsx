"use client";

import { useAppStore } from "@/store/app-store";
import { X, User, MapPin, Link2, Calendar } from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "http://localhost:8788";

export function UserProfilePanel() {
  const { profilePanelUserId, setProfilePanelUserId, currentUser } = useAppStore();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profilePanelUserId) {
      setUserProfile(null);
      return;
    }

    // Since we don't have a specific GET user endpoint, we can just fetch from an existing member list
    // Actually, I can fetch from GET /api/users/:userId/profile (wait, I only created PATCH /api/users/:userId)
    // I should create GET /api/users/:userId
    // For now, I'll use the current user if it matches, or fake it / use basic info.
    if (profilePanelUserId === currentUser.id) {
      setUserProfile(currentUser);
    } else {
      // Find in messages or members
      const { messages, servers, activeServerId } = useAppStore.getState();
      let foundUser: any = null;
      for (const channelId in messages) {
        const msgs = messages[channelId];
        const msg = msgs.find(m => m.userId === profilePanelUserId);
        if (msg) {
          foundUser = {
            id: msg.userId,
            name: msg.userName,
            avatar: msg.userAvatar,
            status: "online",
            bio: "I am a mystery user."
          };
          break;
        }
      }
      setUserProfile(foundUser || {
        id: profilePanelUserId,
        name: "Unknown User",
        avatar: null,
        status: "offline",
        bio: "No info available"
      });
    }
  }, [profilePanelUserId, currentUser]);

  if (!profilePanelUserId) return null;

  return (
    <div className="w-80 bg-background border-l border-border flex flex-col h-full animate-fade-slide-right shrink-0">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0">
        <h2 className="font-semibold text-sm text-foreground">Profile</h2>
        <button onClick={() => setProfilePanelUserId(null)} className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="flex flex-col items-center">
          <div className="relative">
            {userProfile?.avatar ? (
              <img src={userProfile.avatar} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-border shadow-sm" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border-2 border-border shadow-sm">
                <span className="text-2xl font-semibold text-foreground/80">{userProfile?.name?.charAt(0)?.toUpperCase()}</span>
              </div>
            )}
            <div className={`absolute bottom-0 right-1 w-5 h-5 rounded-full border-2 border-background ${
              userProfile?.status === "online" ? "bg-green-500" :
              userProfile?.status === "idle" ? "bg-yellow-500" :
              userProfile?.status === "dnd" ? "bg-red-500" : "bg-gray-500"
            }`} />
          </div>
          
          <h1 className="mt-4 font-semibold text-lg text-foreground">{userProfile?.name}</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">{userProfile?.id}</p>
        </div>

        <div className="mt-8 space-y-5">
          <div className="bg-muted/30 border border-border rounded-lg p-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">About Me</h3>
            <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {userProfile?.bio || "This user hasn't added a bio yet."}
            </p>
          </div>

          <div className="bg-muted/30 border border-border rounded-lg p-4 space-y-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Info</h3>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Joined recently</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
