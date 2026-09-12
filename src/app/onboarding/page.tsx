"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft, Check, Sparkles, Server, Hash, Mic, BookOpen, Zap, Users } from "lucide-react";
import { useAppStore } from "@/store/app-store";

const AVATAR_COLORS = [
  { label: "Violet", from: "from-violet-500", to: "to-purple-600" },
  { label: "Blue", from: "from-blue-500", to: "to-cyan-600" },
  { label: "Emerald", from: "from-emerald-500", to: "to-teal-600" },
  { label: "Orange", from: "from-orange-500", to: "to-amber-600" },
  { label: "Rose", from: "from-rose-500", to: "to-pink-600" },
  { label: "Indigo", from: "from-indigo-500", to: "to-blue-600" },
];

const STEPS = [
  { id: 1, title: "Set up your profile", subtitle: "How should people know you?" },
  { id: 2, title: "Find your community", subtitle: "Create or join a server to get started." },
  { id: 3, title: "You're all set!", subtitle: "Welcome to Flub. Let's build something great." },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState("");
  const [avatarColor, setAvatarColor] = useState(0);
  const [serverMode, setServerMode] = useState<"create" | "join">("create");
  const [serverName, setServerName] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      const name = data.user.user_metadata?.displayName || data.user.email?.split("@")[0] || "";
      setDisplayName(name);
      if (data.user.user_metadata?.onboardingComplete) router.push("/");
    });
  }, [router]);

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  const handleNext = async () => {
    if (step === 1) {
      if (!displayName.trim()) return;
      setStep(2);
    } else if (step === 2) {
      setLoading(true);
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8788";
        if (serverMode === "create" && serverName.trim()) {
          await fetch(`${API_URL}/api/servers`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: serverName.trim(),
              creatorId: user?.id,
              creatorName: displayName,
            }),
          });
        }
        // Realtime sync to D1 database
        await fetch(`${API_URL}/api/users/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: user.id,
            name: displayName.trim(),
            avatar: null,
          }),
        }).catch(() => {});

        await supabase.auth.updateUser({
          data: { displayName, avatarColor, onboardingComplete: true },
        });
        useAppStore.getState().setCurrentUser({ name: displayName });
        setStep(3);
      } finally { setLoading(false); }
    } else {
      router.push("/");
    }
  };

  const handleBack = () => { if (step > 1 && step < 3) setStep(s => s - 1); };

  const color = AVATAR_COLORS[avatarColor];
  const letter = displayName ? displayName.charAt(0).toUpperCase() : "?";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-violet-600/8 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg animate-scale-in">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-black text-white text-lg">F</div>
          <span className="font-bold text-lg">Flub</span>
        </div>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {STEPS.map((s) => (
              <div key={s.id} className="flex items-center gap-1.5">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                  step > s.id ? "bg-emerald-500 text-white" :
                  step === s.id ? "bg-gradient-to-br from-violet-500 to-blue-500 text-white shadow-lg" :
                  "bg-muted text-muted-foreground"
                }`}>
                  {step > s.id ? <Check className="w-3.5 h-3.5" /> : s.id}
                </div>
                {s.id < STEPS.length && (
                  <div className="w-24 sm:w-36 h-0.5 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full transition-all duration-700 ${step > s.id ? "w-full" : "w-0"}`} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-foreground">{STEPS[step - 1].title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{STEPS[step - 1].subtitle}</p>
          </div>

          {/* Step 1: Profile */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-slide-up">
              {/* Avatar preview */}
              <div className="flex justify-center">
                <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${color.from} ${color.to} flex items-center justify-center text-white font-black text-4xl shadow-2xl transition-all duration-300 animate-glow-pulse overflow-hidden`}>
                  {user?.user_metadata?.avatar ? <img src={user.user_metadata.avatar} alt="Avatar" className="w-full h-full object-cover" /> : letter}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleNext()}
                  placeholder="How should people call you?"
                  maxLength={32}
                  className="w-full bg-muted/50 border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Avatar Color</label>
                <div className="flex gap-2 flex-wrap">
                  {AVATAR_COLORS.map((c, i) => (
                    <button
                      key={i}
                      onClick={() => setAvatarColor(i)}
                      title={c.label}
                      className={`w-9 h-9 rounded-full bg-gradient-to-br ${c.from} ${c.to} transition-all duration-200 hover:scale-110 ${
                        avatarColor === i ? "ring-2 ring-offset-2 ring-offset-background ring-white scale-110" : ""
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Server */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-slide-up">
              <div className="flex bg-muted/50 rounded-xl p-1">
                {(["create", "join"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setServerMode(m)}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      serverMode === m ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {m === "create" ? "Create Server" : "Join Server"}
                  </button>
                ))}
              </div>

              {serverMode === "create" ? (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Server Name</label>
                  <input
                    type="text"
                    value={serverName}
                    onChange={e => setServerName(e.target.value)}
                    placeholder="My Awesome Community"
                    className="w-full bg-muted/50 border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">Give your server a great name. You can always change it later.</p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Invite Code</label>
                  <input
                    type="text"
                    placeholder="Enter an invite link or code"
                    className="w-full bg-muted/50 border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                  />
                </div>
              )}

              <button
                onClick={() => setStep(3)}
                className="w-full py-2.5 rounded-xl text-sm font-medium border border-border text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-colors"
              >
                Skip for now
              </button>
            </div>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <div className="text-center space-y-6 animate-fade-slide-up">
              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-2xl animate-glow-pulse" style={{ boxShadow: "0 0 40px rgba(16,185,129,0.4)" }}>
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-black text-foreground mb-2">Welcome, {displayName || "friend"}! 🎉</h3>
                <p className="text-sm text-muted-foreground">Your profile is set up and you're ready to explore Flub.</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-left">
                {[
                  { icon: Hash, label: "Text Channels", desc: "Chat with your community" },
                  { icon: Mic, label: "Voice Rooms", desc: "Real-time audio with RTK" },
                  { icon: BookOpen, label: "Courses", desc: "Create structured learning" },
                  { icon: Users, label: "Discussion Rooms", desc: "Focused conversations" },
                ].map(({ icon: Icon, label, desc }, i) => (
                  <div key={label} className="glass-light rounded-xl p-3 animate-fade-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
                    <Icon className="w-4 h-4 text-violet-400 mb-1.5" />
                    <p className="text-xs font-semibold text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/50">
            {step > 1 && step < 3 ? (
              <button onClick={handleBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : <div />}

            <button
              onClick={handleNext}
              disabled={loading || (step === 1 && !displayName.trim())}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-violet-500/25 active:scale-[0.98]"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {step === 3 ? "Enter Flub" : "Continue"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
