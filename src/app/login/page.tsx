"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  const handleAuth = async (isSignUp: boolean) => {
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const { data, error } = isSignUp
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.session) {
        router.push("/");
      } else if (isSignUp) {
        setSuccess("Account created! Check your inbox if email verification is enabled.");
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 select-none">
      <div className="w-full max-w-sm rounded-lg bg-card border border-border p-8">
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-lg bg-foreground text-background flex items-center justify-center mx-auto mb-3 font-bold text-lg">
            F
          </div>
          <h2 className="text-lg font-semibold text-foreground">Welcome to Flub</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Log in or create an account to get started.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all placeholder:text-muted-foreground"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all placeholder:text-muted-foreground"
              required
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-md bg-destructive/10 border border-destructive/20 text-xs text-destructive">
              {error}
            </div>
          )}
          {success && (
            <div className="p-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              {success}
            </div>
          )}

          <div className="pt-3 space-y-2">
            <button
              onClick={() => handleAuth(false)}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium bg-foreground text-background hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {loading ? "Signing in..." : "Log In"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleAuth(true)}
              disabled={loading}
              className="w-full py-2 px-4 rounded-md text-sm font-medium border border-border text-foreground hover:bg-accent disabled:opacity-50 transition-colors"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
