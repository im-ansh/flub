"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/store/app-store";
import { X, Trash2 } from "lucide-react";

export function ChannelSettingsModal() {
  const { channelSettingsOpenId, setChannelSettingsOpen, servers, activeServerId, updateChannel, deleteChannel } = useAppStore();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const activeServer = servers.find(s => s.id === activeServerId);
  const activeChannel = activeServer?.channels.find(c => c.id === channelSettingsOpenId);

  useEffect(() => {
    if (activeChannel) {
      setName(activeChannel.name);
      setDescription(activeChannel.description || "");
    }
  }, [activeChannel]);

  if (!channelSettingsOpenId || !activeChannel) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    await updateChannel(channelSettingsOpenId, { name: name.trim(), description: description.trim() });
    setChannelSettingsOpen(null);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    await deleteChannel(channelSettingsOpenId);
    setIsDeleting(false);
    setChannelSettingsOpen(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setChannelSettingsOpen(null)}>
      <div className="w-full max-w-md bg-card border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Channel Settings</h2>
          <button onClick={() => setChannelSettingsOpen(null)} className="p-1 rounded-md hover:bg-muted text-muted-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4 bg-background">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-muted-foreground">Channel Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
              placeholder="new-channel"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-muted-foreground">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
              placeholder="Channel topic or description"
            />
          </div>

          <div className="pt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex items-center gap-2 text-sm text-red-500 hover:text-red-400 transition-colors font-medium px-2 py-1 -ml-2 rounded hover:bg-red-500/10"
            >
              <Trash2 className="w-4 h-4" />
              Delete Channel
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setChannelSettingsOpen(null)}
                className="px-4 py-2 rounded-md text-sm hover:underline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim()}
                className="px-4 py-2 bg-foreground text-background rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
