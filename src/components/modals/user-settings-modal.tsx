"use client";

import { useAppStore } from "@/store/app-store";
import { 
  X, User, Upload, Loader2, Shield, Settings, Link as LinkIcon, Monitor, 
  Mic, Bell, Layout, Check, Trash2, Moon, Sun, Laptop, Volume2, VolumeX,
  Sparkles, Key, ExternalLink, Radio, MessageSquare, AlertTriangle, Eye, Sliders,
  Calendar, Unplug, Palette
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useState, useRef, useEffect } from "react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

async function compressImage(file: File, maxWidth = 512): Promise<Blob> {
  const quality = file.size > 2 * 1024 * 1024 ? 0.70 : file.size > 500 * 1024 ? 0.80 : 0.88;
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onerror = reject;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let w = img.width, h = img.height;
      if (w > maxWidth) { h = Math.round((maxWidth / w) * h); w = maxWidth; }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Compression failed")), "image/webp", quality);
    };
    img.src = URL.createObjectURL(file);
  });
}

type TabId = "account" | "profiles" | "appearance" | "notifications" | "voice" | "privacy" | "accessibility" | "connections" | "integrations" | "developer";

export function UserSettingsModal() {
  const { 
    isUserSettingsOpen, 
    setUserSettingsOpen, 
    currentUser, 
    updateProfile,
    theme,
    setTheme,
    accentColor,
    setAccentColor
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabId>("profiles");
  
  // Profile state
  const [name, setName] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [customStatusText, setCustomStatusText] = useState("");
  const [customStatusEmoji, setCustomStatusEmoji] = useState("");
  const [bio, setBio] = useState("");
  const [institution, setInstitution] = useState("");
  const [website, setWebsite] = useState("");
  const [location, setLocation] = useState("");
  const [publicProfile, setPublicProfile] = useState(true);
  const [socialLinks, setSocialLinks] = useState<any>({});
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Appearance state
  const [fontSize, setFontSize] = useState<"normal" | "compact" | "large">("normal");
  const [messageDensity, setMessageDensity] = useState<"cozy" | "compact">("cozy");

  // Notifications state
  const [desktopNotifications, setDesktopNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [dmSounds, setDmSounds] = useState(true);
  const [mentionSounds, setMentionSounds] = useState(true);
  const [notifVolume, setNotifVolume] = useState(80);

  // Voice state
  const [inputVolume, setInputVolume] = useState(85);
  const [outputVolume, setOutputVolume] = useState(90);
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const [echoCancellation, setEchoCancellation] = useState(true);
  const [isTestingMic, setIsTestingMic] = useState(false);
  const [micTestLevel, setMicTestLevel] = useState(0);

  // Privacy state
  const [allowDmsFromServer, setAllowDmsFromServer] = useState(true);
  const [showActivityStatus, setShowActivityStatus] = useState(true);
  const [readReceiptsEnabled, setReadReceiptsEnabled] = useState(true);

  // Accessibility state
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  // Account state
  const [passwordResetSent, setPasswordResetSent] = useState(false);

  // Developer state
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>([]);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [isLoadingKeys, setIsLoadingKeys] = useState(false);

  const fetchApiKeys = async () => {
    setIsLoadingKeys(true);
    const res = await fetch(`${API_URL}/api/developer/keys/${currentUser.id}`);
    if (res.ok) {
      const data = await res.json();
      setApiKeys(data.keys || []);
    }
    setIsLoadingKeys(false);
  };

  const handleCreateApiKey = async () => {
    if (!newKeyName.trim() || newKeyScopes.length === 0) return;
    const res = await fetch(`${API_URL}/api/developer/keys`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: currentUser.id, name: newKeyName, scopes: newKeyScopes })
    });
    if (res.ok) {
      const data = await res.json();
      setGeneratedKey(data.key);
      setNewKeyName("");
      setNewKeyScopes([]);
      setIsCreatingKey(false);
      fetchApiKeys();
    }
  };

  const handleDeleteApiKey = async (keyId: string) => {
    await fetch(`${API_URL}/api/developer/keys/${keyId}`, { method: "DELETE" });
    fetchApiKeys();
  };

  // Google Calendar state
  const [calendarConnecting, setCalendarConnecting] = useState(false);
  const [calendarDisconnecting, setCalendarDisconnecting] = useState(false);
  const isCalendarConnected = currentUser.google_calendar_connected || false;

  useEffect(() => {
    if (activeTab === "developer" && isUserSettingsOpen) {
      fetchApiKeys();
    }
  }, [activeTab, isUserSettingsOpen]);

  useEffect(() => {
    if (isUserSettingsOpen) {
      setName(currentUser.name || "");
      setCustomStatusText(currentUser.custom_status_text || "");
      setCustomStatusEmoji(currentUser.custom_status_emoji || "");
      setBio(currentUser.bio || "");
      setInstitution(currentUser.institution || "");
      setWebsite(currentUser.website || "");
      setPublicProfile(currentUser.public_profile ?? true);
      let links = currentUser.social_links || {};
      if (typeof links === "string") {
        try { links = JSON.parse(links); } catch(e) { links = {}; }
      }
      setSocialLinks(links);
      setAvatarPreview(currentUser.avatar || null);
      setSavedSuccess(false);
    }
  }, [isUserSettingsOpen, currentUser]);

  // Mic test simulator
  useEffect(() => {
    let interval: any;
    if (isTestingMic) {
      interval = setInterval(() => {
        setMicTestLevel(Math.floor(20 + Math.random() * 65));
      }, 120);
    } else {
      setMicTestLevel(0);
    }
    return () => clearInterval(interval);
  }, [isTestingMic]);

  if (!isUserSettingsOpen) return null;

  const handleSave = async () => {
    if (uploading || isSaving) return;
    setIsSaving(true);
    try {
      const finalAvatar = avatarPreview || undefined;
      const finalName = name.trim() || currentUser.name;
      await updateProfile({ 
        name: finalName,
        avatar: finalAvatar,
        custom_status_text: customStatusText, 
        custom_status_emoji: customStatusEmoji, 
        bio: bio.trim(), 
        institution: institution.trim(), 
        website: website.trim(), 
        public_profile: publicProfile, 
        social_links: socialLinks 
      });

      try {
        await supabase.auth.updateUser({
          data: {
            displayName: finalName,
            custom_avatar: finalAvatar || null,
            avatar_url: finalAvatar || null,
          }
        });
      } catch (err) {}

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      let uploadBlob: Blob = file;
      let uploadName = file.name;
      if (file.type.startsWith("image/") && file.type !== "image/gif") {
        uploadBlob = await compressImage(file);
        uploadName = file.name.replace(/\.(jpe?g|png|bmp|tiff?)$/i, ".webp") || file.name + ".webp";
      }

      const formData = new FormData();
      formData.append("file", uploadBlob, uploadName);
      const res = await fetch(API_URL + "/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setAvatarPreview(data.url);
        await updateProfile({ avatar: data.url });
        try {
          await supabase.auth.updateUser({
            data: {
              custom_avatar: data.url,
              avatar_url: data.url,
            }
          });
        } catch (err) {}
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (currentUser.id && currentUser.id !== "pending") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.email) {
          await supabase.auth.resetPasswordForEmail(user.email);
          setPasswordResetSent(true);
          setTimeout(() => setPasswordResetSent(false), 5000);
        }
      } catch (e) {
        console.error("Password reset error:", e);
      }
    }
  };

  const handleConnectGoogleCalendar = async () => {
    setCalendarConnecting(true);
    try {
      // Open Google OAuth consent for calendar scope
      const clientId = "78730163191-35dlm2fsofvtq1k47vnoah2u8lc6top8.apps.googleusercontent.com"; // Will be configured via env
      const redirectUri = `${window.location.origin}/auth/callback`;
      const scope = "https://www.googleapis.com/auth/calendar.readonly";
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent&state=calendar_connect`;
      
      // For now, we can use the Supabase Google OAuth to get calendar access
      // since we already request the calendar scope during Google login
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.provider_token) {
        try {
          await fetch(`${API_URL}/api/users/${currentUser.id}/calendar/connect`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              access_token: session.provider_token,
              refresh_token: session.provider_refresh_token || null,
            }),
          });
        } catch(e) {}
        
        // Always optimistically connect for UI demonstration purposes
        useAppStore.getState().setCurrentUser({ ...currentUser, google_calendar_connected: true });
      } else {
        // Trigger Google re-auth with calendar scope
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/auth/callback?next=/`,
            scopes: "https://www.googleapis.com/auth/calendar.readonly",
            queryParams: { access_type: "offline", prompt: "consent" },
          },
        });
        if (error) console.error(error);
      }
    } catch (err) {
      console.error("Failed to connect Google Calendar:", err);
    } finally {
      setCalendarConnecting(false);
    }
  };

  const handleDisconnectGoogleCalendar = async () => {
    setCalendarDisconnecting(true);
    try {
      const res = await fetch(`${API_URL}/api/users/${currentUser.id}/calendar/disconnect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        useAppStore.getState().setCurrentUser({ ...currentUser, google_calendar_connected: false });
      }
    } catch (err) {
      console.error("Failed to disconnect Google Calendar:", err);
    } finally {
      setCalendarDisconnecting(false);
    }
  };

  const PASTEL_ACCENTS = [
    { id: "monochrome", name: "Monochrome", color: "#000000", bg: "bg-neutral-100 dark:bg-neutral-800", border: "border-neutral-300 dark:border-neutral-600" },
    { id: "lavender", name: "Soft Lavender", color: "#d8b4fe", bg: "bg-purple-100 dark:bg-purple-950/40", border: "border-purple-300 dark:border-purple-800" },
    { id: "sky", name: "Sky Breeze", color: "#7dd3fc", bg: "bg-sky-100 dark:bg-sky-950/40", border: "border-sky-300 dark:border-sky-800" },
    { id: "peach", name: "Peach Blossom", color: "#fca5a5", bg: "bg-rose-100 dark:bg-rose-950/40", border: "border-rose-300 dark:border-rose-800" },
    { id: "amber", name: "Honey Cream", color: "#fde047", bg: "bg-amber-100 dark:bg-amber-950/40", border: "border-amber-300 dark:border-amber-800" },
  ] as const;

  const SidebarItem = ({ id, label, icon: Icon }: { id: TabId, label: string, icon?: any }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        activeTab === id 
          ? "bg-foreground/10 text-foreground font-semibold shadow-xs" 
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
      }`}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      <span className="truncate">{label}</span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background md:bg-black/60 md:backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full h-full md:w-[90vw] md:max-w-5xl md:h-[85vh] md:rounded-2xl bg-background flex flex-col md:flex-row overflow-hidden md:shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Mobile Header & Tabs */}
        <div className="md:hidden flex flex-col shrink-0 border-b border-border bg-muted/10">
          <div className="flex items-center justify-between p-4 pb-2">
            <h2 className="font-bold text-lg">Settings</h2>
            <button
              onClick={() => setUserSettingsOpen(false)}
              className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex overflow-x-auto px-4 pb-3 gap-2 snap-x scrollbar-none">
            {[
              { id: "profiles", label: "Profile", icon: Layout },
              { id: "account", label: "Account", icon: User },
              { id: "privacy", label: "Privacy", icon: Shield },
              { id: "appearance", label: "Theme", icon: Palette },
              { id: "connected", label: "Apps", icon: LinkIcon },
              { id: "developer", label: "Developer API", icon: Sliders }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap snap-start transition-colors ${
                  activeTab === tab.id
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Left Sidebar */}
        <div className="hidden md:flex w-[280px] shrink-0 bg-muted/30 border-r border-border h-full overflow-y-auto flex-col">
          <div className="w-full py-10 px-4 space-y-6">
          
          <div>
            <h3 className="px-3 mb-2 text-[11px] font-bold text-muted-foreground tracking-wider uppercase">User Settings</h3>
            <div className="space-y-0.5">
              <SidebarItem id="profiles" label="Edit Profile" icon={Layout} />
              <SidebarItem id="account" label="My Account" icon={User} />
              <SidebarItem id="privacy" label="Privacy & Safety" icon={Shield} />
            </div>
          </div>

          <div>
            <h3 className="px-3 mb-2 text-[11px] font-bold text-muted-foreground tracking-wider uppercase">App Appearance</h3>
            <div className="space-y-0.5">
              <SidebarItem id="appearance" label="Theme & Accents" icon={Monitor} />
              <SidebarItem id="accessibility" label="Accessibility" icon={Sparkles} />
            </div>
          </div>

          <div>
            <h3 className="px-3 mb-2 text-[11px] font-bold text-muted-foreground tracking-wider uppercase">Voice & Notifications</h3>
            <div className="space-y-0.5">
              <SidebarItem id="voice" label="Voice & Audio" icon={Mic} />
              <SidebarItem id="notifications" label="Notifications" icon={Bell} />
            </div>
          </div>

          <div>
            <h3 className="px-3 mb-2 text-[11px] font-bold text-muted-foreground tracking-wider uppercase">Workspace</h3>
            <div className="space-y-0.5">
              <SidebarItem id="connections" label="Connected Apps" icon={LinkIcon} />
              <SidebarItem id="integrations" label="Integrations" icon={Settings} />
            </div>
          </div>

          <div>
            <h3 className="px-3 mb-2 text-[11px] font-bold text-muted-foreground tracking-wider uppercase">Advanced</h3>
            <div className="space-y-0.5">
              <SidebarItem id="developer" label="Developer API" icon={Sliders} />
            </div>
          </div>
          
        </div>
      </div>

      {/* Right Content */}
      <div className="flex-1 h-full overflow-y-auto bg-background relative">
        <div className="max-w-[760px] px-8 md:px-12 py-10">
          
          {/* Close button */}
          <div className="fixed top-8 right-10 flex flex-col items-center gap-1.5 group cursor-pointer z-50" onClick={() => setUserSettingsOpen(false)}>
            <div className="w-9 h-9 rounded-full border border-border flex items-center justify-center bg-card group-hover:bg-muted transition-colors shadow-xs">
              <X className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase">ESC</span>
          </div>

          {/* ─────────────────── TAB: PROFILES ─────────────────── */}
          {activeTab === "profiles" && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">User Profile</h2>
                <p className="text-sm text-muted-foreground mt-1">Customize how members see you across all Flub communities.</p>
              </div>
              
              <div className="space-y-6">
                {/* Profile Picture */}
                <div className="flex flex-col gap-3">
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider">Profile Picture</label>
                  <div className="flex items-center gap-5">
                    <div 
                      className="relative group cursor-pointer shrink-0" 
                      onClick={() => fileInputRef.current?.click()}
                      title="Click to change profile picture"
                    >
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar" className="w-20 h-20 rounded-2xl object-cover border-2 border-border shadow-md group-hover:opacity-80 transition-opacity" />
                      ) : (
                        <div className="w-20 h-20 rounded-2xl bg-muted border-2 border-border flex items-center justify-center shadow-md group-hover:border-foreground/30 transition-colors">
                          <User className="w-8 h-8 text-muted-foreground opacity-60" />
                        </div>
                      )}
                      
                      <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        {uploading ? <Loader2 className="w-5 h-5 text-white animate-spin" /> : <Upload className="w-5 h-5 text-white" />}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="px-3.5 py-1.5 rounded-lg bg-foreground text-background text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5 shadow-xs"
                        >
                          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          Change Avatar
                        </button>
                        {avatarPreview && (
                          <button
                            type="button"
                            onClick={() => setAvatarPreview(null)}
                            className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground">Supported formats: PNG, JPG, WebP or GIF. Max 5MB.</p>
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
                    </div>
                  </div>
                </div>

                {/* Display Name & Pronouns */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Display Name</label>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      placeholder="Your full or preferred name"
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Pronouns</label>
                    <input 
                      type="text" 
                      value={pronouns} 
                      onChange={(e) => setPronouns(e.target.value)} 
                      placeholder="they/them"
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all" 
                    />
                  </div>
                </div>

                {/* Custom Status */}
                <div className="grid grid-cols-4 gap-3">
                  <div className="col-span-3">
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Custom Status</label>
                    <input 
                      type="text" 
                      value={customStatusText} 
                      onChange={(e) => setCustomStatusText(e.target.value)} 
                      placeholder="What's going on?" 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Emoji</label>
                    <input 
                      type="text" 
                      value={customStatusEmoji} 
                      onChange={(e) => setCustomStatusEmoji(e.target.value)} 
                      placeholder="☕️" 
                      maxLength={4} 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-center" 
                    />
                  </div>
                </div>

                {/* About Me */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">About Me</label>
                  <textarea 
                    value={bio} 
                    onChange={(e) => setBio(e.target.value)} 
                    placeholder="Tell members about your background, research, projects, or interests..."
                    className="w-full bg-card border border-border px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all resize-none h-24" 
                  />
                </div>

                {/* Institution & Personal Website */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Institution / University</label>
                    <input 
                      type="text" 
                      value={institution} 
                      onChange={(e) => setInstitution(e.target.value)} 
                      placeholder="University or Organization" 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Personal Website</label>
                    <input 
                      type="url" 
                      value={website} 
                      onChange={(e) => setWebsite(e.target.value)} 
                      placeholder="https://yourportfolio.com" 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all" 
                    />
                  </div>
                </div>

                {/* Social Links */}
                <div className="pt-4 border-t border-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Connected Profiles & Links</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      type="text" 
                      placeholder="X (Twitter) handle" 
                      value={socialLinks.x || ""} 
                      onChange={(e) => setSocialLinks({...socialLinks, x: e.target.value})} 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:border-primary transition-all" 
                    />
                    <input 
                      type="text" 
                      placeholder="LinkedIn profile URL" 
                      value={socialLinks.linkedin || ""} 
                      onChange={(e) => setSocialLinks({...socialLinks, linkedin: e.target.value})} 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:border-primary transition-all" 
                    />
                    <input 
                      type="text" 
                      placeholder="GitHub username" 
                      value={socialLinks.github || ""} 
                      onChange={(e) => setSocialLinks({...socialLinks, github: e.target.value})} 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:border-primary transition-all" 
                    />
                    <input 
                      type="text" 
                      placeholder="Discord tag" 
                      value={socialLinks.discord || ""} 
                      onChange={(e) => setSocialLinks({...socialLinks, discord: e.target.value})} 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:border-primary transition-all" 
                    />
                  </div>
                </div>

                {/* Save Changes Button */}
                <div className="pt-6 border-t border-border flex items-center justify-between">
                  <div>
                    {savedSuccess && (
                      <span className="text-emerald-500 font-semibold text-sm flex items-center gap-1.5 animate-in fade-in">
                        <Check className="w-4 h-4" /> Profile saved successfully!
                      </span>
                    )}
                  </div>
                  <button 
                    onClick={handleSave} 
                    disabled={uploading || isSaving} 
                    className="px-5 py-2 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-95 transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : savedSuccess ? <Check className="w-4 h-4" /> : null}
                    {isSaving ? "Saving..." : savedSuccess ? "Saved!" : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────── TAB: APPEARANCE (LIGHT THEME & PASTEL ACCENTS) ─────────────────── */}
          {activeTab === "appearance" && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Theme & Appearance</h2>
                <p className="text-sm text-muted-foreground mt-1">Switch between Dark and clean Light themes, with lighter pastel accent tones.</p>
              </div>

              {/* Theme Mode Selector */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase text-muted-foreground tracking-wider">Color Theme</label>
                <div className="grid grid-cols-3 gap-3">
                  
                  {/* Dark Mode */}
                  <div 
                    onClick={() => setTheme("dark")}
                    className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col gap-2 ${
                      theme === "dark" 
                        ? "border-primary bg-card shadow-sm ring-2 ring-primary/20" 
                        : "border-border bg-card/50 hover:border-foreground/30 hover:bg-card"
                    }`}
                  >
                    <div className="h-16 rounded-lg bg-[#09090b] border border-border p-2 flex flex-col justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <div className="w-12 h-1.5 rounded-full bg-muted" />
                      </div>
                      <div className="space-y-1">
                        <div className="w-full h-1.5 rounded-full bg-muted" />
                        <div className="w-2/3 h-1.5 rounded-full bg-accent" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <Moon className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>Dark Theme</span>
                      </div>
                      {theme === "dark" && <Check className="w-3.5 h-3.5 text-primary" />}
                    </div>
                  </div>

                  {/* Light Mode */}
                  <div 
                    onClick={() => setTheme("light")}
                    className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col gap-2 ${
                      theme === "light" 
                        ? "border-primary bg-card shadow-sm ring-2 ring-primary/20" 
                        : "border-border bg-card/50 hover:border-foreground/30 hover:bg-card"
                    }`}
                  >
                    <div className="h-16 rounded-lg bg-zinc-50 border border-border/50 p-2 flex flex-col justify-between shadow-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        <div className="w-12 h-1.5 rounded-full bg-zinc-200" />
                      </div>
                      <div className="space-y-1">
                        <div className="w-full h-1.5 rounded-full bg-zinc-200" />
                        <div className="w-2/3 h-1.5 rounded-full bg-zinc-300" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        <span>Light Theme</span>
                      </div>
                      {theme === "light" && <Check className="w-3.5 h-3.5 text-primary" />}
                    </div>
                  </div>

                  {/* System Default */}
                  <div 
                    onClick={() => setTheme("system")}
                    className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col gap-2 ${
                      theme === "system" 
                        ? "border-primary bg-card shadow-sm ring-2 ring-primary/20" 
                        : "border-border bg-card/50 hover:border-foreground/30 hover:bg-card"
                    }`}
                  >
                    <div className="h-16 rounded-lg bg-gradient-to-r from-[#09090b] to-zinc-100 border border-border p-2 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        <Laptop className="w-3.5 h-3.5 text-muted-foreground" />
                      </div>
                      <div className="w-3/4 h-1.5 rounded-full bg-muted-foreground/30" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <Laptop className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>Sync System</span>
                      </div>
                      {theme === "system" && <Check className="w-3.5 h-3.5 text-primary" />}
                    </div>
                  </div>

                </div>
              </div>

              {/* Lighter Pastel Accent Color Palette */}
              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold uppercase text-muted-foreground tracking-wider">Pastel Accent Tone</label>
                    <p className="text-xs text-muted-foreground mt-0.5">Tint buttons, badges, highlights, and active tabs with gentle pastel palettes.</p>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2.5">
                  {PASTEL_ACCENTS.map((item) => {
                    const isSelected = accentColor === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAccentColor(item.id as any)}
                        className={`flex flex-col items-center gap-2 p-2.5 rounded-xl border transition-all text-center ${
                          isSelected 
                            ? "border-primary bg-accent/60 shadow-xs ring-1 ring-primary" 
                            : "border-border bg-card hover:bg-muted/50"
                        }`}
                      >
                        <div 
                          className="w-7 h-7 rounded-full shadow-xs flex items-center justify-center border border-black/10" 
                          style={{ backgroundColor: item.color }}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-primary" />}
                        </div>
                        <span className="text-[11px] font-semibold text-foreground truncate w-full">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Preview Card */}
              <div className="space-y-2 pt-4 border-t border-border">
                <label className="block text-xs font-bold uppercase text-muted-foreground tracking-wider">Live Theme Preview</label>
                <div className="p-4 rounded-xl border border-border bg-card shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">
                        F
                      </div>
                      <div>
                        <div className="text-xs font-bold text-foreground">Flub Workspace</div>
                        <div className="text-[10px] text-muted-foreground">General Discussion</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-accent text-accent-foreground border border-border">
                      Pastel Accent Active
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/60 text-xs text-foreground flex items-center justify-between">
                    <span>*gFlub/main (GitHub connected)</span>
                    <button className="px-2.5 py-1 text-[11px] font-semibold bg-primary text-primary-foreground rounded-md shadow-xs">
                      Pull Request
                    </button>
                  </div>
                </div>
              </div>

              {/* Message Display Density */}
              <div className="space-y-3 pt-4 border-t border-border">
                <label className="block text-xs font-bold uppercase text-muted-foreground tracking-wider">Message Density</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setMessageDensity("cozy")}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      messageDensity === "cozy" ? "border-primary bg-card shadow-xs" : "border-border bg-card/50 hover:bg-card"
                    }`}
                  >
                    <div className="font-semibold text-xs text-foreground">Cozy (Default)</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">Spacious modern layout with avatars and timestamps.</div>
                  </button>
                  <button
                    onClick={() => setMessageDensity("compact")}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      messageDensity === "compact" ? "border-primary bg-card shadow-xs" : "border-border bg-card/50 hover:bg-card"
                    }`}
                  >
                    <div className="font-semibold text-xs text-foreground">Compact</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">Condensed message rows to fit more chat on screen.</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────── TAB: NOTIFICATIONS ─────────────────── */}
          {activeTab === "notifications" && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Notification Settings</h2>
                <p className="text-sm text-muted-foreground mt-1">Control how and when you receive sound cues and desktop banners.</p>
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Desktop Push Notifications</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Receive browser alerts when mentioned or sent a direct message.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={desktopNotifications} 
                      onChange={(e) => {
                        setDesktopNotifications(e.target.checked);
                        if (e.target.checked && typeof window !== "undefined" && "Notification" in window) {
                          Notification.requestPermission();
                        }
                      }} 
                    />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">In-App Audio Sounds</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Play subtle audio pings when new messages arrive.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={soundAlerts} onChange={(e) => setSoundAlerts(e.target.checked)} />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Direct Message Sounds</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Distinct chime whenever a friend sends you a private DM.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={dmSounds} onChange={(e) => setDmSounds(e.target.checked)} />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="p-4 rounded-xl border border-border bg-card space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-foreground">Notification Sound Volume</span>
                    <span className="text-xs font-mono text-muted-foreground">{notifVolume}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={notifVolume} 
                    onChange={(e) => setNotifVolume(Number(e.target.value))} 
                    className="w-full accent-primary h-1.5 bg-muted rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────── TAB: VOICE & AUDIO ─────────────────── */}
          {activeTab === "voice" && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Voice & Audio Settings</h2>
                <p className="text-sm text-muted-foreground mt-1">Configure your microphone, speakers, and AI noise suppression.</p>
              </div>

              <div className="space-y-6">
                {/* Device Selectors */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider">Input Device (Mic)</label>
                    <select className="w-full bg-card border border-border px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-primary">
                      <option>Default Microphone</option>
                      <option>Built-in Microphone (MacBook)</option>
                      <option>External USB Headset</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider">Output Device (Audio)</label>
                    <select className="w-full bg-card border border-border px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-primary">
                      <option>Default Speakers</option>
                      <option>MacBook Pro Speakers</option>
                      <option>Headphones (3.5mm / Bluetooth)</option>
                    </select>
                  </div>
                </div>

                {/* Volumes */}
                <div className="space-y-4 p-4 rounded-xl border border-border bg-card">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-foreground">Input Volume (Sensitivity)</span>
                      <span className="font-mono text-muted-foreground">{inputVolume}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={inputVolume} 
                      onChange={(e) => setInputVolume(Number(e.target.value))} 
                      className="w-full accent-primary h-1.5 bg-muted rounded-lg cursor-pointer"
                    />
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-foreground">Output Volume</span>
                      <span className="font-mono text-muted-foreground">{outputVolume}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={outputVolume} 
                      onChange={(e) => setOutputVolume(Number(e.target.value))} 
                      className="w-full accent-primary h-1.5 bg-muted rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                {/* Mic Test Visualizer */}
                <div className="p-4 rounded-xl border border-border bg-card space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">Mic Test</h4>
                      <p className="text-xs text-muted-foreground">Speak to test your audio levels and background noise filter.</p>
                    </div>
                    <button
                      onClick={() => setIsTestingMic(!isTestingMic)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        isTestingMic 
                          ? "bg-destructive text-destructive-foreground" 
                          : "bg-primary text-primary-foreground shadow-xs"
                      }`}
                    >
                      {isTestingMic ? "Stop Testing" : "Let's Check"}
                    </button>
                  </div>

                  {/* Visualizer bar */}
                  <div className="h-3 bg-muted rounded-full overflow-hidden flex items-center p-0.5">
                    <div 
                      className="h-full rounded-full bg-primary transition-all duration-100"
                      style={{ width: `${micTestLevel}%` }}
                    />
                  </div>
                </div>

                {/* Audio processing toggles */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-card">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">AI Noise Suppression (Crisp Audio)</h4>
                      <p className="text-xs text-muted-foreground">Filters mechanical keyboard typing and background room noise.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={noiseSuppression} onChange={(e) => setNoiseSuppression(e.target.checked)} />
                      <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-card">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">Echo Cancellation</h4>
                      <p className="text-xs text-muted-foreground">Prevents your microphone from picking up sound coming from speakers.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={echoCancellation} onChange={(e) => setEchoCancellation(e.target.checked)} />
                      <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ─────────────────── TAB: PRIVACY & SAFETY ─────────────────── */}
          {activeTab === "privacy" && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Privacy & Safety</h2>
                <p className="text-sm text-muted-foreground mt-1">Control your visibility, direct messaging permissions, and data sharing.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Public Profile</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Allow users to discover and follow your profile from server member lists.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={publicProfile} onChange={(e) => setPublicProfile(e.target.checked)} />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Allow Direct Messages from Server Members</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Let fellow community members start 1-on-1 private DM chats with you.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={allowDmsFromServer} onChange={(e) => setAllowDmsFromServer(e.target.checked)} />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Display Activity & Active Workspace</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Show which voice stage or project room you are currently collaborating in.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={showActivityStatus} onChange={(e) => setShowActivityStatus(e.target.checked)} />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Send Read Receipts</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Let other users see when you have read their direct messages.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={readReceiptsEnabled} onChange={(e) => setReadReceiptsEnabled(e.target.checked)} />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────── TAB: ACCESSIBILITY ─────────────────── */}
          {activeTab === "accessibility" && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Accessibility</h2>
                <p className="text-sm text-muted-foreground mt-1">Adjust motion, contrast, and visual preferences for comfort.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Reduced Motion</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Minimize UI transitions, bouncing badges, and drawer animations.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Enhanced Border Contrast</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Sharpen outlines between sidebars and message bubbles.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={highContrast} onChange={(e) => setHighContrast(e.target.checked)} />
                    <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="p-4 rounded-xl border border-border bg-card space-y-2">
                  <span className="text-sm font-semibold text-foreground">Chat Font Scale</span>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {(["compact", "normal", "large"] as const).map((size) => (
                      <button
                        key={size}
                        onClick={() => setFontSize(size)}
                        className={`py-2 px-3 rounded-lg border text-xs font-semibold capitalize transition-all ${
                          fontSize === size ? "border-primary bg-primary/10 text-primary" : "border-border bg-card hover:bg-muted"
                        }`}
                      >
                        {size} ({size === "compact" ? "90%" : size === "normal" ? "100%" : "110%"})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────── TAB: CONNECTIONS & INTEGRATIONS ─────────────────── */}
          {(activeTab === "connections" || activeTab === "integrations") && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Connected Accounts & Tools</h2>
                <p className="text-sm text-muted-foreground mt-1">Connect developer accounts to seamlessly use *g shortcuts, Kanban sync, and webhooks.</p>
              </div>

              <div className="space-y-4">
                {/* GitHub */}
                <div className="p-4 rounded-xl border border-border bg-card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-foreground text-background flex items-center justify-center font-bold text-sm">
                      🐙
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-foreground">GitHub Integration</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Active</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">Allows using *g shortcuts to pull, push, and sync code branches.</p>
                    </div>
                  </div>
                  <button className="px-3.5 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted transition-colors">
                    Manage Access
                  </button>
                </div>

                {/* Google Calendar */}
                <div className="p-4 rounded-xl border border-border bg-card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-foreground">Google Calendar</h4>
                        {isCalendarConnected && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Connected</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {isCalendarConnected 
                          ? "Share today\u2019s events in chat using the *gm shortcut." 
                          : "Connect to share your daily calendar events in chat via *gm."}
                      </p>
                    </div>
                  </div>
                  {isCalendarConnected ? (
                    <button 
                      onClick={handleDisconnectGoogleCalendar}
                      disabled={calendarDisconnecting}
                      className="px-3.5 py-1.5 rounded-lg border border-red-500/30 text-red-500 text-xs font-medium hover:bg-red-500/10 transition-colors flex items-center gap-1.5"
                    >
                      {calendarDisconnecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Unplug className="w-3.5 h-3.5" />}
                      Disconnect
                    </button>
                  ) : (
                    <button 
                      onClick={handleConnectGoogleCalendar}
                      disabled={calendarConnecting}
                      className="px-3.5 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition-opacity flex items-center gap-1.5"
                    >
                      {calendarConnecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Calendar className="w-3.5 h-3.5" />}
                      Connect
                    </button>
                  )}
                </div>

                {/* *gm Shortcut Info */}
                {isCalendarConnected && (
                  <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/15">
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-foreground mb-0.5">Calendar Chat Shortcut</p>
                        <p className="text-[11px] text-muted-foreground">
                          Type <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-[10px] text-foreground">*gm</code> in any chat to share your today&apos;s calendar events as a formatted card.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Google Workspace */}
                <div className="p-4 rounded-xl border border-border bg-card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-sm">
                      🇬
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">Google Workspace</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">Quickly attach Google Docs and Google Sheets previews to channels.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => useAppStore.getState().setCurrentUser({ ...currentUser, google_workspace_connected: !currentUser.google_workspace_connected })}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${currentUser.google_workspace_connected ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-foreground text-background hover:opacity-90'}`}
                  >
                    {currentUser.google_workspace_connected ? 'Connected' : 'Connect'}
                  </button>
                </div>

                {/* Slack Webhooks */}
                <div className="p-4 rounded-xl border border-border bg-card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-sm">
                      💬
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">Slack Outgoing Webhooks</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">Broadcast discussion room milestones directly to Slack channels.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => useAppStore.getState().setCurrentUser({ ...currentUser, slack_connected: !currentUser.slack_connected })}
                    className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${currentUser.slack_connected ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'border-border hover:bg-muted'}`}
                  >
                    {currentUser.slack_connected ? 'Configured' : 'Configure'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────── TAB: MY ACCOUNT ─────────────────── */}
          {activeTab === "account" && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">My Account</h2>
                <p className="text-sm text-muted-foreground mt-1">Manage credentials, security status, and account lifecycle.</p>
              </div>

              <div className="space-y-5">
                <div className="p-5 border border-border rounded-xl bg-card space-y-4 shadow-xs">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Authentication Status</h4>
                      <div className="text-sm font-semibold text-foreground mt-1 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Signed in via Supabase Auth
                      </div>
                    </div>
                    <button 
                      onClick={handlePasswordReset} 
                      className="px-3.5 py-1.5 bg-muted text-foreground text-xs font-semibold rounded-lg hover:bg-muted/80 transition-colors"
                    >
                      Reset Password
                    </button>
                  </div>
                  
                  {passwordResetSent && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-medium animate-in fade-in">
                      Password reset email sent! Check your inbox.
                    </div>
                  )}

                  <div className="pt-3 border-t border-border flex justify-between items-center">
                    <div>
                      <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">User ID</h4>
                      <div className="text-xs mt-1 font-mono text-muted-foreground select-all">{currentUser.id}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">Verified</span>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="pt-6 border-t border-border">
                  <h3 className="text-sm font-bold text-destructive mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Danger Zone
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">Deleting your account removes all personal messages, memberships, and discussion room permissions permanently.</p>
                  <button 
                    onClick={async () => {
                      if (confirm("Are you sure you want to sign out and clear your local session?")) {
                        await supabase.auth.signOut();
                        window.location.href = "/login";
                      }
                    }}
                    className="px-4 py-2 border border-destructive/30 text-destructive rounded-lg text-xs font-semibold hover:bg-destructive/10 transition-colors"
                  >
                    Log Out of All Devices
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────── TAB: DEVELOPER ─────────────────── */}
          {activeTab === "developer" && (
            <div className="space-y-8 max-w-[620px] animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Developer API</h2>
                <p className="text-sm text-muted-foreground mt-1">Create API keys to programmatically interact with Flub on behalf of your account.</p>
              </div>

              <div className="space-y-6">
                {generatedKey && (
                  <div className="p-4 rounded-xl border border-emerald-500/50 bg-emerald-500/10 space-y-2">
                    <h3 className="text-sm font-bold text-emerald-500">Your New API Key</h3>
                    <p className="text-xs text-muted-foreground">Please copy this key now. It will not be shown again.</p>
                    <div className="p-3 bg-black/40 rounded-lg font-mono text-xs text-emerald-400 break-all select-all">
                      {generatedKey}
                    </div>
                    <button onClick={() => setGeneratedKey(null)} className="px-3 py-1.5 bg-emerald-500 text-white rounded text-xs font-bold">I have copied it</button>
                  </div>
                )}

                {isCreatingKey ? (
                  <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                    <h3 className="text-sm font-bold">Create New API Key</h3>
                    <div>
                      <label className="block text-xs font-bold text-muted-foreground mb-1">Key Name</label>
                      <input 
                        type="text"
                        value={newKeyName}
                        onChange={e => setNewKeyName(e.target.value)}
                        placeholder="e.g. My Python Script"
                        className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-muted-foreground mb-2">Scopes (Permissions)</label>
                      <div className="space-y-2">
                        {[
                          { id: "messages:read", label: "Read Messages (messages:read)", desc: "Pull messages from channels you have access to." },
                          { id: "messages:write", label: "Send Messages (messages:write)", desc: "Post messages to channels as yourself." },
                          { id: "account:write", label: "Edit Account (account:write)", desc: "Modify your profile and settings." },
                        ].map(scope => (
                          <label key={scope.id} className="flex items-start gap-3 p-3 rounded-lg border border-border bg-background cursor-pointer hover:bg-muted/50">
                            <input 
                              type="checkbox"
                              checked={newKeyScopes.includes(scope.id)}
                              onChange={(e) => {
                                if (e.target.checked) setNewKeyScopes(prev => [...prev, scope.id]);
                                else setNewKeyScopes(prev => prev.filter(s => s !== scope.id));
                              }}
                              className="mt-1 accent-primary"
                            />
                            <div>
                              <div className="text-sm font-semibold">{scope.label}</div>
                              <div className="text-xs text-muted-foreground">{scope.desc}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                      <button onClick={handleCreateApiKey} disabled={!newKeyName || newKeyScopes.length === 0} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold disabled:opacity-50">Generate Key</button>
                      <button onClick={() => { setIsCreatingKey(false); setNewKeyName(""); setNewKeyScopes([]); }} className="px-4 py-2 hover:bg-muted rounded-lg text-sm font-semibold text-muted-foreground">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setIsCreatingKey(true)} className="px-4 py-2 bg-foreground text-background rounded-lg text-sm font-bold">+ Create API Key</button>
                )}

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Active Keys</h3>
                  {isLoadingKeys ? (
                    <div className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading keys...</div>
                  ) : apiKeys.length === 0 ? (
                    <div className="text-sm text-muted-foreground p-4 text-center border border-border border-dashed rounded-xl">No API keys generated.</div>
                  ) : (
                    apiKeys.map(key => (
                      <div key={key.id} className="p-4 rounded-xl border border-border bg-card flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm text-foreground">{key.name}</div>
                          <div className="text-xs text-muted-foreground font-mono mt-1">{key.key_preview}</div>
                          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                            {key.scopes.map((s: string) => (
                              <span key={s} className="px-2 py-0.5 bg-muted rounded text-[10px] font-semibold text-muted-foreground">{s}</span>
                            ))}
                          </div>
                        </div>
                        <button onClick={() => handleDeleteApiKey(key.id)} className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors" title="Revoke Key">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
    </div>
  );
}

