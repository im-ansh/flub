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
import { FriendsView } from "@/components/friends-view";
import { CoursesTab } from "@/components/courses/courses-tab";
import { RoomsList } from "@/components/discussion-rooms/rooms-list";
import { VoiceRoomsList } from "@/components/voice/voice-rooms-list";
import { CreateServerModal } from "@/components/modals/create-server-modal";
import { CreateChannelModal } from "@/components/modals/create-channel-modal";
import { UserSettingsModal } from "@/components/modals/user-settings-modal";
import { ServerSettingsModal } from "@/components/modals/server-settings-modal";
import { useAppStore } from "@/store/app-store";
import { ArrowRight, MessageSquare, Mic, BookOpen, Users, Zap, Shield, Globe, Star, CheckCircle } from "lucide-react";

/* ─────────────────────────────── Landing Page ─────────────────────────────── */
function LandingPage() {
  const FEATURES = [
    { icon: MessageSquare, title: "Real-time Chat", desc: "Instant messaging with reactions, threads, and file sharing.", color: "from-violet-500 to-purple-600" },
    { icon: Mic, title: "Voice Rooms", desc: "Crystal-clear voice powered by Cloudflare Realtime Kit SFU.", color: "from-blue-500 to-cyan-600" },
    { icon: BookOpen, title: "Courses", desc: "Create structured courses with lectures, videos, and quizzes.", color: "from-emerald-500 to-teal-600" },
    { icon: Users, title: "Discussion Rooms", desc: "Focused topic-based discussions for deeper conversations.", color: "from-orange-500 to-amber-600" },
    { icon: Shield, title: "Secure by Default", desc: "Built on Cloudflare edge — fast, secure, globally distributed.", color: "from-rose-500 to-pink-600" },
    { icon: Globe, title: "Built for Scale", desc: "D1 database + R2 storage + Durable Objects handle any size.", color: "from-indigo-500 to-blue-600" },
  ];

  const TESTIMONIALS = [
    { name: "Sarah K.", role: "Community Manager", text: "Flub replaced 3 different tools for us. Everything just works." },
    { name: "Alex R.", role: "Educator", text: "The courses feature is incredible. My students love the built-in quizzes." },
    { name: "Dev Team", role: "Engineering", text: "Voice rooms with zero latency. Cloudflare Realtime Kit is a game changer." },
  ];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/30">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-black text-white">F</div>
            <span className="font-bold text-foreground">Flub</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium">Sign In</Link>
            <Link href="/login" className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:opacity-90 transition-opacity shadow-lg">
              Get Started <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-28 pb-24 px-6 relative">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[700px] h-[700px] bg-violet-600/8 rounded-full blur-[160px]" />
          <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-600/8 rounded-full blur-[140px]" />
          <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-emerald-600/6 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-light text-xs font-semibold text-violet-400 mb-8 animate-fade-slide-up">
            <Zap className="w-3 h-3" />
            Powered by Cloudflare Edge Network
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-foreground mb-6 animate-fade-slide-up delay-100 leading-[1.1]">
            The community platform<br />
            <span className="gradient-text">built for builders.</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-slide-up delay-200 leading-relaxed">
            Chat, voice, courses, and discussion rooms — all in one beautifully crafted platform that scales with your community.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center animate-fade-slide-up delay-300">
            <Link href="/login" className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:from-violet-500 hover:to-blue-500 transition-all shadow-2xl hover:shadow-violet-500/30 active:scale-[0.98]">
              Start for free <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#features" className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold glass-light text-foreground hover:bg-white/10 transition-all active:scale-[0.98]">
              See all features
            </a>
          </div>

          {/* Floating badges */}
          <div className="flex flex-wrap justify-center gap-3 mt-10 animate-fade-slide-up delay-400">
            {["Real-time Voice", "Edge-powered", "Open Community", "Zero Setup"].map((badge, i) => (
              <span key={badge} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-light text-xs text-muted-foreground animate-float" style={{ animationDelay: `${i * 0.5}s` }}>
                <CheckCircle className="w-3 h-3 text-emerald-400" /> {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-foreground mb-4">Everything your community needs</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">No more juggling between apps. Flub brings your entire community into one unified space.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
              <div
                key={title}
                className="glass rounded-2xl p-6 hover:border-white/20 transition-all duration-300 group cursor-default animate-fade-slide-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-600/3 to-transparent pointer-events-none" />
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex justify-center gap-0.5 mb-3">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
            </div>
            <h2 className="text-3xl font-black text-foreground">Loved by communities</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, role, text }, i) => (
              <div key={name} className="glass rounded-2xl p-6 animate-fade-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                    {name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{name}</p>
                    <p className="text-xs text-muted-foreground">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center glass rounded-3xl p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-blue-600/10 pointer-events-none" />
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
          <h2 className="text-3xl sm:text-4xl font-black text-foreground mb-4 relative">Ready to build your community?</h2>
          <p className="text-muted-foreground mb-8 relative">Join Flub today — it's free to get started.</p>
          <Link href="/login" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:from-violet-500 hover:to-blue-500 transition-all shadow-2xl hover:shadow-violet-500/30 active:scale-[0.98] relative">
            Get Started Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-black text-white text-xs">F</div>
            <span className="text-sm font-bold text-foreground">Flub</span>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 Flub. Built on Cloudflare Edge.</p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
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
              <FriendsView />
            ) : (
              <>
                <ChannelSidebar />
                <main className="flex-1 flex min-w-0 bg-background relative">
                  {renderActiveView()}
                  {activeView === "chat" && <MembersSidebar />}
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
        useAppStore.getState().setCurrentUser({
          id: session.user.id,
          name: meta?.displayName || session.user.email?.split("@")[0] || "User",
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
      if (!session) setAuthState("guest");
    });
    return () => subscription.unsubscribe();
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
