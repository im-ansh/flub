"use client";

import { useAppStore } from "@/store/app-store";
import { X, User, MapPin, Link2, Calendar, Building, Users, UserPlus, UserMinus, MessageSquare, Clock, UserCheck, Code, MessageCircle, Briefcase, Camera, Settings, AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

export function UserProfilePanel() {
  const { 
    profilePanelUserId, 
    setProfilePanelUserId, 
    currentUser, 
    following, 
    followUser, 
    unfollowUser, 
    openDM,
    setUserSettingsOpen
  } = useAppStore();
  
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [reportReason, setReportReason] = useState("abusive");
  const [reportDetails, setReportDetails] = useState("");
  const [reportStatus, setReportStatus] = useState("");


  useEffect(() => {
    if (!profilePanelUserId) {
      setUserProfile(null);
      return;
    }

    setLoading(true);
    fetch(`${API_URL}/api/users/${profilePanelUserId}`)
      .then(r => r.json())
      .then(data => {
        if (!data.error) {
           if (typeof data.social_links === 'string') {
             try {
               data.social_links = JSON.parse(data.social_links);
             } catch (e) {
               data.social_links = {};
             }
           }
           setUserProfile(data);
        } else {
           setUserProfile(null);
        }
      })
      .catch(() => setUserProfile(null))
      .finally(() => setLoading(false));
  }, [profilePanelUserId, currentUser, following]);

  if (!profilePanelUserId) return null;

  const isMe = currentUser.id === profilePanelUserId;
  const followingRecord = following.find(f => f.id === profilePanelUserId);
  const isFollowing = !!followingRecord && followingRecord.follow_status === 'accepted';
  const isRequested = !!followingRecord && followingRecord.follow_status === 'pending';

  
  const handleReportUser = async () => {
    try {
      setReportStatus("Reporting...");
      const res = await fetch(`${API_URL}/api/users/${profilePanelUserId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporter_id: currentUser.id,
          reason: reportReason,
          details: reportDetails
        })
      });
      const data = await res.json();
      if (data.success) {
        setReportStatus(data.suspended ? "User suspended." : "Reported.");
        if (data.suspended && userProfile) {
          setUserProfile({ ...userProfile, is_suspended: true });
        }
      } else {
        setReportStatus(data.error || "Failed.");
      }
    } catch (err: any) {
      setReportStatus(err.message || "Failed.");
    }
  };
const handleMessage = async () => {
    try {
      await openDM(profilePanelUserId);
    } catch (err: any) {
      alert(err.message || "Cannot message this user due to privacy settings.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 md:static md:w-80 md:inset-auto bg-background md:border-l md:border-border flex flex-col h-full animate-in slide-in-from-right md:animate-fade-slide-right shrink-0 shadow-2xl md:shadow-none">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0 bg-background/50 backdrop-blur-sm">
        <h2 className="font-semibold text-sm text-foreground">Profile</h2>
        <button onClick={() => setProfilePanelUserId(null)} className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-6 h-6 border-2 border-muted-foreground border-t-foreground rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center text-center">
              <div 
                className={`relative mb-4 ${isMe ? "cursor-pointer group" : ""}`}
                onClick={() => isMe && setUserSettingsOpen(true)}
                title={isMe ? "Click to edit profile" : undefined}
              >
                {userProfile?.avatar ? (
                  <img src={userProfile.avatar} alt="Avatar" loading="lazy" decoding="async" className="w-24 h-24 rounded-full object-cover border border-border shadow-sm group-hover:opacity-80 transition-opacity" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border border-border shadow-sm group-hover:border-foreground/30 transition-colors">
                    <span className="text-3xl font-bold text-foreground/80">{userProfile?.name?.charAt(0)?.toUpperCase()}</span>
                  </div>
                )}
                {isMe && (
                  <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                )}
                <div className={`absolute bottom-0 right-1 w-5 h-5 rounded-full border-2 border-background shadow-sm ${
                  userProfile?.status === "online" ? "bg-emerald-500" :
                  userProfile?.status === "idle" ? "bg-amber-500" :
                  userProfile?.status === "dnd" ? "bg-rose-500" : "bg-neutral-500"
                }`} />
              </div>
              
              <h1 className="font-bold text-xl text-foreground flex items-center justify-center gap-2">
                {userProfile?.name}
              </h1>
              <p className="text-xs text-muted-foreground mt-1 font-medium">@{userProfile?.name?.toLowerCase().replace(/\s+/g, '')}</p>
              {(userProfile?.custom_status_text || userProfile?.custom_status_emoji) && (
                <div className="mt-3 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-muted/50 rounded-full border border-border/50 max-w-full">
                  {userProfile?.custom_status_emoji && <span className="text-sm shrink-0">{userProfile.custom_status_emoji}</span>}
                  {userProfile?.custom_status_text && <span className="text-xs font-medium text-foreground truncate">{userProfile.custom_status_text}</span>}
                </div>
              )}
              
              {isMe ? (
                <div className="flex gap-2 w-full mt-6">
                  <button 
                    onClick={() => setUserSettingsOpen(true)}
                    className="flex-1 py-2 rounded-md text-xs font-semibold bg-foreground text-background hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Settings className="w-4 h-4" /> Edit Profile
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 w-full mt-6">
                  {isFollowing ? (
                    <button 
                      onClick={() => unfollowUser(currentUser.id, profilePanelUserId)}
                      className="flex-1 py-2 rounded-md text-xs font-semibold border border-border hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-foreground transition-all flex items-center justify-center gap-2"
                    >
                      <UserCheck className="w-4 h-4" /> Following
                    </button>
                  ) : isRequested ? (
                    <button 
                      onClick={() => unfollowUser(currentUser.id, profilePanelUserId)}
                      className="flex-1 py-2 rounded-md text-xs font-semibold border border-border bg-muted/50 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-muted-foreground transition-all flex items-center justify-center gap-2"
                    >
                      <Clock className="w-4 h-4" /> Requested
                    </button>
                  ) : (
                    <button 
                      onClick={() => followUser(currentUser.id, profilePanelUserId)}
                      className="flex-1 py-2 rounded-md text-xs font-semibold bg-foreground text-background hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <UserPlus className="w-4 h-4" /> Follow
                    </button>
                  )}
                  <button 
                    onClick={handleMessage}
                    className="w-10 h-10 rounded-md border border-border flex items-center justify-center hover:bg-muted text-foreground transition-all shrink-0"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={() => setIsReporting(true)}
                    className="w-10 h-10 rounded-md border border-red-500/30 flex items-center justify-center hover:bg-red-500/10 text-red-500 transition-all shrink-0"
                    title="Report User"
                  >
                    <AlertTriangle className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            
              {userProfile?.is_suspended && (
                <div className="mt-4 w-full p-3 bg-red-500/10 border border-red-500/30 rounded-md text-red-500 text-xs font-semibold flex items-center justify-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  This account has been suspended.
                </div>
              )}
              {isReporting && (
                <div className="mt-4 w-full p-4 bg-muted/30 border border-border rounded-md text-left">
                  <h4 className="text-xs font-bold text-foreground mb-2">Report User</h4>
                  <select 
                    value={reportReason} 
                    onChange={e => setReportReason(e.target.value)}
                    className="w-full bg-background border border-border rounded p-2 text-xs text-foreground mb-2 focus:outline-none"
                  >
                    <option value="abusive">Abusive Language / Slurs</option>
                    <option value="bullying">Bullying</option>
                    <option value="racism">Racism</option>
                    <option value="spam">Spam</option>
                  </select>
                  <textarea 
                    value={reportDetails}
                    onChange={e => setReportDetails(e.target.value)}
                    placeholder="Additional details (optional)"
                    className="w-full bg-background border border-border rounded p-2 text-xs text-foreground mb-2 focus:outline-none min-h-[60px]"
                  />
                  <div className="flex items-center gap-2">
                    <button onClick={handleReportUser} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-1.5 rounded text-xs font-semibold transition-colors">Submit Report</button>
                    <button onClick={() => { setIsReporting(false); setReportStatus(""); }} className="flex-1 bg-muted hover:bg-muted/80 text-foreground py-1.5 rounded text-xs font-semibold transition-colors">Cancel</button>
                  </div>
                  {reportStatus && <p className="text-[10px] mt-2 text-red-400 text-center font-medium">{reportStatus}</p>}
                </div>
              )}
<div className="flex justify-center gap-6 mt-6 py-4 border-y border-border/50">
              <div className="text-center">
                <span className="block font-bold text-lg text-foreground">{userProfile?.followers_count || 0}</span>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground">Followers</span>
              </div>
              <div className="w-px bg-border/50" />
              <div className="text-center">
                <span className="block font-bold text-lg text-foreground">{userProfile?.following_count || 0}</span>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground">Following</span>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              {userProfile?.bio && (
                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3">About</h3>
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                    {userProfile.bio}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Details</h3>
                {userProfile?.institution && (
                  <div className="flex items-center gap-3 text-sm text-foreground/80">
                    <Building className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="truncate">{userProfile.institution}</span>
                  </div>
                )}
                {userProfile?.website && (
                  <div className="flex items-center gap-3 text-sm text-foreground/80">
                    <Link2 className="w-4 h-4 text-muted-foreground shrink-0" />
                    <a href={userProfile.website.startsWith('http') ? userProfile.website : `https://${userProfile.website}`} target="_blank" rel="noopener noreferrer" className="truncate hover:underline text-emerald-400">
                      {userProfile.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm text-foreground/80">
                  <Calendar className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span>Joined recently</span>
                </div>
              </div>

              {userProfile?.social_links && Object.keys(userProfile.social_links).length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Social</h3>
                  <div className="flex gap-3">
                    {userProfile.social_links.twitter && (
                      <a href={userProfile.social_links.twitter} target="_blank" rel="noopener noreferrer" className="p-2 rounded-md bg-muted/50 border border-border/50 hover:bg-muted text-foreground transition-colors" title="Twitter/X">
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    )}
                    {userProfile.social_links.github && (
                      <a href={userProfile.social_links.github} target="_blank" rel="noopener noreferrer" className="p-2 rounded-md bg-muted/50 border border-border/50 hover:bg-muted text-foreground transition-colors" title="GitHub">
                        <Code className="w-4 h-4" />
                      </a>
                    )}
                    {userProfile.social_links.linkedin && (
                      <a href={userProfile.social_links.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 rounded-md bg-muted/50 border border-border/50 hover:bg-muted text-foreground transition-colors" title="LinkedIn">
                        <Briefcase className="w-4 h-4" />
                      </a>
                    )}
                    {userProfile.social_links.instagram && (
                      <a href={userProfile.social_links.instagram} target="_blank" rel="noopener noreferrer" className="p-2 rounded-md bg-muted/50 border border-border/50 hover:bg-muted text-foreground transition-colors" title="Instagram">
                        <Camera className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
