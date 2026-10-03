"use client";

import { useAppStore } from "@/store/app-store";
import { useState } from "react";
import { X, Link2, ArrowRight, Loader2, Users, Check, AlertCircle } from "lucide-react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function JoinInviteModal() {
  const { isJoinInviteModalOpen, setJoinInviteModalOpen, joinServer, servers } = useAppStore();
  const [inviteInput, setInviteInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isJoinInviteModalOpen) return null;

  const extractServerId = (input: string) => {
    const trimmed = input.trim();
    if (trimmed.includes("/join/")) {
      const parts = trimmed.split("/join/");
      return parts[parts.length - 1].replace(/[^a-zA-Z0-9_-]/g, "");
    }
    return trimmed;
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const serverId = extractServerId(inviteInput);
    if (!serverId) {
      setError("Please enter a valid invite link or server ID.");
      return;
    }

    if (servers.some(s => s.id === serverId)) {
      setError("You are already a member of this Flub!");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const success = await joinServer(serverId);
      if (success) {
        setJoinInviteModalOpen(false);
        setInviteInput("");
      } else {
        setError("Could not join server. Make sure the invite code or link is valid.");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to join server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-card border border-border text-card-foreground rounded-2xl p-6 shadow-2xl space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base text-foreground">Join a Flub</h2>
              <p className="text-xs text-muted-foreground">Enter an invite code or link below</p>
            </div>
          </div>
          <button
            onClick={() => setJoinInviteModalOpen(false)}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground/80 mb-2 uppercase tracking-wider">
              Invite Link or Code
            </label>
            <input
              type="text"
              value={inviteInput}
              onChange={(e) => {
                setInviteInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. https://flub.app/join/f8a2c... or f8a2c..."
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:border-emerald-500 transition-colors placeholder:text-muted-foreground"
              autoFocus
            />
            <p className="text-[11px] text-muted-foreground mt-1.5">
              Invites look like <code className="text-muted-foreground font-mono text-[10px]">https://domain/join/id</code> or a unique Flub ID.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setJoinInviteModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !inviteInput.trim()}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Joining...</span>
                </>
              ) : (
                <>
                  <span>Join Flub</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
