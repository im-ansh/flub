"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, AlertCircle, Building, MessageCircle, Video, Kanban, Sparkles, Network } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import posthog from 'posthog-js';
import type { Provider } from "@supabase/supabase-js";

type OAuthProvider = "google" | "github" | "figma" | "notion" | "linkedin_oidc";

// Generic email domains that are NOT allowed — only institutional/work emails
const BLOCKED_EMAIL_DOMAINS = [
  "gmail.com",
  "googlemail.com",
  "proton.me",
  "protonmail.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "yahoo.com",
  "ymail.com",
  "aol.com",
  "zoho.com",
  "mail.com",
  "gmx.com",
  "gmx.net",
  "yandex.com",
  "yandex.ru",
  "tutanota.com",
  "fastmail.com",
  "hushmail.com",
  "inbox.com",
  "rediffmail.com",
];

function isGenericEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return false;
  return BLOCKED_EMAIL_DOMAINS.includes(domain);
}

const PROVIDERS: { id: OAuthProvider; name: string; icon: React.ReactNode }[] = [
  {
    id: "google",
    name: "Google",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l2.85-2.22.81-.62Z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
      </svg>
    ),
  },
  {
    id: "github",
    name: "GitHub",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    ),
  },
  {
    id: "notion",
    name: "Notion",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
        <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L18.1 2.117c-.42-.326-.98-.7-2.055-.607L3.01 2.721c-.466.046-.56.28-.374.466l1.823 1.021Zm.793 3.358v13.904c0 .746.373 1.026 1.214.98l14.523-.84c.84-.046.933-.56.933-1.166V6.63c0-.606-.233-.933-.746-.886l-15.177.886c-.56.047-.747.327-.747.933Zm14.337.42c.093.42 0 .84-.42.886l-.7.14v10.264c-.607.327-1.166.514-1.633.514-.746 0-.933-.234-1.493-.933l-4.573-7.186v6.953l1.446.327s0 .84-1.166.84l-3.219.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.46 9.76c-.093-.42.14-1.026.793-1.073l3.452-.233 4.76 7.28V9.389l-1.213-.14c-.093-.513.28-.886.746-.933l3.452-.186-.047-.14.047.14Z" />
      </svg>
    ),
  },
  {
    id: "figma",
    name: "Figma",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5">
        <path fill="#F24E1E" d="M8.5 24c2.21 0 4-1.79 4-4v-4h-4c-2.21 0-4 1.79-4 4s1.79 4 4 4Z" />
        <path fill="#FF7262" d="M4.5 12c0-2.21 1.79-4 4-4h4v8h-4c-2.21 0-4-1.79-4-4Z" />
        <path fill="#F24E1E" d="M4.5 4c0-2.21 1.79-4 4-4h4v8h-4c-2.21 0-4-1.79-4-4Z" />
        <path fill="#A259FF" d="M12.5 0h4c2.21 0 4 1.79 4 4s-1.79 4-4 4h-4V0Z" />
        <path fill="#1ABCFE" d="M20.5 12c0 2.21-1.79 4-4 4s-4-1.79-4-4 1.79-4 4-4 4 1.79 4 4Z" />
      </svg>
    ),
  },
  {
    id: "linkedin_oidc",
    name: "LinkedIn",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5">
        <path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
      </svg>
    ),
  },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orgName, setOrgName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emailWarning, setEmailWarning] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        if (!session.user.user_metadata?.onboardingComplete) {
          router.push("/onboarding");
        } else {
          router.push("/");
        }
      }
    });
  }, [router]);

  // Live email validation
  useEffect(() => {
    if (email && email.includes("@")) {
      if (isGenericEmail(email)) {
        setEmailWarning("Personal emails are not allowed. Please use your institutional or work email (e.g. name@yourcompany.com).");
      } else {
        setEmailWarning(null);
      }
    } else {
      setEmailWarning(null);
    }
  }, [email]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Block generic emails
    if (isGenericEmail(email)) {
      setError("Personal email addresses (Gmail, Proton, iCloud, etc.) are not accepted. Please use your institutional or work email.");
      return;
    }

    // Require org name for signup
    if (isSignUp && !orgName.trim()) {
      setError("Organization name is required to create an account.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              org_name: orgName.trim(),
              org_email: email,
            }
          }
        });
        if (error) throw error;
        posthog.capture('user_signed_up');
        router.push("/onboarding");
      } else {
        const { error, data } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        posthog.identify(data.session.user.id, { email });
        posthog.capture('user_logged_in');
        
        if (!data.session.user.user_metadata?.onboardingComplete) {
          router.push("/onboarding");
        } else {
          router.push("/");
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    setOauthLoading(provider);
    setError(null);

    // Atlassian is a custom OIDC provider in Supabase
    const supabaseProvider = provider as any;

    const oauthOptions: any = {
      redirectTo: `${window.location.origin}/auth/callback`,
    };

    // Request Google Calendar scope for Google OAuth
    if (provider === "google") {
      oauthOptions.scopes = "https://www.googleapis.com/auth/calendar.readonly";
      oauthOptions.queryParams = {
        access_type: "offline",
        prompt: "consent",
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: supabaseProvider as Provider,
      options: oauthOptions,
    });
    if (error) {
      setError(error.message);
      setOauthLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex font-sans selection:bg-foreground selection:text-background">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex flex-1 relative flex-col justify-between p-12 bg-black border-r border-border overflow-hidden">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        {/* Animated Orbs */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-500/20 rounded-full blur-[100px] animate-float pointer-events-none" />
        <div className="absolute bottom-1/4 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] animate-float delay-500 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-[150px] animate-pulse delay-700 pointer-events-none" />

        {/* Floating Glass Widgets */}
        <div className="absolute top-1/3 right-1/4 w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center animate-float delay-200 backdrop-blur-xl shadow-2xl hover:scale-110 transition-transform cursor-pointer">
          <MessageCircle className="w-6 h-6 text-emerald-400" />
        </div>
        <div className="absolute bottom-1/3 left-1/4 w-20 h-20 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center animate-float delay-700 backdrop-blur-xl shadow-2xl hover:scale-110 transition-transform cursor-pointer">
          <Video className="w-8 h-8 text-blue-400" />
        </div>
        <div className="absolute top-2/3 right-1/3 w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center animate-float delay-500 backdrop-blur-xl shadow-2xl hover:scale-110 transition-transform cursor-pointer">
          <Network className="w-5 h-5 text-purple-400" />
        </div>
        <div className="absolute top-1/4 left-1/3 w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center animate-float delay-300 backdrop-blur-xl shadow-2xl hover:scale-110 transition-transform cursor-pointer">
          <Sparkles className="w-4 h-4 text-amber-400" />
        </div>
        
        <div className="relative z-10">
          <Link href="/" className="font-bold text-2xl tracking-tighter flex items-center gap-3 text-white">
            <Image src="/flub-icon.png" alt="Flub" width={36} height={36} className="rounded-lg shadow-lg hover:rotate-6 transition-transform" />
            FLUB
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <h1 className="text-4xl font-bold tracking-tight text-white mb-6 leading-tight">
            The workspace for <br/>
            high-velocity teams.
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed mb-8">
            Stop switching between chat apps, whiteboards, and project trackers. Flub brings everything into one unified, edge-optimized environment.
          </p>
          <div className="flex items-center gap-3 text-sm font-mono text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Operational Edge Network
          </div>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-12 relative bg-background">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="lg:hidden flex justify-center mb-12">
             <Link href="/" className="font-bold text-2xl tracking-tighter flex items-center gap-3">
                <Image src="/flub-icon.png" alt="Flub" width={36} height={36} className="rounded-lg" />
                FLUB
             </Link>
          </div>

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight mb-2">
              {isSignUp ? "Create your account" : "Welcome back"}
            </h2>
            <p className="text-muted-foreground text-sm">
              {isSignUp ? "Use your institutional email to deploy your workspace." : "Enter your credentials to access your workspace."}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Organization Name — shown only during signup */}
            {isSignUp && (
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5" />
                  Organization Name
                </label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full px-4 py-3 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
                  placeholder="Acme Corp / MIT / Stanford"
                  required
                />
              </div>
            )}
            
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Institutional Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-3 bg-muted/50 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                  emailWarning 
                    ? "border-amber-500/50 focus:ring-amber-500" 
                    : "border-border focus:ring-foreground"
                }`}
                placeholder="name@yourorganization.com"
                required
              />
              {emailWarning && (
                <div className="flex items-start gap-1.5 mt-1.5 text-amber-500">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <p className="text-xs font-medium">{emailWarning}</p>
                </div>
              )}
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !!emailWarning}
              className="w-full py-3 px-4 mt-2 bg-foreground text-background text-sm font-bold rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2 shadow-lg"
            >
              {loading ? "Authenticating..." : isSignUp ? "Create Account" : "Sign In"} 
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-8 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-4 text-muted-foreground font-semibold">Or continue with</span>
            </div>
          </div>

          {/* OAuth Provider Buttons - 2 column grid */}
          <div className="mt-8 grid grid-cols-2 gap-3">
            {PROVIDERS.map((provider) => (
              <button
                key={provider.id}
                onClick={() => handleOAuth(provider.id)}
                disabled={oauthLoading !== null}
                className="py-3 px-4 bg-muted/50 hover:bg-muted border border-border text-foreground text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 hover:border-foreground/20 hover:shadow-sm"
              >
                {oauthLoading === provider.id ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  provider.icon
                )}
                {provider.name}
              </button>
            ))}
          </div>

          {/* Info banner about institutional emails */}
          <div className="mt-6 p-3 rounded-lg bg-muted/50 border border-border">
            <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
              <span className="font-semibold text-foreground/70">Institutional emails only</span> — Personal emails (Gmail, Proton, iCloud, etc.) are not accepted.{" "}
              {isSignUp && "After OAuth sign-up, you’ll verify your organization."}
            </p>
          </div>

          {/* Privacy Policy Consent */}
          <p className="mt-6 text-center text-xs text-muted-foreground leading-relaxed">
            By continuing, you agree to Flub&apos;s{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground transition-colors">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground transition-colors">
              Terms of Service
            </Link>
            .
          </p>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              onClick={() => { setIsSignUp(!isSignUp); setError(null); setEmailWarning(null); }}
              className="font-bold text-foreground hover:underline transition-all"
            >
              {isSignUp ? "Sign In" : "Create one"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
