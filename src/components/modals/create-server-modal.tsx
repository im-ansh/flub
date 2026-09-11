"use client";

import { useAppStore } from "@/store/app-store";
import { useState } from "react";
import { X } from "lucide-react";

export function CreateServerModal() {
  const { isCreateServerModalOpen, setCreateServerModalOpen, createServer } = useAppStore();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isCreateServerModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await createServer(name.trim());
      setName("");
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
