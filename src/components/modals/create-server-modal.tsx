"use client";

import { useAppStore } from "@/store/app-store";
import { useState, useRef } from "react";
import { X, Image as ImageIcon } from "lucide-react";
const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function CreateServerModal() {
  const { isCreateServerModalOpen, setCreateServerModalOpen, createServer } = useAppStore();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIconFile(e.target.files[0]);
    }
  };

  if (!isCreateServerModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      let iconUrl = undefined;
      if (iconFile) {
        const formData = new FormData();
        formData.append("file", iconFile);
        const res = await fetch(`${API_URL}/api/upload`, { method: "POST", body: formData });
        if (res.ok) {
          const data = await res.json();
          iconUrl = data.url;
        }
      }
      let bannerUrl = undefined;
      if (bannerFile) {
        const formData = new FormData();
        formData.append("file", bannerFile);
        const res = await fetch(`${API_URL}/api/upload`, { method: "POST", body: formData });
        if (res.ok) {
          const data = await res.json();
          bannerUrl = data.url;
        }
      }
      await createServer(name.trim(), iconUrl, bannerUrl);
      setName("");
      setIconFile(null);
      setBannerFile(null);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setCreateServerModalOpen(false)}>
      <div className="w-full max-w-sm bg-card border border-border rounded-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Create a Flub</h2>
          <button onClick={() => setCreateServerModalOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-center gap-2 mb-4">
            <div 
              className="w-16 h-16 rounded-full bg-muted border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden hover:border-foreground/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {iconFile ? (
                <img src={URL.createObjectURL(iconFile)} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-6 h-6 text-muted-foreground" />
              )}
            </div>
            <span className="text-xs text-muted-foreground">Upload Logo</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div 
                className="w-full h-16 rounded-md bg-muted border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden hover:border-foreground/50 transition-colors"
                onClick={() => bannerInputRef.current?.click()}
              >
                {bannerFile ? (
                  <img src={URL.createObjectURL(bannerFile)} alt="Banner" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <span className="text-xs text-muted-foreground">Upload Banner</span>
              <input type="file" ref={bannerInputRef} className="hidden" accept="image/*" onChange={(e) => { if (e.target.files) setBannerFile(e.target.files[0]) }} />
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Flub Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My awesome flub..."
              className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all placeholder:text-muted-foreground"
              autoFocus
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setCreateServerModalOpen(false)} className="px-3 py-1.5 rounded-md text-xs font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={!name.trim() || loading} className="px-4 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity">
              {loading ? "Creating..." : "Create Flub"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
