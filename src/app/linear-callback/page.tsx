"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAppStore } from "@/store/app-store";
import { CheckCircle2, AlertCircle, Loader2, Sparkles, ExternalLink } from "lucide-react";

function LinearCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { connectLinearOAuth, fetchLinearIntegration } = useAppStore();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state"); // serverId
    const error = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");

    if (error) {
      setStatus("error");
      setErrorMessage(errorDescription || error);
      return;
    }

    if (!code) {
      setStatus("error");
      setErrorMessage("No authorization code returned from Linear");
      return;
    }

    const redirectUri = window.location.origin + "/linear-callback";
    const targetServerId = state || "default";

    async function handleExchange() {
      try {
        const ok = await connectLinearOAuth(targetServerId, code as string, redirectUri);
        if (ok) {
          setStatus("success");
          if (window.opener) {
            window.opener.postMessage({ type: "LINEAR_AUTH_SUCCESS", serverId: targetServerId }, "*");
            setTimeout(() => {
              window.close();
            }, 1400);
          } else {
            setTimeout(() => {
              router.push("/");
            }, 1800);
          }
        } else {
          setStatus("error");
          setErrorMessage("Failed to exchange code with Linear backend.");
        }
      } catch (err: any) {
        setStatus("error");
        setErrorMessage(err.message || "Connection error occurred");
      }
    }

    handleExchange();
  }, [searchParams, connectLinearOAuth, router]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-card/80 backdrop-blur-xl border border-border/80 shadow-2xl rounded-2xl p-8 text-center space-y-6 relative z-10">
        {/* Logos & Connection indicator */}
        <div className="flex items-center justify-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-black text-xl text-primary shadow-sm">
            F
          </div>
          <div className="w-8 h-0.5 bg-border relative flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#5E6AD2]/20 border border-[#5E6AD2]/30 flex items-center justify-center shadow-sm">
            <svg className="w-6 h-6 text-[#5E6AD2]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.84 8.7a10.87 10.87 0 0 1 12.46-5.86 1 1 0 1 1-.44 1.95 8.87 8.87 0 0 0-10.17 4.79 1 1 0 1 1-1.85-.88zm18.32 6.6a10.87 10.87 0 0 1-12.46 5.86 1 1 0 1 1 .44-1.95 8.87 8.87 0 0 0 10.17-4.79 1 1 0 1 1 1.85.88z" />
              <path d="M12 4a8 8 0 1 0 8 8 8 8 0 0 0-8-8zm0 14a6 6 0 1 1 6-6 6 6 0 0 1-6 6z" opacity=".3" />
            </svg>
          </div>
        </div>

        {status === "loading" && (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 text-primary font-semibold text-lg">
              <Loader2 className="w-5 h-5 animate-spin" />
              Connecting Linear Workspace...
            </div>
            <p className="text-xs text-muted-foreground">
              Exchanging OAuth credentials and establishing 2-way sync bridge.
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-foreground">Linear Successfully Connected!</h2>
            <p className="text-xs text-muted-foreground">
              Your workspace, teams, and issues are now synchronized with Flub. You can close this window now.
            </p>
            <button
              onClick={() => window.close()}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
            >
              Close Window
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-foreground">Connection Error</h2>
            <p className="text-xs text-rose-400/90 bg-rose-500/5 p-3 rounded-lg border border-rose-500/20 font-mono text-left break-all">
              {errorMessage || "Failed to complete OAuth handshake."}
            </p>
            <button
              onClick={() => router.push("/")}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
            >
              Return to Flub
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LinearCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    }>
      <LinearCallbackContent />
    </Suspense>
  );
}
