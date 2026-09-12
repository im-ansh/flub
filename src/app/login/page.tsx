"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowRight, Zap, MessageSquare, Mic, BookOpen, Users } from "lucide-react";
import Link from "next/link";

const FEATURES = [
  { icon: MessageSquare, label: "Real-time Chat" },
  { icon: Mic, label: "Voice Rooms" },
  { icon: BookOpen, label: "Courses" },
  { icon: Users, label: "Communities" },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const router = useRouter();

  const handleAuth = async () => {
    if (!email || !password) { setError("Please enter both email and password."); return; }
    setLoading(true); setError(null); setSuccess(null);
    try {
      const { data, error } = mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.session) {
        const u = data.session.user;
        const meta = u.user_metadata;
        const name = meta?.displayName || u.email?.split("@")[0] || "User";
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8788";
        fetch(`${API_URL}/api/users/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: u.id,
            name: name,
            avatar: meta?.avatar_url || null,
          }),
        }).catch(() => {});

        // Check if onboarding needed
        if (mode === "signup" || !meta?.onboardingComplete) {
          router.push("/onboarding");
        } else {
          router.push("/");
        }
      } else if (mode === "signup") {
        setSuccess("Account created! Check your email to verify, then sign in.");
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-background overflow-hidden relative select-none">
      {/* Ambient glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-16 relative">
        <div className="max-w-md w-full animate-fade-slide-right">
          <Link href="/" className="flex items-center gap-3 mb-12 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-black text-white text-xl shadow-lg group-hover:shadow-violet-500/40 transition-shadow duration-300">
              F
            </div>
            <span className="text-xl font-bold text-foreground">Flub</span>
          </Link>

          <h1 className="text-4xl font-black text-foreground leading-tight mb-4">
            Your community,<br />
            <span className="gradient-text">supercharged.</span>
          </h1>
          <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
            Chat, voice, courses, and discussion rooms — all in one beautifully crafted platform.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map(({ icon: Icon, label }, i) => (
              <div
                key={label}
                className="glass-light rounded-xl px-4 py-3 flex items-center gap-2.5 animate-fade-slide-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-blue-500/20 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-violet-400" />
                </div>
                <span className="text-sm font-medium text-foreground/80">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — auth form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-scale-in">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-black text-white text-xl">F</div>
            <span className="text-xl font-bold">Flub</span>
          </div>

          <div className="glass rounded-2xl p-8 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-1">
                {mode === "login" ? "Welcome back" : "Create account"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {mode === "login" ? "Sign in to continue to Flub." : "Join thousands of communities on Flub."}
              </p>
            </div>

            {/* Tab toggle */}
            <div className="flex bg-muted/50 rounded-xl p-1 mb-6">
              {(["login", "signup"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(null); setSuccess(null); }}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    mode === m
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m === "login" ? "Sign In" : "Sign Up"}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAuth()}
                  placeholder="you@example.com"
                  className="w-full bg-muted/50 border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAuth()}
                  placeholder="••••••••"
                  className="w-full bg-muted/50 border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 animate-fade-slide-up">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 animate-fade-slide-up">
                  {success}
                </div>
              )}

              <button
                onClick={handleAuth}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 transition-all duration-200 shadow-lg hover:shadow-violet-500/25 active:scale-[0.98] mt-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === "login" ? "Sign In" : "Create Account"}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            By continuing, you agree to our{" "}
            <span className="text-primary hover:underline cursor-pointer">Terms of Service</span>
          </p>
        </div>
      </div>
    </div>
  );
}
