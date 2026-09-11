"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAppStore } from "@/store/app-store";
import { Users, CheckCircle, ArrowRight } from "lucide-react";

export default function JoinFlubPage() {
  const params = useParams();
  const router = useRouter();
  const flubId = params.flubId as string;
  const { servers, setActiveServer, fetchServers } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/login");
      } else {
        setLoading(false);
      }
    });
  }, [router]);

  const targetFlub = servers.find((s) => s.id === flubId);

  const handleJoin = async () => {
    setJoining(true);
    if (servers.length === 0) {
      await fetchServers();
    }
    setActiveServer(flubId);
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-xs font-bold text-zinc-400">Loading invite...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 select-none">
      <div className="w-full max-w-sm rounded-2xl bg-white border-2 border-black p-8 shadow-[0_8px_0_0_#000] text-center">
        <div className="w-16 h-16 rounded-2xl bg-black text-white flex items-center justify-center mx-auto mb-4 border-2 border-black shadow-[0_3px_0_0_#27272a]">
          <span className="font-black text-2xl">
            {targetFlub?.name ? targetFlub.name.charAt(0).toUpperCase() : "F"}
          </span>
        </div>

        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
          Community Invite
        </span>

        <h2 className="text-xl font-black text-black tracking-tight mt-1 mb-2">
          {targetFlub?.name || "You are invited to Flub"}
        </h2>

        <p className="text-xs text-zinc-500 mb-6">
          A friend invited you to join this community. Accept the invite to enter the chat room and start talking!
        </p>

        <div className="space-y-3">
          <button
            onClick={handleJoin}
            disabled={joining}
            className="btn-3d-primary w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            <span>{joining ? "Joining Flub..." : "Accept Invite & Join"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => router.push("/")}
            className="btn-3d-secondary w-full py-2.5 px-4 rounded-xl text-xs font-bold"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
