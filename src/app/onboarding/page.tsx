"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowRight, Hexagon, CheckCircle2, User, Building, MapPin, Link2, Upload, Loader2, ArrowLeft, Mail, AlertCircle, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import posthog from 'posthog-js';

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

// Generic email domains that are NOT allowed
const BLOCKED_EMAIL_DOMAINS = [
  "gmail.com", "googlemail.com", "proton.me", "protonmail.com",
  "icloud.com", "me.com", "mac.com", "outlook.com", "hotmail.com",
  "live.com", "msn.com", "yahoo.com", "ymail.com", "aol.com",
  "zoho.com", "mail.com", "gmx.com", "gmx.net", "yandex.com",
  "yandex.ru", "tutanota.com", "fastmail.com", "hushmail.com",
  "inbox.com", "rediffmail.com",
];

function isGenericEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return false;
  return BLOCKED_EMAIL_DOMAINS.includes(domain);
}

async function compressImage(file: File, maxWidth = 512): Promise<Blob> {
  const quality = file.size > 2 * 1024 * 1024 ? 0.70 : file.size > 500 * 1024 ? 0.80 : 0.88;
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onerror = reject;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let w = img.width, h = img.height;
      if (w > maxWidth) { h = Math.round((maxWidth / w) * h); w = maxWidth; }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Compression failed")), "image/webp", quality);
    };
    img.src = URL.createObjectURL(file);
  });
}

