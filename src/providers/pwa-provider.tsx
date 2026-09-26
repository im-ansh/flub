"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Download, X, Smartphone, Check } from "lucide-react";

interface PWAContextType {
  isInstallable: boolean;
  isInstalled: boolean;
  installApp: () => Promise<void>;
  deferredPrompt: any;
}

const PWAContext = createContext<PWAContextType>({
  isInstallable: false,
  isInstalled: false,
  installApp: async () => {},
  deferredPrompt: null
});

export function PWAProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // 1. Check if already installed in standalone mode
    if (typeof window !== "undefined") {
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches || 
        (window.navigator as any).standalone === true;
      if (isStandalone) {
        setIsInstalled(true);
      }
    }

    // 2. Register Service Worker
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.log("PWA Service Worker registered with scope:", reg.scope);
        })
        .catch((err) => {
          console.warn("Service Worker registration failed:", err);
        });
    }

    // 3. Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);

      // Check if user previously dismissed banner in localStorage
      const dismissed = localStorage.getItem("flub-pwa-dismissed");
      if (!dismissed) {
        setShowBanner(true);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
      setShowBanner(false);
      localStorage.removeItem("flub-pwa-dismissed");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstalled(true);
      setIsInstallable(false);
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  const dismissBanner = () => {
    setShowBanner(false);
    localStorage.setItem("flub-pwa-dismissed", "true");
  };

  return (
    <PWAContext.Provider value={{ isInstallable, isInstalled, installApp, deferredPrompt }}>
      {children}

      {/* Floating PWA Download Banner for Mobile / Desktop Browsers */}
      {showBanner && isInstallable && !isInstalled && (
        <div className="fixed bottom-16 sm:bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm z-50 bg-card/95 backdrop-blur-xl border border-border shadow-2xl rounded-2xl p-4 animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <img src="/flub-icon.png" alt="Flub" className="w-6 h-6 object-contain" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-foreground">Download Flub App</h4>
                <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                  Install on your phone or desktop for quick access and full-screen experience.
                </p>
              </div>
            </div>
            <button
              onClick={dismissBanner}
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-border">
            <button
              onClick={dismissBanner}
              className="flex-1 py-1.5 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-muted transition-colors text-center"
            >
              Not now
            </button>
            <button
              onClick={installApp}
              className="flex-1 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          </div>
        </div>
      )}
    </PWAContext.Provider>
  );
}

export function usePWA() {
  return useContext(PWAContext);
}
