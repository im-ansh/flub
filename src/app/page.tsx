"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TopNav } from "@/components/top-nav";
import { ChannelSidebar } from "@/components/channel-sidebar";
import { ServersSidebar } from "@/components/servers-sidebar";
import { ChatArea } from "@/components/chat-area";
import { MembersSidebar } from "@/components/members-sidebar";
import { DiscoverView } from "@/components/discover-view";
import { DMView } from "@/components/dm-view";
import { CoursesTab } from "@/components/courses/courses-tab";
import { RoomsList } from "@/components/discussion-rooms/rooms-list";
import { VoiceRoomsList } from "@/components/voice/voice-rooms-list";
import { CreateServerModal } from "@/components/modals/create-server-modal";
import { CreateChannelModal } from "@/components/modals/create-channel-modal";
import { UserSettingsModal } from "@/components/modals/user-settings-modal";
import { UserProfilePanel } from "@/components/user-profile-panel";
import { FollowedSidebar } from "@/components/followed-sidebar";
import { ServerSettingsModal } from "@/components/modals/server-settings-modal";
import { useAppStore } from "@/store/app-store";
import { ArrowRight, MessageSquare, Mic, BookOpen, Users, Zap, Shield, Globe, Star, CheckCircle } from "lucide-react";

/* ─────────────────────────────── Landing Page ─────────────────────────────── */
function LandingPage() {
  const FEATURES = [
    { icon: MessageSquare, title: "Chat & Threads", desc: "Organized, real-time messaging that keeps conversations focused." },
    { icon: Mic, title: "Voice Rooms", desc: "Low-latency voice channels powered by Cloudflare." },
    { icon: BookOpen, title: "Courses", desc: "Build structured learning experiences directly in your community." },
    { icon: Users, title: "Permissions", desc: "Granular role-based access control for large groups." },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-foreground selection:text-background">
      {/* Minimal Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-foreground text-background flex items-center justify-center font-bold text-xs rounded-sm">F</div>
            <span className="font-semibold text-sm tracking-tight">Flub</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">Log in</Link>
            <Link href="/login" className="px-3 py-1.5 bg-foreground text-background text-xs font-medium rounded-md hover:opacity-90 transition-opacity">Get Flub free</Link>
          </div>
        </div>
      </nav>

      {/* Notion-style Hero */}
      <section className="pt-32 pb-20 px-6 max-w-5xl mx-auto text-center">
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-foreground mb-6 max-w-3xl mx-auto leading-[1.1]">
          Your community space,<br /> organized and calm.
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
          A single platform to chat, learn, and collaborate. Built with the speed of Cloudflare and the simplicity of a blank page.
        </p>
        <Link href="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-foreground text-background text-sm font-semibold rounded-md hover:opacity-90 transition-opacity shadow-sm">
          Get Flub free <ArrowRight className="w-4 h-4" />
        </Link>
        <p className="text-[10px] text-muted-foreground mt-4 uppercase tracking-widest font-semibold">For teams & communities of all sizes</p>
      </section>

      {/* Features Grid (Minimalist) */}
      <section className="py-20 px-6 max-w-5xl mx-auto border-t border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-4 group">
              <div className="w-10 h-10 shrink-0 bg-muted/50 rounded-md flex items-center justify-center border border-border group-hover:border-foreground/20 transition-colors">
                <Icon className="w-5 h-5 text-foreground/80" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      
      {/* Simple Footer */}
      <footer className="py-8 px-6 max-w-5xl mx-auto border-t border-border mt-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity">
            <div className="w-4 h-4 bg-foreground text-background flex items-center justify-center font-bold text-[8px] rounded-sm">F</div>
            <span className="text-xs font-semibold">Flub</span>
          </div>
          <p className="text-[10px] text-muted-foreground">© 2026 Flub Inc.</p>
        </div>
      </footer>
    </div>
  );
}

/* ─────────────────────────────── App Shell ─────────────────────────────── */
function AppShell() {
  const { activeServerId, activeView } = useAppStore();

  const renderActiveView = () => {
    switch (activeView) {
      case "chat": return <ChatArea />;
      case "courses": return <CoursesTab />;
      case "rooms": return <RoomsList />;
      case "voice": return <VoiceRoomsList />;
      default: return <ChatArea />;
    }
  };

  return (
    <>
      <div className="flex h-screen overflow-hidden bg-background">
        <ServersSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <TopNav />
          <div className="flex flex-1 overflow-hidden">
            {!activeServerId ? (
              <main className="flex-1 flex min-w-0 bg-background relative overflow-hidden">
                {activeView === "dm" ? <DMView /> : <DiscoverView />}
                <FollowedSidebar />
                <UserProfilePanel />
              </main>
            ) : (
              <>
                <ChannelSidebar />
                <main className="flex-1 flex min-w-0 bg-background relative">
                  {renderActiveView()}
                  {activeView === "chat" && <MembersSidebar />}
                  <UserProfilePanel />
                </main>
              </>
            )}
          </div>
        </div>
      </div>
      <CreateServerModal />
      <CreateChannelModal />
      <UserSettingsModal />
      <ServerSettingsModal />
    </>
  );
}

/* ─────────────────────────────── Home (router) ─────────────────────────────── */
export default function Home() {
  const [authState, setAuthState] = useState<"loading" | "authed" | "guest">("loading");
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        const meta = session.user.user_metadata;
        if (!meta?.onboardingComplete) {
          router.push("/onboarding");
          return;
        }
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8788";
        const displayName = meta?.displayName || session.user.email?.split("@")[0] || "User";
        fetch(`${API_URL}/api/users/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: session.user.id,
            name: displayName,
            avatar: meta?.avatar_url || null,
          })
        }).catch(() => {});
        fetch(`${API_URL}/api/users/${session.user.id}`)
          .then(res => res.json())
          .then(userData => {
            useAppStore.getState().setCurrentUser({
              id: session.user.id,
              name: userData.name || meta?.displayName || session.user.email?.split("@")[0] || "User",
              avatar: userData.avatar,
              bio: userData.bio,
              status: userData.status || "offline",
            });
          })
          .catch(() => {
            // Fallback
            useAppStore.getState().setCurrentUser({
              id: session.user.id,
              name: meta?.displayName || session.user.email?.split("@")[0] || "User",
            });
          });
        useAppStore.getState().fetchServers().then(() => {
          const state = useAppStore.getState();
          if (!state.activeServerId && state.servers.length > 0) {
            state.setActiveServer(state.servers[0].id);
          }
        });
        setAuthState("authed");
      } else {
        setAuthState("guest");
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAuthState("guest");
      } else {
        const meta = session.user.user_metadata;
        const displayName = meta?.displayName || session.user.email?.split("@")[0] || "User";
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8788";
        fetch(`${API_URL}/api/users/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: session.user.id,
            name: displayName,
            avatar: meta?.avatar_url || null,
          }),
        }).catch(() => {});
      }
    });
    const dmInterval = setInterval(() => {
      const u = useAppStore.getState().currentUser;
      if (u.id && u.id !== "pending") {
        useAppStore.getState().fetchDMs(u.id);
      }
    }, 4000);

    return () => {
      subscription.unsubscribe();
      clearInterval(dmInterval);
    };
  }, [router]);

  if (authState === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-black text-white text-2xl animate-pulse">F</div>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest animate-pulse">Loading Flub...</div>
        </div>
      </div>
    );
  }

  if (authState === "guest") return <LandingPage />;
  return <AppShell />;
}
