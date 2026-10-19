"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAppStore } from "@/store/app-store";
import { Users, CheckCircle, ArrowRight, Loader2, Sparkles, Hash } from "lucide-react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

export default function JoinFlubPage() {
  const params = useParams();
  const router = useRouter();
  const flubId = params.flubId as string;
  const { servers, joinServer, setActiveServer, currentUser } = useAppStore();
  
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [serverInfo, setServerInfo] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push(`/login?redirect=/join/${flubId}`);
      } else {
        // Fetch public invite info for this flub with fallback to /api/servers
        fetch(`${API_URL}/api/servers/${flubId}/invite`)
          .then((r) => {
            if (!r.ok) throw new Error("Not found on invite endpoint");
            return r.json();
          })
          .then((data) => {
            setServerInfo(data);
            setLoading(false);
          })
          .catch(() => {
            fetch(`${API_URL}/api/servers`)
              .then((r) => r.json())
              .then((list) => {
                const found = Array.isArray(list) ? list.find((s: any) => s.id === flubId) : null;
                if (found) {
                  setServerInfo(found);
                  setLoading(false);
                } else {
                  setError("This invite link is invalid or Flub was not found.");
                  setLoading(false);
                }
              })
              .catch((err) => {
                setError("Failed to load invite.");
                setLoading(false);
              });
          });
      }
    });
  }, [flubId, router]);

  const isAlreadyMember = servers.some((s) => s.id === flubId);

  const handleJoin = async () => {
    setJoining(true);
    try {
      if (!isAlreadyMember) {
        await joinServer(flubId);
      } else {
        setActiveServer(flubId);
      }
      router.push("/");
    } catch (err: any) {
      setError(err?.message || "Failed to join Flub.");
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mb-3" />
        <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Loading invite...</div>
      </div>
    );
  }

  if (error || !serverInfo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl bg-card border border-border p-8 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 mx-auto flex items-center justify-center font-bold">
            !
          </div>
          <h2 className="text-lg font-bold text-foreground">Invalid Invite</h2>
          <p className="text-xs text-muted-foreground">
            {error || "This invite link is invalid or may have expired."}
          </p>
          <button
            onClick={() => router.push("/")}
            className="w-full py-2.5 px-4 rounded-xl bg-muted text-foreground/90 hover:bg-accent text-xs font-bold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 select-none">
      <div className="w-full max-w-md rounded-2xl bg-card border border-border p-8 shadow-2xl text-center relative overflow-hidden">
        
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.12),transparent_70%)] pointer-events-none" />

        {/* Server Icon */}
        <div className="relative z-10 w-20 h-20 rounded-2xl bg-background border-2 border-border text-foreground flex items-center justify-center mx-auto mb-4 overflow-hidden shadow-lg">
          {serverInfo.icon ? (
            <img src={serverInfo.icon} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="font-black text-2xl text-emerald-400">
              {serverInfo.name ? serverInfo.name.slice(0, 2).toUpperCase() : "FL"}
            </span>
          )}
        </div>

        <span className="relative z-10 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 mb-2">
          <Sparkles className="w-3 h-3" /> Community Invitation
        </span>

        <h2 className="relative z-10 text-xl font-extrabold text-foreground tracking-tight mt-1 mb-2">
          {serverInfo.name}
        </h2>

        {/* Stats */}
        <div className="relative z-10 flex items-center justify-center gap-4 text-xs text-muted-foreground mb-6">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{serverInfo.member_count ?? 0} {serverInfo.member_count === 1 ? "member" : "members"}</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Hash className="w-3.5 h-3.5 text-muted-foreground" />
            <span>{serverInfo.channel_count || 1} channels</span>
          </span>
        </div>

        <p className="relative z-10 text-xs text-muted-foreground mb-6 leading-relaxed">
          You have been invited to join <strong className="text-foreground/90">{serverInfo.name}</strong>. Accept the invite to enter the chat rooms, share ideas, and explore courses!
        </p>

        <div className="relative z-10 space-y-2.5">
          <button
            onClick={handleJoin}
            disabled={joining}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {joining ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Joining Flub...</span>
              </>
            ) : isAlreadyMember ? (
              <>
                <span>You're Already a Member • Enter Flub</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Accept Invite & Join</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <button
            onClick={() => router.push("/")}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground/90 hover:bg-muted transition-colors"
          >
            No thanks, return home
          </button>
        </div>
      </div>
    </div>
  );
}
