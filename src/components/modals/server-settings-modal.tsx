"use client";

import { useAppStore } from "@/store/app-store";
import { X, Trash2 } from "lucide-react";
import { useState } from "react";

export function ServerSettingsModal() {
  const { isServerSettingsOpen, setServerSettingsOpen, servers, activeServerId, updateServerName, deleteServer } = useAppStore();
  const activeServer = servers.find((s) => s.id === activeServerId);
  const [name, setName] = useState(activeServer?.name || "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!isServerSettingsOpen || !activeServer) return null;

  const handleSave = () => {
    if (name.trim() && activeServerId) updateServerName(activeServerId, name.trim());
    setServerSettingsOpen(false);
  };

  const handleDelete = () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    if (activeServerId) deleteServer(activeServerId);
    setServerSettingsOpen(false);
    setConfirmDelete(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => { setServerSettingsOpen(false); setConfirmDelete(false); }}>
      <div className="w-full max-w-sm bg-card border border-border rounded-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Flub Settings</h2>
          <button onClick={() => setServerSettingsOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Flub Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all" />
          </div>
          <div className="flex items-center justify-between">
            <button onClick={handleDelete} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${confirmDelete ? "bg-destructive text-destructive-foreground" : "text-destructive border border-destructive/30 hover:bg-destructive/10"}`}>
              <Trash2 className="w-3 h-3" />
              {confirmDelete ? "Confirm Delete" : "Delete Flub"}
            </button>
            <div className="flex gap-2">
              <button onClick={() => setServerSettingsOpen(false)} className="px-3 py-1.5 rounded-md text-xs font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">Cancel</button>
              <button onClick={handleSave} className="px-4 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity">Save</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