export default function Onboarding() {
  const [step, setStep] = useState(0); // Start at step 0: Org Verification
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [institution, setInstitution] = useState("");
  const [website, setWebsite] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const router = useRouter();

  // Organization verification state
  const [orgName, setOrgName] = useState("");
  const [orgEmail, setOrgEmail] = useState("");
  const [orgError, setOrgError] = useState<string | null>(null);
  const [isOAuthUser, setIsOAuthUser] = useState(false);
  const [orgVerified, setOrgVerified] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSessionUser(session.user);
        setName(session.user.user_metadata?.displayName || session.user.email?.split("@")[0] || "");
        setAvatarPreview(session.user.user_metadata?.custom_avatar || session.user.user_metadata?.avatar_url || null);
        
        // Check if user came via OAuth (identities array)
        const identities = session.user.identities || [];
        const hasOAuth = identities.some((id: any) => id.provider !== "email");
        setIsOAuthUser(hasOAuth);

        // Pre-fill org data from metadata (set during email signup)
        const meta = session.user.user_metadata;
        if (meta?.org_name) {
          setOrgName(meta.org_name);
          setOrgVerified(true);
        }
        if (meta?.org_email) {
          setOrgEmail(meta.org_email);
        } else if (session.user.email && !isGenericEmail(session.user.email)) {
          // If user email is already institutional, pre-fill it
          setOrgEmail(session.user.email);
        }

        // If org is already verified (email signup with org_name), skip to step 1
        if (meta?.org_name && meta?.org_email) {
          setOrgVerified(true);
          setStep(1);
        }
      } else {
        router.push("/login");
      }
    });
  }, [router]);

  const handleOrgVerify = () => {
    setOrgError(null);
    
    if (!orgName.trim()) {
      setOrgError("Organization name is required.");
      return;
    }
    if (!orgEmail.trim() || !orgEmail.includes("@")) {
      setOrgError("A valid institutional email is required.");
      return;
    }
    if (isGenericEmail(orgEmail)) {
      setOrgError("Personal emails (Gmail, Proton, iCloud, etc.) are not accepted. Please use your institutional email (e.g. name@yourcompany.com).");
      return;
    }

    setOrgVerified(true);
    setInstitution(orgName.trim()); // Pre-fill institution from org name
    setStep(1);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      let uploadBlob: Blob = file;
      let uploadName = file.name;
      if (file.type.startsWith("image/") && file.type !== "image/gif") {
        uploadBlob = await compressImage(file);
        uploadName = file.name.replace(/\.(jpe?g|png|bmp|tiff?)$/i, ".webp") || file.name + ".webp";
      }

      const formData = new FormData();
      formData.append("file", uploadBlob, uploadName);
      const res = await fetch(API_URL + "/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setAvatarPreview(data.url);
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  const handleComplete = async () => {
    if (!sessionUser) return;
    setLoading(true);
    try {
      const syncRes = await fetch(`${API_URL}/api/users/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: sessionUser.id,
          name: name.trim(),
          avatar: avatarPreview,
          custom_avatar: avatarPreview || null,
        }),
      });
      if (!syncRes.ok) throw new Error("Failed to sync user");

      const patchRes = await fetch(`${API_URL}/api/users/${sessionUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio: bio.trim(),
          institution: institution.trim(),
          website: website.trim(),
          org_name: orgName.trim(),
          org_email: orgEmail.trim(),
        }),
      });
      if (!patchRes.ok) throw new Error("Failed to update profile details");

      await supabase.auth.updateUser({
        data: {
          onboardingComplete: true,
          displayName: name.trim(),
          custom_avatar: avatarPreview || null,
          avatar_url: avatarPreview || null,
          org_name: orgName.trim(),
          org_email: orgEmail.trim(),
        }
      });
      
      const { fetchDiscoverUsers, fetchFollowers, fetchFollowing } = useAppStore.getState();
      await fetchDiscoverUsers();
      await fetchFollowers(sessionUser.id);
      await fetchFollowing(sessionUser.id);

      posthog.capture('completed_onboarding');
      router.push("/");
    } catch (err) {
      console.error(err);
      alert("Something went wrong setting up your profile.");
      setLoading(false);
    }
  };

  if (!sessionUser) return null;

  const totalSteps = 4; // 0: Org, 1: Identity, 2: Professional, 3: Bio

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center font-sans p-6 relative overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/15 rounded-full blur-[120px] -z-10 pointer-events-none animate-float delay-700" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] -z-10 pointer-events-none animate-float delay-200" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/5 rounded-full blur-[150px] -z-10 pointer-events-none animate-pulse delay-500" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] -z-10" />
      
      {/* Floating Interactive Elements */}
      <div className="hidden md:flex absolute top-1/4 left-[10%] w-16 h-16 bg-card/40 border border-border/60 rounded-3xl items-center justify-center animate-float delay-300 backdrop-blur-xl shadow-2xl hover:scale-110 transition-transform cursor-pointer -z-10">
        <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center"><ShieldCheck className="w-4 h-4 text-emerald-500" /></div>
      </div>
      <div className="hidden md:flex absolute bottom-1/4 right-[10%] w-20 h-20 bg-card/40 border border-border/60 rounded-[40px] items-center justify-center animate-float delay-700 backdrop-blur-xl shadow-2xl hover:scale-110 transition-transform cursor-pointer -z-10">
        <User className="w-8 h-8 text-blue-500/70" />
      </div>
      <div className="hidden md:flex absolute top-1/3 right-[15%] w-12 h-12 bg-card/40 border border-border/60 rounded-full items-center justify-center animate-float delay-500 backdrop-blur-xl shadow-2xl hover:scale-110 transition-transform cursor-pointer -z-10">
        <Link2 className="w-5 h-5 text-purple-500/70" />
      </div>

      <div className="w-full max-w-xl z-10">
        <div className="flex flex-col items-center mb-12">
          <Hexagon className="w-14 h-14 fill-foreground text-foreground mb-6 drop-shadow-sm" />
          <div className="flex items-center justify-center gap-3 w-full px-8">
            <div className={`h-1 flex-1 rounded-full ${step >= 0 ? 'bg-primary' : 'bg-primary/20'} transition-colors duration-500`} />
            <div className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-primary/20'} transition-colors duration-500`} />
            <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-primary/20'} transition-colors duration-500`} />
            <div className={`h-1 flex-1 rounded-full ${step >= 3 ? 'bg-primary' : 'bg-primary/20'} transition-colors duration-500`} />
          </div>
        </div>

        <div className="bg-card/80 backdrop-blur-xl border border-border/60 rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
          
          {/* ─── STEP 0: Organization Verification ─── */}
          {step === 0 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="w-8 h-8 text-emerald-400" />
                </div>
                <h2 className="text-3xl font-bold tracking-tight mb-2">Verify Organization</h2>
                <p className="text-muted-foreground">
                  {isOAuthUser 
                    ? "Complete your registration with your institutional identity." 
                    : "Confirm your organization details to proceed."}
                </p>
              </div>

              {orgError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{orgError}</span>
                </div>
              )}

              <div className="space-y-5">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <Building className="w-4 h-4" /> Organization Name
                  </label>
                  <input 
                    type="text" 
                    value={orgName} 
                    onChange={e => setOrgName(e.target.value)}
                    className="w-full px-4 py-3.5 bg-background border border-border/60 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-sm"
                    placeholder="e.g. Acme Corp, MIT, Google"
                    autoFocus
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <Mail className="w-4 h-4" /> Institutional Email
                  </label>
                  <input 
                    type="email" 
                    value={orgEmail} 
                    onChange={e => { setOrgEmail(e.target.value); setOrgError(null); }}
                    className={`w-full px-4 py-3.5 bg-background border rounded-xl text-foreground focus:outline-none focus:ring-2 transition-all shadow-sm ${
                      orgEmail && isGenericEmail(orgEmail) 
                        ? "border-destructive/60 focus:ring-destructive focus:border-transparent" 
                        : "border-border/60 focus:ring-ring focus:border-transparent"
                    }`}
                    placeholder="name@yourorganization.com"
                  />
                  {orgEmail && isGenericEmail(orgEmail) && (
                    <p className="text-xs text-amber-400 mt-1 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Personal emails are not accepted. Use your work/school email.
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground/80 mt-1">
                    Gmail, Proton, iCloud, Outlook, Yahoo, and other personal email providers are not accepted.
                  </p>
                </div>
              </div>

              <button 
                onClick={handleOrgVerify}
                disabled={!orgName.trim() || !orgEmail.trim()}
                className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-4 shadow-md"
              >
                Verify & Continue <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* ─── STEP 1: Configure Identity ─── */}
          {step === 1 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="text-center">
                <h2 className="text-3xl font-bold tracking-tight mb-2">Configure Identity</h2>
                <p className="text-muted-foreground">Establish your presence in the global network.</p>
              </div>

              {/* Verified org badge */}
              {orgVerified && (
                <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-semibold text-emerald-400">{orgName}</span>
                  <span className="text-xs text-emerald-400/60">&mdash; {orgEmail}</span>
                </div>
              )}

              <div className="flex flex-col items-center gap-4">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-28 h-28 rounded-full object-cover border-4 border-card shadow-xl group-hover:opacity-75 transition-opacity" />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-muted flex items-center justify-center border border-border/60 shadow-xl group-hover:bg-muted/80 transition-colors">
                      <User className="w-12 h-12 text-muted-foreground group-hover:text-white transition-colors" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {uploading ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Upload className="w-6 h-6 text-white" />}
                  </div>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Profile Photo</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Display Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-3.5 bg-background border border-border/60 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-sm text-center font-medium text-lg"
                  placeholder="e.g. John Doe"
                  autoFocus
                />
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setStep(0)}
                  className="px-6 py-4 rounded-xl border border-border/60 bg-background text-foreground font-bold hover:bg-muted transition-colors flex items-center justify-center shadow-sm"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setStep(2)}
                  disabled={!name.trim() || uploading}
                  className="flex-1 py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md"
                >
                  Continue <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* ─── STEP 2: Professional Context ─── */}
          {step === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="text-center">
                <h2 className="text-3xl font-bold tracking-tight mb-2">Professional Context</h2>
                <p className="text-muted-foreground">Where are you operating from?</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2"><Building className="w-4 h-4" /> Organization / University</label>
                  <input 
                    type="text" 
                    value={institution} 
                    onChange={e => setInstitution(e.target.value)}
                    className="w-full px-4 py-3.5 bg-background border border-border/60 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-sm"
                    placeholder="e.g. Acme Corp"
                    autoFocus
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2"><Link2 className="w-4 h-4" /> Personal Website</label>
                  <input 
                    type="url" 
                    value={website} 
                    onChange={e => setWebsite(e.target.value)}
                    className="w-full px-4 py-3.5 bg-background border border-border/60 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-sm"
                    placeholder="https://example.com"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setStep(1)}
                  className="px-6 py-4 rounded-xl border border-border/60 bg-background text-foreground font-bold hover:bg-muted transition-colors flex items-center justify-center shadow-sm"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setStep(3)}
                  className="flex-1 py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-md"
                >
                  Continue <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* ─── STEP 3: Finalization ─── */}
          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="text-center">
                <h2 className="text-3xl font-bold tracking-tight mb-2">Finalization</h2>
                <p className="text-muted-foreground">Briefly introduce yourself to the network.</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2"><User className="w-4 h-4" /> Bio</label>
                <textarea 
                  value={bio} 
                  onChange={e => setBio(e.target.value)}
                  className="w-full px-4 py-3.5 bg-background border border-border/60 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-sm resize-none"
                  placeholder="I specialize in high-performance distributed systems..."
                  rows={5}
                  autoFocus
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setStep(2)}
                  className="px-6 py-4 rounded-xl border border-border/60 bg-background text-foreground font-bold hover:bg-muted transition-colors flex items-center justify-center shadow-sm"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleComplete}
                  disabled={loading}
                  className="flex-1 py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md"
                >
                  {loading ? "Deploying..." : "Initialize Workspace"} {!loading && <ArrowRight className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
