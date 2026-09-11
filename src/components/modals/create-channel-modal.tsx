"use client";

import { useAppStore } from "@/store/app-store";
import { useState } from "react";
import { X, Hash, Volume2 } from "lucide-react";

export function CreateChannelModal() {
  const { isCreateChannelModalOpen, setCreateChannelModalOpen, createChannel, activeServerId, createChannelCategoryId } = useAppStore();
  const [name, setName] = useState("");
  const [type, setType] = useState<"text" | "voice">("text");
  const [loading, setLoading] = useState(false);

  if (!isCreateChannelModalOpen || !activeServerId) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await createChannel(activeServerId, name.trim(), type, createChannelCategoryId || undefined);
      setName("");
      setType("text");
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setCreateChannelModalOpen(false)}>
      <div className="w-full max-w-sm bg-card border border-border rounded-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Create Channel</h2>
          <button onClick={() => setCreateChannelModalOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Type</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setType("text")} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-all ${type === "text" ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:text-foreground hover:bg-accent"}`}>
                <Hash className="w-3.5 h-3.5" /> Text
              </button>
              <button type="button" onClick={() => setType("voice")} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-all ${type === "voice" ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:text-foreground hover:bg-accent"}`}>
                <Volume2 className="w-3.5 h-3.5" /> Voice
              </button>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="channel-name" className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all placeholder:text-muted-foreground" autoFocus />
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setCreateChannelModalOpen(false)} className="px-3 py-1.5 rounded-md text-xs font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">Cancel</button>
            <button type="submit" disabled={!name.trim() || loading} className="px-4 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity">{loading ? "Creating..." : "Create"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
