"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowRight, Hexagon, CheckCircle2, User, Building, MapPin, Link2, Upload, Loader2, ArrowLeft } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import posthog from 'posthog-js';

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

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
  const [step, setStep] = useState(1);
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

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSessionUser(session.user);
        setName(session.user.user_metadata?.displayName || session.user.email?.split("@")[0] || "");
        setAvatarPreview(session.user.user_metadata?.custom_avatar || session.user.user_metadata?.avatar_url || null);
      } else {
        router.push("/login");
      }
    });
  }, [router]);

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
        }),
      });
      if (!patchRes.ok) throw new Error("Failed to update profile details");

      await supabase.auth.updateUser({
        data: {
          onboardingComplete: true,
          displayName: name.trim(),
          custom_avatar: avatarPreview || null,
          avatar_url: avatarPreview || null,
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

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center font-sans p-6 relative overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-zinc-900/40 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] -z-10" />

      <div className="w-full max-w-xl z-10">
        <div className="flex flex-col items-center mb-12">
          <Hexagon className="w-12 h-12 fill-white text-white mb-4" />
          <div className="flex items-center justify-center gap-3 w-full px-8">
            <div className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-white' : 'bg-white/10'} transition-colors duration-500`} />
            <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-white' : 'bg-white/10'} transition-colors duration-500`} />
            <div className={`h-1 flex-1 rounded-full ${step >= 3 ? 'bg-white' : 'bg-white/10'} transition-colors duration-500`} />
          </div>
        </div>

        <div className="bg-[#050505] border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          {step === 1 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="text-center">
                <h2 className="text-3xl font-bold tracking-tight mb-2">Configure Identity</h2>
                <p className="text-zinc-400">Establish your presence in the global network.</p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-28 h-28 rounded-full object-cover border-4 border-[#050505] shadow-xl group-hover:opacity-75 transition-opacity" />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-white/5 flex items-center justify-center border border-white/10 shadow-xl group-hover:bg-white/10 transition-colors">
                      <User className="w-12 h-12 text-zinc-500 group-hover:text-white transition-colors" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {uploading ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Upload className="w-6 h-6 text-white" />}
                  </div>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Profile Photo</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Display Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all text-center font-medium text-lg"
                  placeholder="e.g. John Doe"
                  autoFocus
                />
              </div>

              <button 
                onClick={() => setStep(2)}
                disabled={!name.trim() || uploading}
                className="w-full py-4 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-4"
              >
                Continue <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="text-center">
                <h2 className="text-3xl font-bold tracking-tight mb-2">Professional Context</h2>
                <p className="text-zinc-400">Where are you operating from?</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Building className="w-4 h-4" /> Organization / University</label>
                  <input 
                    type="text" 
                    value={institution} 
                    onChange={e => setInstitution(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all"
                    placeholder="e.g. Acme Corp"
                    autoFocus
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Link2 className="w-4 h-4" /> Personal Website</label>
                  <input 
                    type="url" 
                    value={website} 
                    onChange={e => setWebsite(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all"
                    placeholder="https://example.com"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setStep(1)}
                  className="px-6 py-4 rounded-lg border border-white/10 text-white font-bold hover:bg-white/5 transition-colors flex items-center justify-center"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setStep(3)}
                  className="flex-1 py-4 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
                >
                  Continue <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="text-center">
                <h2 className="text-3xl font-bold tracking-tight mb-2">Finalization</h2>
                <p className="text-zinc-400">Briefly introduce yourself to the network.</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><User className="w-4 h-4" /> Bio</label>
                <textarea 
                  value={bio} 
                  onChange={e => setBio(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all resize-none"
                  placeholder="I specialize in high-performance distributed systems..."
                  rows={5}
                  autoFocus
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setStep(2)}
                  className="px-6 py-4 rounded-lg border border-white/10 text-white font-bold hover:bg-white/5 transition-colors flex items-center justify-center"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleComplete}
                  disabled={loading}
                  className="flex-1 py-4 bg-emerald-500 text-black font-bold rounded-lg hover:bg-emerald-400 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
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
