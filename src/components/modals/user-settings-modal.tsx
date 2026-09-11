"use client";

import { useAppStore } from "@/store/app-store";
import { X, User } from "lucide-react";
import { useState } from "react";

export function UserSettingsModal() {
  const { isUserSettingsOpen, setUserSettingsOpen, currentUser, setCurrentUser } = useAppStore();
  const [name, setName] = useState(currentUser.name);

  if (!isUserSettingsOpen) return null;

  const handleSave = () => {
    if (name.trim()) setCurrentUser({ name: name.trim() });
    setUserSettingsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setUserSettingsOpen(false)}>
      <div className="w-full max-w-sm bg-card border border-border rounded-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">User Settings</h2>
          <button onClick={() => setUserSettingsOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-foreground text-background flex items-center justify-center font-bold text-lg">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-medium text-foreground">{currentUser.name}</div>
              <div className="text-[10px] text-muted-foreground">{currentUser.id}</div>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Display Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all" />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setUserSettingsOpen(false)} className="px-3 py-1.5 rounded-md text-xs font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">Cancel</button>
            <button onClick={handleSave} className="px-4 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity">Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
