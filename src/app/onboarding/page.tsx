"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowRight, Hexagon, CheckCircle2, User, Building, MapPin, Link2 } from "lucide-react";
import { useAppStore } from "@/store/app-store";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "http://localhost:8788";

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [institution, setInstitution] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSessionUser(session.user);
        setName(session.user.user_metadata?.displayName || session.user.email?.split("@")[0] || "");
      } else {
        router.push("/login");
      }
    });
  }, [router]);

  const handleComplete = async () => {
    if (!sessionUser) return;
    setLoading(true);
    try {
      // Sync basic details
      const syncRes = await fetch(`${API_URL}/api/users/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: sessionUser.id,
          name: name.trim(),
          avatar: sessionUser.user_metadata?.avatar_url || null,
        }),
      });
      if (!syncRes.ok) throw new Error("Failed to sync user");

      // Patch extra profile info
      const patchRes = await fetch(`${API_URL}/api/users/${sessionUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio: bio.trim(),
          institution: institution.trim(),
          website: website.trim(),
        }),
      });
      if (!patchRes.ok) throw new Error("Failed to update profile details");

      await supabase.auth.updateUser({
        data: {
          onboardingComplete: true,
          displayName: name.trim(),
        }
      });
      
      const { fetchDiscoverUsers, fetchFollowers, fetchFollowing } = useAppStore.getState();
      await fetchDiscoverUsers();
      await fetchFollowers(sessionUser.id);
      await fetchFollowing(sessionUser.id);

      router.push("/");
    } catch (err) {
      console.error(err);
      alert("Something went wrong setting up your profile.");
      setLoading(false);
    }
  };

  if (!sessionUser) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center font-sans text-foreground p-6 relative overflow-hidden">
      <div className="w-full max-w-lg z-10">
        <div className="flex items-center gap-2 mb-12">
          <Hexagon className="w-6 h-6 fill-foreground text-background" />
          <span className="font-bold tracking-tight">Flub Setup</span>
        </div>

        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute top-1/2 left-0 right-0 h-px bg-border -z-10" />
          {[1, 2, 3].map((s) => (
            <div key={s} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${step >= s ? "bg-foreground text-background" : "bg-muted border border-border text-muted-foreground"}`}>
              {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
            </div>
          ))}
        </div>

        <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-2">Welcome aboard.</h2>
                <p className="text-sm text-muted-foreground">Let's set up your identity in the network.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Display Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
                  placeholder="e.g. John Doe"
                  autoFocus
                />
              </div>
              <button 
                onClick={() => setStep(2)}
                disabled={!name.trim()}
                className="w-full py-2.5 px-4 bg-foreground text-background text-sm font-bold rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2 shadow-sm"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-2">Tell us about yourself</h2>
                <p className="text-sm text-muted-foreground">Add some context to your profile.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> Organization / University</label>
                  <input 
                    type="text" 
                    value={institution} 
                    onChange={e => setInstitution(e.target.value)}
                    className="w-full px-3 py-2 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
                    placeholder="e.g. Stanford University"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5"><Link2 className="w-3.5 h-3.5" /> Website / Portfolio</label>
                  <input 
                    type="url" 
                    value={website} 
                    onChange={e => setWebsite(e.target.value)}
                    className="w-full px-3 py-2 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
                    placeholder="https://example.com"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-lg border border-border text-sm font-semibold hover:bg-muted transition-colors flex-1"
                >
                  Back
                </button>
                <button 
                  onClick={() => setStep(3)}
                  className="py-2.5 px-4 bg-foreground text-background text-sm font-bold rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-sm flex-1"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-2">The final touch</h2>
                <p className="text-sm text-muted-foreground">Write a short bio to introduce yourself.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Bio (Optional)</label>
                <textarea 
                  value={bio} 
                  onChange={e => setBio(e.target.value)}
                  className="w-full px-3 py-2 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all resize-none"
                  placeholder="I'm a software engineer interested in..."
                  rows={4}
                  autoFocus
                />
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 rounded-lg border border-border text-sm font-semibold hover:bg-muted transition-colors flex-1"
                >
                  Back
                </button>
                <button 
                  onClick={handleComplete}
                  disabled={loading}
                  className="py-2.5 px-4 bg-foreground text-background text-sm font-bold rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2 shadow-sm flex-1"
                >
                  {loading ? "Saving..." : "Enter Workspace"} {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
