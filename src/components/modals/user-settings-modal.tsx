"use client";

import { useAppStore } from "@/store/app-store";
import { X, User, Upload, Loader2, Shield, Settings, Link as LinkIcon, Monitor, Mic, Bell, Layout, Check, Trash2 } from "lucide-react";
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

type TabId = "account" | "profiles" | "privacy" | "connections" | "integrations" | "appearance" | "accessibility" | "voice" | "notifications";

export function UserSettingsModal() {
  const { isUserSettingsOpen, setUserSettingsOpen, currentUser, updateProfile } = useAppStore();
  const [activeTab, setActiveTab] = useState<TabId>("profiles");
  const [name, setName] = useState("");
  const [customStatusText, setCustomStatusText] = useState("");
  const [customStatusEmoji, setCustomStatusEmoji] = useState("");
  const [bio, setBio] = useState("");
  const [institution, setInstitution] = useState("");
  const [website, setWebsite] = useState("");
  const [publicProfile, setPublicProfile] = useState(true);
  const [socialLinks, setSocialLinks] = useState<any>({});
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarUrlInput, setAvatarUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      setAvatarUrlInput(currentUser.avatar || "");
      setSavedSuccess(false);
    }
  }, [isUserSettingsOpen, currentUser]);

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

      // Also sync with Supabase user metadata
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

  const SidebarItem = ({ id, label, icon: Icon }: { id: TabId, label: string, icon?: any }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        activeTab === id 
          ? "bg-foreground/10 text-foreground" 
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[100] flex bg-background animate-in fade-in duration-200">
      {/* Left Sidebar */}
      <div className="w-[30%] min-w-[250px] max-w-[300px] bg-muted/30 border-r border-border h-full overflow-y-auto flex justify-end">
        <div className="w-full max-w-[250px] py-14 px-4 pr-6 space-y-6">
          
          <div>
            <h3 className="px-3 mb-2 text-xs font-bold text-muted-foreground tracking-wider uppercase">User Settings</h3>
            <div className="space-y-0.5">
              <SidebarItem id="account" label="My Account" icon={User} />
              <SidebarItem id="profiles" label="Profiles" icon={Layout} />
              <SidebarItem id="privacy" label="Privacy & Safety" icon={Shield} />
            </div>
          </div>

          <div>
            <h3 className="px-3 mb-2 text-xs font-bold text-muted-foreground tracking-wider uppercase">Workspace Settings</h3>
            <div className="space-y-0.5">
              <SidebarItem id="connections" label="Connections" icon={LinkIcon} />
              <SidebarItem id="integrations" label="Integrations" icon={Settings} />
            </div>
          </div>

          <div>
            <h3 className="px-3 mb-2 text-xs font-bold text-muted-foreground tracking-wider uppercase">App Settings</h3>
            <div className="space-y-0.5">
              <SidebarItem id="appearance" label="Appearance" icon={Monitor} />
              <SidebarItem id="accessibility" label="Accessibility" icon={User} />
              <SidebarItem id="voice" label="Voice & Video" icon={Mic} />
              <SidebarItem id="notifications" label="Notifications" icon={Bell} />
            </div>
          </div>
          
        </div>
      </div>

      {/* Right Content */}
      <div className="flex-1 h-full overflow-y-auto bg-background relative">
        <div className="max-w-[740px] px-10 py-14">
          
          {/* Close button (Discord style, top right of the content area) */}
          <div className="fixed top-12 right-12 flex flex-col items-center gap-2 group cursor-pointer" onClick={() => setUserSettingsOpen(false)}>
            <div className="w-9 h-9 rounded-full border-2 border-muted-foreground flex items-center justify-center group-hover:bg-muted-foreground transition-colors">
              <X className="w-5 h-5 text-muted-foreground group-hover:text-background transition-colors" />
            </div>
            <span className="text-[11px] font-bold text-muted-foreground uppercase">ESC</span>
          </div>

          {activeTab === "profiles" && (
            <div className="space-y-10 max-w-[600px] animate-in fade-in slide-in-from-bottom-4 duration-300">
              <h2 className="text-xl font-bold">Profiles</h2>
              
              <div className="space-y-6">
                <div className="flex flex-col gap-4">
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider">Profile Picture</label>
                  <div className="flex items-center gap-6">
                    <div 
                      className="relative group cursor-pointer shrink-0" 
                      onClick={() => fileInputRef.current?.click()}
                      title="Click to upload profile picture"
                    >
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-4 border-background shadow-lg group-hover:opacity-75 transition-opacity" />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border-4 border-background shadow-lg group-hover:border-foreground/30 transition-colors">
                          <User className="w-10 h-10 text-muted-foreground opacity-50" />
                        </div>
                      )}
                      
                      <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        {uploading ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Upload className="w-6 h-6 text-white" />}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="px-4 py-2 rounded-md bg-foreground text-background text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-sm"
                        >
                          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          Upload Image
                        </button>
                        {avatarPreview && (
                          <button
                            type="button"
                            onClick={async () => {
                              setAvatarPreview(null);
                              setAvatarUrlInput("");
                              await updateProfile({ avatar: "" });
                              try {
                                await supabase.auth.updateUser({
                                  data: {
                                    custom_avatar: null,
                                    avatar_url: null,
                                  }
                                });
                              } catch (err) {}
                            }}
                            className="px-3 py-2 rounded-md border border-border text-muted-foreground hover:text-red-500 hover:border-red-500/30 text-xs font-semibold transition-colors flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground">Formats: PNG, JPG, GIF, WebP. Max 10MB.</p>
                    </div>
                  </div>

                  <div className="max-w-md mt-1">
                    <label className="block text-[10px] font-medium text-muted-foreground mb-1">Or paste image URL</label>
                    <input
                      type="url"
                      value={avatarUrlInput}
                      onChange={(e) => {
                        setAvatarUrlInput(e.target.value);
                        setAvatarPreview(e.target.value.trim() || null);
                      }}
                      placeholder="https://example.com/avatar.png"
                      className="w-full bg-muted/50 border border-border px-3 py-2 rounded-md text-xs focus:outline-none focus:border-foreground/30 focus:bg-background transition-all"
                    />
                  </div>

                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
                </div>

                <div className="space-y-4 pt-4 border-t border-border">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-2">Display Name</label>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      placeholder="Your display name" 
                      className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:bg-background transition-all" 
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-3">
                      <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-2">Custom Status Text</label>
                      <input type="text" value={customStatusText} onChange={(e) => setCustomStatusText(e.target.value)} placeholder="What's on your mind?" className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:bg-background transition-all" />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-2">Emoji</label>
                      <input type="text" value={customStatusEmoji} onChange={(e) => setCustomStatusEmoji(e.target.value)} placeholder="🌴" maxLength={2} className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:bg-background transition-all text-center" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-2">About Me</label>
                    <textarea 
                      value={bio} 
                      onChange={(e) => setBio(e.target.value)} 
                      placeholder="Tell the community about yourself..."
                      className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:bg-background transition-all resize-none h-24" 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-2">Institution / Company</label>
                      <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="Where do you work/study?" className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:bg-background transition-all" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-2">Personal Website</label>
                      <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:bg-background transition-all" />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <h3 className="text-sm font-bold mb-4">Social Links</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="X (Twitter) handle" value={socialLinks.x || ""} onChange={(e) => setSocialLinks({...socialLinks, x: e.target.value})} className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm" />
                    <input type="text" placeholder="LinkedIn URL" value={socialLinks.linkedin || ""} onChange={(e) => setSocialLinks({...socialLinks, linkedin: e.target.value})} className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm" />
                    <input type="text" placeholder="GitHub username" value={socialLinks.github || ""} onChange={(e) => setSocialLinks({...socialLinks, github: e.target.value})} className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm" />
                    <input type="text" placeholder="Instagram handle" value={socialLinks.instagram || ""} onChange={(e) => setSocialLinks({...socialLinks, instagram: e.target.value})} className="w-full bg-muted/50 border border-border px-3 py-2.5 rounded-md text-sm" />
                  </div>
                </div>

                {/* Inline Save Changes */}
                <div className="pt-6 border-t border-border flex items-center justify-between">
                  <div>
                    {savedSuccess && (
                      <span className="text-emerald-500 font-semibold text-sm flex items-center gap-1.5 animate-in fade-in">
                        <Check className="w-4 h-4" /> Changes saved successfully!
                      </span>
                    )}
                  </div>
                  <button 
                    onClick={handleSave} 
                    disabled={uploading || isSaving} 
                    className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : savedSuccess ? <Check className="w-4 h-4" /> : null}
                    {isSaving ? "Saving..." : savedSuccess ? "Saved!" : "Save Changes"}
                  </button>
                </div>

                {/* Floating Save Banner */}
                <div className="fixed bottom-10 right-10 max-w-2xl bg-foreground text-background p-4 rounded-lg shadow-2xl flex items-center justify-between z-50 transition-all">
                  <span className="text-sm font-medium">Careful — you have unsaved changes!</span>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setUserSettingsOpen(false)} className="text-sm font-medium hover:underline text-background/80">Reset</button>
                    <button onClick={handleSave} disabled={uploading || isSaving} className="px-5 py-2 rounded bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors flex items-center gap-2">
                      {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : savedSuccess ? <Check className="w-4 h-4" /> : null}
                      {isSaving ? "Saving..." : savedSuccess ? "Saved!" : "Save Changes"}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {activeTab === "privacy" && (
            <div className="space-y-10 max-w-[600px] animate-in fade-in slide-in-from-bottom-4 duration-300">
              <h2 className="text-xl font-bold">Privacy & Safety</h2>
              <div className="space-y-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold mb-1">Public Profile</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      If disabled, users will need to send a follow request to see your detailed profile.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer mt-1">
                    <input type="checkbox" className="sr-only peer" checked={publicProfile} onChange={(e) => setPublicProfile(e.target.checked)} />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
                
                <div className="fixed bottom-10 right-10 max-w-2xl bg-foreground text-background p-4 rounded-lg shadow-2xl flex items-center justify-between z-50 transition-all">
                  <span className="text-sm font-medium">Careful — you have unsaved changes!</span>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setUserSettingsOpen(false)} className="text-sm font-medium hover:underline text-background/80">Reset</button>
                    <button onClick={handleSave} disabled={uploading} className="px-5 py-2 rounded bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors">Save Changes</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "integrations" && (
            <div className="space-y-10 max-w-[600px] animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div>
                <h2 className="text-xl font-bold mb-2">Integrations</h2>
                <p className="text-sm text-muted-foreground">Manage your workspace integrations and connected third-party services.</p>
              </div>

              <div className="space-y-6">
                <div className="p-6 border border-border rounded-lg bg-muted/20">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-white p-2 flex items-center justify-center">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-[#4A154B]"><path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1 2.521-2.52A2.528 2.528 0 0 1 13.877 5.042a2.527 2.527 0 0 1-2.521 2.52H8.834v-2.52zM8.834 6.313a2.527 2.527 0 0 1 2.521 2.521 2.527 2.527 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.835a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.835a2.527 2.527 0 0 1-2.522 2.52h-2.522v-2.52zM17.688 8.835a2.527 2.527 0 0 1-2.523 2.52 2.527 2.527 0 0 1-2.52-2.52V2.522A2.528 2.528 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.313zM15.165 18.958a2.528 2.528 0 0 1-2.523 2.522A2.528 2.528 0 0 1 10.12 18.958a2.527 2.527 0 0 1 2.523-2.52h2.522v2.52zM15.165 17.687a2.527 2.527 0 0 1-2.523-2.521 2.527 2.527 0 0 1 2.523-2.521h6.313A2.528 2.528 0 0 1 24 15.166a2.528 2.528 0 0 1-2.522 2.521h-6.313z" fill="currentColor"/></svg>
                      </div>
                      <div>
                        <h3 className="font-semibold">Slack Webhooks</h3>
                        <p className="text-xs text-muted-foreground">Sync channels and broadcast messages to Slack</p>
                      </div>
                    </div>
                    <button disabled className="px-3 py-1.5 bg-muted text-muted-foreground text-xs font-semibold rounded-md opacity-50 cursor-not-allowed">Coming Soon</button>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Create incoming/outgoing webhooks for your active server channels. Cloudflare Workers will instantly forward and format payloads.
                  </div>
                </div>

                <div className="p-6 border border-border rounded-lg bg-muted/20">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-white p-2 flex items-center justify-center">
                        <svg viewBox="0 0 24 24" className="w-full h-full text-zinc-900"><path fill="currentColor" d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"/></svg>
                      </div>
                      <div>
                        <h3 className="font-semibold">Google Suite & Calendar</h3>
                        <p className="text-xs text-muted-foreground">OAuth 2.0 Integration</p>
                      </div>
                    </div>
                    <button disabled className="px-3 py-1.5 bg-muted text-muted-foreground text-xs font-semibold rounded-md opacity-50 cursor-not-allowed">Coming Soon</button>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Connect your Google account to auto-generate Spatial Voice stages for upcoming meetings, and display a calendar widget in your workspace.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-10 max-w-[600px] animate-in fade-in slide-in-from-bottom-4 duration-300">
              <h2 className="text-xl font-bold">Appearance</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Theme</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border-2 border-foreground rounded-lg p-4 cursor-pointer bg-background">
                      <div className="w-full h-12 bg-muted rounded-md mb-2"></div>
                      <span className="text-sm font-medium">Dark (Default)</span>
                    </div>
                    <div className="border border-border rounded-lg p-4 cursor-not-allowed opacity-50 bg-white">
                      <div className="w-full h-12 bg-gray-200 rounded-md mb-2"></div>
                      <span className="text-sm font-medium text-black">Light (Coming Soon)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "account" && (
            <div className="space-y-10 max-w-[600px] animate-in fade-in slide-in-from-bottom-4 duration-300">
              <h2 className="text-xl font-bold">My Account</h2>
              <div className="space-y-6">
                <div className="p-4 border border-border rounded-lg bg-muted/20 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-muted-foreground uppercase">Email</h4>
                      <div className="text-sm mt-1">{currentUser.id !== "pending" ? "Authenticated via Supabase" : "Loading..."}</div>
                    </div>
                    <button className="px-4 py-2 bg-muted text-sm font-medium rounded-md hover:bg-border transition-colors">Edit</button>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-muted-foreground uppercase">User ID</h4>
                      <div className="text-sm mt-1 font-mono text-muted-foreground">{currentUser.id}</div>
                    </div>
                  </div>
                </div>
                
                <div className="pt-8 border-t border-border">
                  <h3 className="text-sm font-bold text-red-500 mb-2">Danger Zone</h3>
                  <button className="px-4 py-2 border border-red-500/20 text-red-500 rounded-md text-sm font-medium hover:bg-red-500/10 transition-colors">Delete Account</button>
                </div>
              </div>
            </div>
          )}

          {/* Placeholder for un-implemented tabs */}
          {["accessibility", "voice", "connections", "notifications"].includes(activeTab) && (
            <div className="space-y-4 max-w-[600px] animate-in fade-in slide-in-from-bottom-4 duration-300">
              <h2 className="text-xl font-bold capitalize">{activeTab.replace('-', ' ')}</h2>
              <div className="p-8 border border-border border-dashed rounded-lg flex flex-col items-center justify-center text-center">
                <Settings className="w-8 h-8 text-muted-foreground mb-4 opacity-50" />
                <h3 className="font-semibold text-muted-foreground mb-2">Under Construction</h3>
                <p className="text-sm text-muted-foreground/70 max-w-sm">
                  This settings panel is currently being rebuilt for our Pro-Tier architecture. Check back soon.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
