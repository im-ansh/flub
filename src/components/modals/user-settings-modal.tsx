"use client";

import { useAppStore } from "@/store/app-store";
import { X, User, Upload, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "http://localhost:8788";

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

export function UserSettingsModal() {
  const { isUserSettingsOpen, setUserSettingsOpen, currentUser, updateProfile } = useAppStore();
  const [bio, setBio] = useState("");
  const [institution, setInstitution] = useState("");
  const [website, setWebsite] = useState("");
  const [publicProfile, setPublicProfile] = useState(true);
  const [socialLinks, setSocialLinks] = useState<any>({});
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isUserSettingsOpen) {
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
    }
  }, [isUserSettingsOpen, currentUser]);

  if (!isUserSettingsOpen) return null;

  const handleSave = async () => {
    if (uploading) return;
    await updateProfile({ bio: bio.trim(), institution: institution.trim(), website: website.trim(), public_profile: publicProfile, social_links: socialLinks });
    setUserSettingsOpen(false);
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
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setUserSettingsOpen(false)}>
      <div className="w-full max-w-md bg-card border border-border rounded-lg p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-semibold text-foreground">Profile Settings</h2>
          <button onClick={() => setUserSettingsOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-border shadow-sm group-hover:opacity-75 transition-opacity" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border-2 border-dashed border-border group-hover:border-foreground/30 transition-colors">
                  <User className="w-10 h-10 text-muted-foreground opacity-50" />
                </div>
              )}
              
              <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {uploading ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Upload className="w-6 h-6 text-white" />}
              </div>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
            <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-wider font-semibold">Change Avatar</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Display Name</label>
              <input type="text" value={currentUser.name} disabled className="w-full bg-muted/50 border border-border px-3 py-2 rounded-md text-sm opacity-60 cursor-not-allowed" title="Username cannot be changed currently" />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Bio</label>
              <textarea 
                value={bio} 
                onChange={(e) => setBio(e.target.value)} 
                placeholder="Tell everyone a little bit about yourself..."
                className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all resize-none h-20 placeholder:text-muted-foreground/50" 
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Institution / Company</label>
                <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="Where do you work/study?" className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 transition-all placeholder:text-muted-foreground/50" />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Personal Website</label>
                <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 transition-all placeholder:text-muted-foreground/50" />
              </div>
            </div>

            <div className="pt-2 border-t border-border">
              <label className="flex items-start justify-between cursor-pointer">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider block">Public Profile</span>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {publicProfile ? "Anyone can follow your profile directly." : "Private account: Follow requests require your approval."}
                  </p>
                </div>
                <input type="checkbox" checked={publicProfile} onChange={(e) => setPublicProfile(e.target.checked)} className="rounded text-foreground focus:ring-foreground accent-foreground mt-1 w-4 h-4 cursor-pointer" />
              </label>
            </div>

            <div className="pt-2 border-t border-border">
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Social Links (Optional)</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="X (Twitter) handle" value={socialLinks.x || ""} onChange={(e) => setSocialLinks({...socialLinks, x: e.target.value})} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-xs placeholder:text-muted-foreground/50" />
                <input type="text" placeholder="LinkedIn URL" value={socialLinks.linkedin || ""} onChange={(e) => setSocialLinks({...socialLinks, linkedin: e.target.value})} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-xs placeholder:text-muted-foreground/50" />
                <input type="text" placeholder="GitHub username" value={socialLinks.github || ""} onChange={(e) => setSocialLinks({...socialLinks, github: e.target.value})} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-xs placeholder:text-muted-foreground/50" />
                <input type="text" placeholder="Instagram handle" value={socialLinks.instagram || ""} onChange={(e) => setSocialLinks({...socialLinks, instagram: e.target.value})} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-xs placeholder:text-muted-foreground/50" />
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setUserSettingsOpen(false)} className="px-4 py-2 rounded-md text-xs font-medium bg-muted text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">Cancel</button>
            <button onClick={handleSave} disabled={uploading} className="px-5 py-2 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 disabled:opacity-50 transition-opacity shadow-sm">Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
}
