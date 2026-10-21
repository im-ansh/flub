"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight, Sparkles, Users, MessageSquare, Mic, Volume2,
  Code2, CheckCircle2, ChevronDown, ChevronRight, Play, Zap,
  Shield, Globe, Terminal, Calendar, Layers, Hash, BookOpen,
  ListTodo, Star, Quote, ArrowUpRight, Copy, Check, Lock, Radio,
  GitPullRequest, Database, ExternalLink, RefreshCw, GitBranch,
  FolderGit2, CheckCircle, Clock, Cpu, Server, Activity
} from "lucide-react";

/* ─── Official Vector Logos for GitHub & Notion ─── */
function GitHubLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-label="GitHub">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function NotionLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-label="Notion">
      <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.093-.373L17.784 1.78c-.56-.42-1.307-.793-2.427-.7l-12.375.84c-.466.046-.56.28-.373.466l1.85 1.822zm-1.073 3.638v14.458c0 .84.466 1.213 1.306 1.166l14.055-.84c.84-.046 1.12-.56 1.12-1.306V6.96c0-.653-.373-.933-.933-.886L3.906 6.96c-.327.046-.52.327-.52.886zm13.495 1.493c.093.42 0 .84-.42.886l-.98.233v9.888c-.653.373-1.306.56-1.866.56-.933 0-1.353-.28-1.96-.98l-5.178-8.163v8.303l1.727.373s0 .7-.98.7l-3.312.187c-.093-.187 0-.653.373-.746l1.166-.28V9.892l-1.446-.14c-.093-.42.14-.84.606-.886l3.778-.233 5.411 8.35V9.425l-1.586-.233c-.093-.42.14-.84.606-.886l4.24-.28z" />
    </svg>
  );
}

/* ─── Flub Brand Component (Circular F badge + bold lowercase flub) ─── */
function FlubBrand({ lightMode = true, size = "md" }: { lightMode?: boolean; size?: "sm" | "md" | "lg" }) {
  const isDark = !lightMode;
  const iconSize = size === "sm" ? "w-6 h-6 text-xs" : size === "lg" ? "w-9 h-9 text-base" : "w-8 h-8 text-sm";
  const textSize = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="flex items-center gap-2.5 select-none font-sans">
      <div className={`${iconSize} rounded-full flex items-center justify-center font-sans font-black leading-none shrink-0 shadow-xs transition-transform hover:scale-105 ${
        isDark ? "bg-white text-neutral-950" : "bg-neutral-900 text-white"
      }`}>
        <span className="font-sans font-black translate-y-[-0.5px]">F</span>
      </div>
      <span className={`font-sans font-black ${textSize} tracking-tight leading-none ${
        isDark ? "text-white" : "text-neutral-900"
      }`}>
        flub
      </span>
    </div>
  );
}

/* ─── Metric Counter (Values with Precision Subtext) ─── */
function MetricStat({ value, suffix = "", label }: { value: number; suffix?: string; label: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) {
        setStarted(true);
        let start = 0;
        const duration = 1600;
        const startTime = Date.now();
        const anim = () => {
          const progress = Math.min((Date.now() - startTime) / duration, 1);
          const ease = 1 - Math.pow(1 - progress, 3);
          setCount(Math.floor(ease * value));
          if (progress < 1) requestAnimationFrame(anim);
        };
        requestAnimationFrame(anim);
      }
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, started]);

  return (
    <div ref={ref} className="flex flex-col">
      <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900">
        {count}{suffix}
      </div>
      <div className="text-xs font-mono text-neutral-500 mt-1 uppercase tracking-wider">
        {label}
      </div>
    </div>
  );
}

export function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeHeroTab, setActiveHeroTab] = useState<"chat" | "voice" | "courses" | "kanban">("chat");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeIntegrationTab, setActiveIntegrationTab] = useState<"both" | "github" | "notion">("both");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 25);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleCopyCode = () => {
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-neutral-900 font-sans selection:bg-neutral-900 selection:text-white antialiased overflow-x-hidden relative">

      {/* Grid Blueprint & Ambient Background Lighting (Inspired by Terminal Grotesque Grid Specimen) */}
      <div className="absolute top-0 inset-x-0 h-[920px] pointer-events-none overflow-hidden select-none">
        {/* Subtle dot matrix grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#d1d5db_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />
        {/* Soft atmospheric glow */}
        <div className="absolute -top-[340px] left-1/2 -translate-x-1/2 w-[1180px] h-[700px] bg-gradient-to-b from-indigo-100/50 via-purple-50/30 to-transparent blur-3xl opacity-75" />
        <div className="absolute top-44 left-1/4 w-80 h-80 bg-sky-100/40 rounded-full blur-3xl opacity-50" />
        <div className="absolute top-60 right-1/4 w-96 h-96 bg-rose-100/30 rounded-full blur-3xl opacity-50" />
      </div>

      {/* ─────────────────── 1. FLOATING HEADER / NAVBAR ─────────────────── */}
      <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 px-4 sm:px-6 ${
        scrolled ? "py-3 bg-white/85 backdrop-blur-md border-b border-neutral-200/70 shadow-xs" : "py-5 bg-transparent"
      }`}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <FlubBrand lightMode={true} />
            <span className="hidden sm:inline-flex items-center ml-2 px-2 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-[10px] font-mono text-neutral-600 font-medium tracking-tight">
              v2.4
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600 font-sans">
            <a href="#features" className="hover:text-neutral-950 transition-colors">Features</a>
            <a href="#voice" className="hover:text-neutral-950 transition-colors">Spatial Voice</a>
            <a href="#integrations" className="hover:text-neutral-950 transition-colors">Integrations</a>
            <a href="#courses" className="hover:text-neutral-950 transition-colors">Courses</a>
            <a href="#network" className="hover:text-neutral-950 transition-colors">Infrastructure</a>
            <a href="#faq" className="hover:text-neutral-950 transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-3 font-sans">
            <Link
              href="/login"
              className="text-sm font-medium text-neutral-700 hover:text-neutral-950 px-3 py-1.5 rounded-lg transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold shadow-xs hover:shadow-md transition-all group active:scale-95"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </header>

      {/* ─────────────────── 2. HERO SECTION ─────────────────── */}
      <section className="pt-32 sm:pt-40 pb-20 sm:pb-28 px-6 relative z-10 max-w-6xl mx-auto text-center">
        
        {/* Announcement Pill with Terminal Subtext */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-neutral-200/90 bg-white/90 backdrop-blur shadow-2xs hover:border-neutral-300 transition-colors cursor-pointer mb-7 select-none"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-mono font-medium text-neutral-700 tracking-tight">
            FLUB // 2.0 RELEASE
          </span>
          <span className="text-neutral-300">•</span>
          <span className="text-xs text-neutral-700 font-medium flex items-center gap-1 font-sans">
            The real-time platform for communities <ArrowRight className="w-3 h-3 text-neutral-400" />
          </span>
        </motion.div>

        {/* Hero Title in Michelangelus Italic */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-serif italic text-5xl sm:text-6xl md:text-7xl lg:text-[78px] font-normal tracking-tight text-neutral-900 leading-[1.06] max-w-4xl mx-auto text-balance"
        >
          The real-time platform for modern communities &amp; creators
        </motion.h1>

        {/* Hero Subtitle in Geist Sans */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-base sm:text-lg md:text-xl text-neutral-600 max-w-2xl mx-auto leading-relaxed text-balance font-sans font-normal"
        >
          One unified canvas bringing together threaded conversations, crystal-clear spatial audio, interactive code courses, and native GitHub &amp; Notion Kanban sync. Zero friction, zero bloat.
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5 font-sans"
        >
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-medium text-sm shadow-md hover:shadow-lg transition-all group active:scale-98"
          >
            <span>Start for Free</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-200/90 font-medium text-sm shadow-2xs hover:border-neutral-300 transition-all"
          >
            <Play className="w-3.5 h-3.5 text-neutral-700 fill-neutral-700" />
            <span>Explore Demo Flub</span>
          </Link>
        </motion.div>

        {/* Trust sub-strip with Geist Mono sub-text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-5 flex items-center justify-center gap-4 text-xs font-mono text-neutral-400 select-none"
        >
          <span>✓ Free for cohorts</span>
          <span>•</span>
          <span>✓ Sub-20ms audio</span>
          <span>•</span>
          <span>✓ GitHub &amp; Notion sync</span>
        </motion.div>

        {/* ─────────────────── HERO APP WINDOW MOCKUP ─────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="mt-14 rounded-2xl border border-neutral-200/90 bg-white shadow-[0_20px_70px_rgba(0,0,0,0.08)] overflow-hidden text-left relative"
        >
          {/* Top Window Bar */}
          <div className="h-11 bg-neutral-50/90 border-b border-neutral-200/70 px-4 flex items-center justify-between select-none">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-400/80" />
              <div className="w-3 h-3 rounded-full bg-amber-400/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
              <span className="ml-2 text-xs font-mono text-neutral-400 font-medium">flub.app/creative-engineers</span>
            </div>

            {/* Interactive Feature Tabs */}
            <div className="flex items-center gap-1 bg-neutral-200/60 p-0.5 rounded-lg font-sans">
              <button
                onClick={() => setActiveHeroTab("chat")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeHeroTab === "chat" ? "bg-white text-neutral-900 shadow-2xs font-semibold" : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <Hash className="w-3 h-3" /> Chat
              </button>
              <button
                onClick={() => setActiveHeroTab("voice")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeHeroTab === "voice" ? "bg-white text-neutral-900 shadow-2xs font-semibold" : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <Volume2 className="w-3 h-3 text-neutral-900" /> Voice
              </button>
              <button
                onClick={() => setActiveHeroTab("courses")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeHeroTab === "courses" ? "bg-white text-neutral-900 shadow-2xs font-semibold" : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <BookOpen className="w-3 h-3" /> Courses
              </button>
              <button
                onClick={() => setActiveHeroTab("kanban")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeHeroTab === "kanban" ? "bg-white text-neutral-900 shadow-2xs font-semibold" : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <ListTodo className="w-3 h-3" /> Kanban
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-neutral-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>32 ONLINE</span>
            </div>
          </div>

          {/* Window Body Grid */}
          <div className="grid grid-cols-12 min-h-[460px] bg-white divide-x divide-neutral-100">
            
            {/* Sidebar Channels */}
            <div className="hidden md:block col-span-3 p-3 bg-neutral-50/40 select-none font-sans">
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-neutral-200/50 mb-3">
                <div className="w-5 h-5 rounded-full bg-neutral-900 text-white flex items-center justify-center font-bold text-[10px]">C</div>
                <span className="font-semibold text-xs text-neutral-900 truncate font-sans">Creative Engineers</span>
              </div>

              <div className="space-y-4 text-xs font-medium text-neutral-500">
                <div>
                  <div className="px-2 text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">CHANNELS</div>
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between px-2 py-1.5 rounded-md bg-neutral-900 text-white font-medium shadow-2xs">
                      <span className="flex items-center gap-1.5"><Hash className="w-3.5 h-3.5 text-neutral-400" /> general</span>
                      <span className="text-[10px] font-mono bg-white/20 px-1 rounded">12</span>
                    </div>
                    <div className="flex items-center px-2 py-1.5 rounded-md text-neutral-600 hover:bg-neutral-100/70 transition-colors">
                      <span className="flex items-center gap-1.5"><Hash className="w-3.5 h-3.5 text-neutral-400" /> showcase</span>
                    </div>
                    <div className="flex items-center px-2 py-1.5 rounded-md text-neutral-600 hover:bg-neutral-100/70 transition-colors">
                      <span className="flex items-center gap-1.5"><Hash className="w-3.5 h-3.5 text-neutral-400" /> dev-discussions</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="px-2 text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">VOICE ROOMS</div>
                  <div className="flex items-center justify-between px-2 py-1.5 rounded-md bg-neutral-100 text-neutral-900 border border-neutral-200">
                    <span className="flex items-center gap-1.5 font-semibold"><Mic className="w-3.5 h-3.5 text-neutral-900" /> Studio Huddle</span>
                    <span className="text-[10px] font-mono bg-neutral-200 text-neutral-900 px-1 rounded font-bold">4 live</span>
                  </div>
                </div>

                <div>
                  <div className="px-2 text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">INTEGRATIONS</div>
                  <div className="space-y-1.5 px-2 text-[11px] text-neutral-600">
                    <div className="flex items-center gap-2">
                      <GitHubLogo className="w-3.5 h-3.5 text-neutral-900" />
                      <span className="truncate">flub-community/web</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <NotionLogo className="w-3.5 h-3.5 text-neutral-900" />
                      <span className="truncate">Sprint 14 Database</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Interactive Stage */}
            <div className="col-span-12 md:col-span-6 p-5 flex flex-col justify-between bg-white font-sans">
              {activeHeroTab === "chat" && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Message 1 */}
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs font-sans">
                      S
                    </div>
                    <div className="flex-1 min-w-0 font-sans">
                      <div className="flex items-baseline gap-2">
                        <span className="font-semibold text-xs text-neutral-900">Sarah Lin</span>
                        <span className="text-[10px] font-mono text-neutral-400">10:42 AM</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-700 font-semibold">Lead</span>
                      </div>
                      <p className="text-xs text-neutral-700 mt-1 leading-relaxed">
                        Just deployed the real-time audio pipeline to our edge servers. Latency dropped down to 14ms globally! 🚀
                      </p>
                      <div className="mt-2 p-2.5 rounded-lg bg-neutral-50 border border-neutral-200/60 font-mono text-[11px] text-neutral-800 flex items-center justify-between">
                        <code>flub.connect(&#123; room: "studio-1", spatial: true &#125;)</code>
                        <span className="text-[10px] text-emerald-600 font-bold font-mono">✓ 14ms</span>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5 font-mono text-xs">
                        <span className="px-2 py-0.5 rounded-full border border-neutral-200 bg-neutral-50 text-[11px] text-neutral-700">🔥 8</span>
                        <span className="px-2 py-0.5 rounded-full border border-neutral-200 bg-neutral-50 text-[11px] text-neutral-700">⚡ 5</span>
                        <span className="px-2 py-0.5 rounded-full border border-neutral-200 bg-neutral-50 text-[11px] text-neutral-700">❤️ 12</span>
                      </div>
                    </div>
                  </div>

                  {/* Message 2 */}
                  <div className="flex items-start gap-3 pt-2 border-t border-neutral-100">
                    <div className="w-8 h-8 rounded-full bg-neutral-900 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs font-sans">
                      A
                    </div>
                    <div className="flex-1 min-w-0 font-sans">
                      <div className="flex items-baseline gap-2">
                        <span className="font-semibold text-xs text-neutral-900">Alex Chen</span>
                        <span className="text-[10px] font-mono text-neutral-400">10:44 AM</span>
                      </div>
                      <p className="text-xs text-neutral-700 mt-1 leading-relaxed">
                        Audio quality is lossless. I just joined from Tokyo and it sounds like everyone is sitting right next to me in the studio.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeHeroTab === "voice" && (
                <div className="space-y-4 animate-in fade-in duration-200 text-center py-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-900 text-xs font-mono font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    LIVE SPATIAL MESH
                  </div>
                  <h4 className="font-serif italic text-2xl font-normal text-neutral-900">Studio Audio Huddle</h4>
                  
                  {/* Waveform Graphic */}
                  <div className="h-24 bg-neutral-950 rounded-xl p-4 flex items-center justify-center gap-1.5 overflow-hidden relative shadow-inner">
                    {[40, 65, 30, 85, 95, 60, 45, 90, 100, 75, 50, 80, 95, 60, 40, 70, 85, 30, 90, 60].map((h, i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [`${h * 0.4}%`, `${h}%`, `${h * 0.3}%`] }}
                        transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.05 }}
                        className="w-1.5 rounded-full bg-gradient-to-t from-cyan-400 via-blue-500 to-purple-500"
                      />
                    ))}
                    <div className="absolute bottom-2 left-3 text-[10px] font-mono text-neutral-400">48kHz Lossless Opus</div>
                    <div className="absolute bottom-2 right-3 text-[10px] font-mono text-emerald-400 font-bold">14ms Ping</div>
                  </div>

                  <div className="flex items-center justify-center gap-3 pt-2 font-sans">
                    <div className="flex -space-x-2">
                      <div className="w-7 h-7 rounded-full bg-purple-500 border-2 border-white text-white text-[10px] flex items-center justify-center font-bold">S</div>
                      <div className="w-7 h-7 rounded-full bg-blue-500 border-2 border-white text-white text-[10px] flex items-center justify-center font-bold">A</div>
                      <div className="w-7 h-7 rounded-full bg-amber-500 border-2 border-white text-white text-[10px] flex items-center justify-center font-bold">M</div>
                      <div className="w-7 h-7 rounded-full bg-neutral-900 border-2 border-white text-white text-[10px] flex items-center justify-center font-bold">E</div>
                    </div>
                    <span className="text-xs text-neutral-500 font-medium">4 participants active</span>
                  </div>
                </div>
              )}

              {activeHeroTab === "courses" && (
                <div className="space-y-3 animate-in fade-in duration-200 font-sans">
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                    <div>
                      <h4 className="font-semibold text-xs text-neutral-900">Lesson 4: WebSocket Real-time Broadcasting</h4>
                      <p className="text-[10px] text-neutral-500 font-mono">Module 2 • Distributed State</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-bold">RUNNING</span>
                  </div>
                  <div className="p-3 rounded-lg bg-neutral-950 font-mono text-[11px] text-neutral-300 leading-relaxed shadow-sm">
                    <div>$ flub compile playground.ts</div>
                    <div className="text-white">[10:45:01] Worker connected to durable object instance</div>
                    <div className="text-emerald-400">✓ Broadcast emitted to 128 client sockets</div>
                    <div className="text-emerald-400">✓ All tests passed (3/3) in 8ms</div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-600 pt-1 font-sans">
                    <span className="font-mono text-[11px]">Progress: 80% Complete</span>
                    <button className="px-3 py-1 rounded-md bg-neutral-900 text-white font-medium text-xs hover:bg-neutral-800 transition-colors cursor-pointer">Next Exercise →</button>
                  </div>
                </div>
              )}

              {activeHeroTab === "kanban" && (
                <div className="space-y-3 animate-in fade-in duration-200 font-sans">
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                    <h4 className="font-semibold text-xs text-neutral-900 flex items-center gap-1.5">
                      <ListTodo className="w-3.5 h-3.5 text-neutral-500" /> Sprint 14 Kanban
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-neutral-800 font-semibold bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded flex items-center gap-1">
                        <GitHubLogo className="w-2.5 h-2.5" /> GitHub Synced
                      </span>
                      <span className="text-[10px] font-mono text-neutral-800 font-semibold bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded flex items-center gap-1">
                        <NotionLogo className="w-2.5 h-2.5" /> Notion 2-Way
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg border border-neutral-200/80 bg-neutral-50/60">
                      <div className="text-[10px] font-mono uppercase text-neutral-400 mb-1.5 font-bold">IN PROGRESS (2)</div>
                      <div className="p-2 rounded bg-white border border-neutral-200 shadow-2xs text-[11px] font-medium text-neutral-800 mb-1.5">
                        <span className="text-neutral-500 font-mono text-[10px]">#42</span> Refactor spatial voice mixer
                      </div>
                      <div className="p-2 rounded bg-white border border-neutral-200 shadow-2xs text-[11px] font-medium text-neutral-800">
                        <span className="text-neutral-500 font-mono text-[10px]">#45</span> Notion sync conflict handler
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg border border-neutral-200/80 bg-emerald-50/30">
                      <div className="text-[10px] font-mono uppercase text-emerald-800 mb-1.5 font-bold">DONE (5)</div>
                      <div className="p-2 rounded bg-white border border-emerald-200 shadow-2xs text-[11px] font-medium text-neutral-800 line-through text-neutral-400">
                        Deploy role permissions modal
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Chat Input Placeholder */}
              <div className="pt-3 border-t border-neutral-100 flex items-center gap-2 font-sans">
                <div className="flex-1 bg-neutral-100/80 border border-neutral-200/60 rounded-lg px-3 py-2 text-xs text-neutral-400 flex items-center justify-between">
                  <span>Type a message or paste code...</span>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-400">
                    <span>⌘K</span>
                  </div>
                </div>
                <button className="px-3 py-2 rounded-lg bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors cursor-pointer">
                  Send
                </button>
              </div>
            </div>

            {/* Right Members Sidebar */}
            <div className="hidden lg:block col-span-3 p-3 bg-neutral-50/40 select-none text-xs font-sans">
              <div className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-2 px-1 font-bold">
                ONLINE MEMBERS (4)
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 p-1.5 rounded-md hover:bg-neutral-100/60">
                  <div className="relative">
                    <div className="w-6 h-6 rounded-full bg-indigo-500 text-white font-bold text-[10px] flex items-center justify-center font-sans">S</div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-neutral-800 text-[11px] truncate">Sarah Lin</div>
                    <div className="text-[9px] text-neutral-400 truncate font-mono">coding web audio</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-1.5 rounded-md hover:bg-neutral-100/60">
                  <div className="relative">
                    <div className="w-6 h-6 rounded-full bg-neutral-900 text-white font-bold text-[10px] flex items-center justify-center font-sans">A</div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-neutral-800 text-[11px] truncate">Alex Chen</div>
                    <div className="text-[9px] text-neutral-400 truncate font-mono">listening in Studio</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-1.5 rounded-md hover:bg-neutral-100/60">
                  <div className="relative">
                    <div className="w-6 h-6 rounded-full bg-amber-500 text-white font-bold text-[10px] flex items-center justify-center font-sans">M</div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-neutral-800 text-[11px] truncate">Maya Patel</div>
                    <div className="text-[9px] text-neutral-400 truncate font-mono">reviewing PRs</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Status Bar matching reference */}
          <div className="h-9 bg-neutral-950 text-neutral-400 px-4 flex items-center justify-between text-[11px] font-mono border-t border-neutral-900 select-none">
            <div className="flex items-center gap-2 text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Edge Mesh: Global Anycast Active (300+ PoPs)</span>
            </div>
            <div className="flex items-center gap-4 text-neutral-400">
              <span>LATENCY: <strong className="text-emerald-400">14ms</strong></span>
              <span>AUDIO: <strong className="text-white">48kHz Lossless</strong></span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ─────────────────── 3. LOGO CLOUD / SOCIAL PROOF ─────────────────── */}
      <section className="py-14 border-y border-neutral-200/60 bg-white/50 backdrop-blur-xs select-none">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-neutral-400 mb-8">
            Trusted by forward-thinking teams, universities &amp; open-source communities
          </p>
          <div className="flex flex-wrap items-center justify-center gap-10 md:gap-14 opacity-60 grayscale hover:grayscale-0 transition-all duration-300">
            <span className="font-mono font-bold text-lg tracking-tighter text-neutral-800">▲ Next.js</span>
            <span className="font-mono font-bold text-lg tracking-tighter text-neutral-800">☁ Cloudflare</span>
            <span className="font-mono font-bold text-lg tracking-tighter text-neutral-800">⚡ Supabase</span>
            <span className="font-mono font-bold text-lg tracking-tighter text-neutral-800">⬢ Vercel</span>
            <span className="font-mono font-bold text-lg tracking-tighter text-neutral-800">◈ Stripe</span>
            <span className="font-mono font-bold text-lg tracking-tighter text-neutral-800">⌘ Linear</span>
            <span className="font-mono font-bold text-lg tracking-tighter text-neutral-800">❖ Figma</span>
          </div>
        </div>
      </section>

      {/* ─────────────────── 4. CONNECTED ECOSYSTEM MANIFESTO (Michelangelus Italic) ─────────────────── */}
      <section className="py-24 sm:py-32 px-6 max-w-5xl mx-auto text-center relative">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-600 text-xs font-mono mb-8 select-none">
          <span>THE UNIFIED CANVAS</span>
        </div>

        <div className="relative py-6">
          <h2 className="font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-900 leading-snug max-w-3xl mx-auto text-balance">
            &ldquo;Flub replaces the chaos of five disconnected tools with one fluid canvas built for deep work and instant connection.&rdquo;
          </h2>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-mono text-neutral-500">
            <span className="px-3 py-1.5 rounded-full bg-white border border-neutral-200 shadow-2xs text-neutral-800 font-semibold">💬 Real-Time Chat</span>
            <span className="text-neutral-300">+</span>
            <span className="px-3 py-1.5 rounded-full bg-white border border-neutral-200 shadow-2xs text-neutral-800 font-semibold">🎙️ Spatial Audio</span>
            <span className="text-neutral-300">+</span>
            <span className="px-3 py-1.5 rounded-full bg-white border border-neutral-200 shadow-2xs text-neutral-800 font-semibold">📚 Live Courses</span>
            <span className="text-neutral-300">+</span>
            <span className="px-3 py-1.5 rounded-full bg-white border border-neutral-200 shadow-2xs text-neutral-800 font-semibold flex items-center gap-1.5">
              <GitHubLogo className="w-3 h-3 text-neutral-900" /> GitHub &amp; <NotionLogo className="w-3 h-3 text-neutral-900" /> Notion Kanban
            </span>
          </div>
        </div>
      </section>

      {/* ─────────────────── 5. FEATURE 1: REAL-TIME MESSAGING ─────────────────── */}
      <section id="features" className="py-20 sm:py-28 px-6 max-w-6xl mx-auto">
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold uppercase text-neutral-900 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
            01 / REAL-TIME MESSAGING
          </span>
          <h3 className="font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-900 mt-4 leading-tight">
            Conversations structured for depth and velocity
          </h3>
          <p className="text-neutral-600 text-base max-w-2xl mt-3 leading-relaxed font-sans">
            No more lost context. Flub offers message branching, math formula KaTeX rendering, syntax highlighted code previews, and emoji reactions with instant WebSockets broadcast.
          </p>
        </div>

        {/* Feature 1 Showcase Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-10 shadow-sm hover:shadow-md transition-shadow font-sans">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4 font-sans">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-neutral-900" />
                  <span className="font-mono text-xs font-semibold text-neutral-800">Threaded Reply Branching</span>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed font-sans">
                  Branch off any message into a dedicated side drawer. Keep main channels tidy while engineering discussions dig into root causes.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className="font-mono text-xs font-semibold text-neutral-800">Interactive LaTeX Math &amp; Code Blocks</span>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed font-sans">
                  First-class support for mathematical notation and executable code snippets with instant copy buttons and dark syntax themes.
                </p>
              </div>

              <div className="pt-2">
                <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-neutral-900 hover:text-neutral-600 transition-colors">
                  EXPLORE CHAT CAPABILITIES <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Code / Chat Preview */}
            <div className="rounded-xl bg-neutral-950 p-5 text-white font-mono text-xs shadow-lg">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800 text-neutral-400 text-[11px]">
                <span>thread-branch #74</span>
                <button onClick={handleCopyCode} className="flex items-center gap-1 text-neutral-400 hover:text-white transition-colors cursor-pointer">
                  {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="pt-4 space-y-3 font-mono">
                <div className="text-neutral-400">// KaTeX formula rendered inline</div>
                <div className="text-purple-400">e^(i*pi) + 1 = 0</div>
                <div className="text-neutral-400 pt-2">// Instant reaction broadcast</div>
                <div className="text-neutral-300">ws.send(JSON.stringify(&#123; type: "REACTION_ADD", emoji: "🔥" &#125;))</div>
                <div className="flex gap-2 pt-3">
                  <span className="bg-neutral-800/80 px-2 py-1 rounded text-[11px] text-white">🔥 14</span>
                  <span className="bg-neutral-800/80 px-2 py-1 rounded text-[11px] text-white">✨ 9</span>
                  <span className="bg-neutral-800/80 px-2 py-1 rounded text-[11px] text-white">🚀 23</span>
                </div>
              </div>
            </div>
          </div>

          {/* Testimonial Quote Footer */}
          <div className="mt-8 pt-6 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500 font-sans">
            <div className="flex items-center gap-3">
              <Quote className="w-4 h-4 text-neutral-400 shrink-0" />
              <span className="italic text-neutral-700">&ldquo;The message threading and KaTeX equations made Flub the obvious choice for our mathematics research hub.&rdquo;</span>
            </div>
            <span className="font-mono text-neutral-400 hidden sm:inline text-right">— Dr. Robert Hayes, MIT</span>
          </div>
        </div>
      </section>

      {/* ─────────────────── 6. FEATURE 2: SPATIAL AUDIO ─────────────────── */}
      <section id="voice" className="py-20 sm:py-28 px-6 max-w-6xl mx-auto">
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold uppercase text-neutral-900 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
            02 / SPATIAL VOICE ROOMS
          </span>
          <h3 className="font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-900 mt-4 leading-tight">
            Crystal-clear voice rooms with zero cognitive lag
          </h3>
          <p className="text-neutral-600 text-base max-w-2xl mt-3 leading-relaxed font-sans">
            Drop in and out effortlessly. Lossless 48kHz Opus audio, dynamic noise cancellation, and sub-20ms edge routing make remote collaboration feel like being in the same room.
          </p>
        </div>

        {/* Feature 2 Showcase Card with Iconic Soundwave */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-10 shadow-sm hover:shadow-md transition-shadow font-sans">
          <div className="rounded-xl bg-neutral-950 p-8 text-center text-white relative overflow-hidden shadow-inner">
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-6">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                LIVE HUDDLE • STUDIO AUDIO
              </span>
              <span>OPUS 48KHZ STEREO</span>
            </div>

            {/* Expansive glowing wave visual */}
            <div className="h-36 flex items-center justify-center gap-1.5 sm:gap-2 my-4 px-4">
              {[25, 45, 70, 95, 60, 40, 80, 100, 65, 35, 90, 85, 45, 95, 75, 40, 85, 95, 55, 30, 80, 100, 60, 35].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: [`${h * 0.3}%`, `${h}%`, `${h * 0.2}%`],
                    opacity: [0.7, 1, 0.7]
                  }}
                  transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.04 }}
                  className="w-1.5 sm:w-2 rounded-full bg-gradient-to-t from-cyan-400 via-blue-500 to-purple-500 shadow-[0_0_12px_rgba(56,189,248,0.5)]"
                />
              ))}
            </div>

            {/* Metrics bar in Geist Mono */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-neutral-800 text-center font-mono">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-white">14ms</div>
                <div className="text-[10px] text-neutral-400 uppercase mt-0.5">Global Ping</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-emerald-400">0.00%</div>
                <div className="text-[10px] text-neutral-400 uppercase mt-0.5">Packet Loss</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-purple-400">48 kHz</div>
                <div className="text-[10px] text-neutral-400 uppercase mt-0.5">Lossless Fidelity</div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500 font-sans">
            <div className="flex items-center gap-3">
              <Quote className="w-4 h-4 text-neutral-400 shrink-0" />
              <span className="italic text-neutral-700">&ldquo;The audio clarity is astonishing. Our daily standups feel natural without anyone talking over each other.&rdquo;</span>
            </div>
            <span className="font-mono text-neutral-400 hidden sm:inline text-right">— Elena Rostova, Lead Architect</span>
          </div>
        </div>
      </section>

      {/* ─────────────────── 7. FEATURE 3: NATIVE GITHUB & NOTION INTEGRATIONS ONLY ─────────────────── */}
      <section id="integrations" className="py-20 sm:py-28 px-6 max-w-6xl mx-auto">
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold uppercase text-neutral-900 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
            03 / INTEGRATIONS &amp; SYNC
          </span>
          <h3 className="font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-900 mt-4 leading-tight">
            Native GitHub and Notion synchronization
          </h3>
          <p className="text-neutral-600 text-base max-w-2xl mt-3 leading-relaxed font-sans">
            Flub connects directly with the two tools your community and engineering team rely on most. Manage pull requests, commits, and code permissions from GitHub, while synchronizing project databases seamlessly with Notion.
          </p>
        </div>

        {/* Master Integration Bento Showcase */}
        <div className="rounded-3xl border border-neutral-200/90 bg-white shadow-xs overflow-hidden p-6 sm:p-10 lg:p-12 relative">
          
          {/* Subtle architectural dot grid background */}
          <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none" />

          <div className="relative z-10 space-y-8">
            
            {/* Top Interactive Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-100 font-sans">
              <div className="flex items-center gap-2 p-1 rounded-xl bg-neutral-100 border border-neutral-200/70">
                <button
                  onClick={() => setActiveIntegrationTab("both")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                    activeIntegrationTab === "both" ? "bg-white text-neutral-900 shadow-2xs font-bold" : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  Both Integrations
                </button>
                <button
                  onClick={() => setActiveIntegrationTab("github")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeIntegrationTab === "github" ? "bg-white text-neutral-900 shadow-2xs font-bold" : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  <GitHubLogo className="w-3.5 h-3.5" /> GitHub Sync
                </button>
                <button
                  onClick={() => setActiveIntegrationTab("notion")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeIntegrationTab === "notion" ? "bg-white text-neutral-900 shadow-2xs font-bold" : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  <NotionLogo className="w-3.5 h-3.5" /> Notion Sync
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-neutral-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  2-Way Webhooks Active
                </span>
                <span className="text-neutral-300">•</span>
                <span>Zero Glue Code</span>
              </div>
            </div>

            {/* Central Visual Hub Connector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Card: GitHub Integration */}
              <div className={`lg:col-span-6 rounded-2xl border p-6 transition-all duration-300 font-sans ${
                activeIntegrationTab === "notion" ? "opacity-40 grayscale" : "border-neutral-200 bg-neutral-50/50 shadow-2xs hover:shadow-md"
              }`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-neutral-950 text-white flex items-center justify-center shadow-md">
                      <GitHubLogo className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-base text-neutral-900 font-sans">GitHub Repositories</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          CONNECTED
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 font-mono mt-0.5">flub-community/flub-core</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center text-neutral-600">
                    <GitBranch className="w-4 h-4" />
                  </div>
                </div>

                <p className="text-xs text-neutral-600 leading-relaxed font-sans mb-4">
                  Sync pull requests and issues straight to your community's Kanban board. Assign reviews, view commit diffs, and inspect build statuses right from chat.
                </p>

                {/* Synced Items Mockup */}
                <div className="space-y-2 bg-white rounded-xl border border-neutral-200/80 p-3 font-mono text-[11px]">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-50 border border-neutral-100">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-purple-600 font-bold">PR #142</span>
                      <span className="text-neutral-700 truncate font-sans">WebRTC Opus 48kHz audio mixer</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold shrink-0">MERGED</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-50 border border-neutral-100">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-blue-600 font-bold">PR #145</span>
                      <span className="text-neutral-700 truncate font-sans">Thread branch side drawer animations</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold shrink-0">REVIEW</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-200/60 flex items-center justify-between text-[11px] font-mono text-neutral-500">
                  <span className="flex items-center gap-1.5"><FolderGit2 className="w-3.5 h-3.5" /> In-chat shortcut: <strong>*g</strong></span>
                  <span className="text-neutral-900 font-semibold">14 Repos Synced</span>
                </div>
              </div>

              {/* Right Card: Notion Integration */}
              <div className={`lg:col-span-6 rounded-2xl border p-6 transition-all duration-300 font-sans ${
                activeIntegrationTab === "github" ? "opacity-40 grayscale" : "border-neutral-200 bg-neutral-50/50 shadow-2xs hover:shadow-md"
              }`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 shadow-md flex items-center justify-center text-neutral-950">
                      <NotionLogo className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-base text-neutral-900 font-sans">Notion Workspace</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200">
                          2-WAY SYNC
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 font-mono mt-0.5">Engineering Specs &amp; Roadmaps</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center text-neutral-600">
                    <Database className="w-4 h-4" />
                  </div>
                </div>

                <p className="text-xs text-neutral-600 leading-relaxed font-sans mb-4">
                  Bi-directional synchronization between Flub Kanban and Notion Databases. Moving a card in Flub immediately updates task status and assignees in Notion without delay.
                </p>

                {/* Synced Notion Database Mockup */}
                <div className="space-y-2 bg-white rounded-xl border border-neutral-200/80 p-3 font-mono text-[11px]">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-50 border border-neutral-100">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-neutral-400">📋</span>
                      <span className="text-neutral-700 truncate font-sans">Interactive Course Runner Sandbox</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 text-[9px] font-bold shrink-0">IN PROGRESS</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-50 border border-neutral-100">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-neutral-400">📋</span>
                      <span className="text-neutral-700 truncate font-sans">Role Governance &amp; Anti-Spam Guard</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold shrink-0">SYNCED ✓</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-200/60 flex items-center justify-between text-[11px] font-mono text-neutral-500">
                  <span className="flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5 text-emerald-600" /> Real-time event listener</span>
                  <span className="text-neutral-900 font-semibold">48 Pages Connected</span>
                </div>
              </div>

            </div>

            {/* Bottom Callout Bar */}
            <div className="p-4 rounded-xl bg-neutral-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs select-none">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="text-neutral-300 font-sans">
                  Connect both <strong className="text-white font-mono">GitHub</strong> &amp; <strong className="text-white font-mono">Notion</strong> in your Flub server settings with 1-click OAuth.
                </span>
              </div>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-neutral-950 font-bold hover:bg-neutral-100 transition-colors shrink-0 font-sans"
              >
                <span>Setup Integrations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* ─────────────────── 8. FEATURE 4: COURSES & SANDBOX ─────────────────── */}
      <section id="courses" className="py-20 sm:py-28 px-6 max-w-6xl mx-auto">
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold uppercase text-neutral-900 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
            04 / INTERACTIVE COURSES
          </span>
          <h3 className="font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-900 mt-4 leading-tight">
            Built-in courses with instant code sandbox runners
          </h3>
          <p className="text-neutral-600 text-base max-w-2xl mt-3 leading-relaxed font-sans">
            Transform your community into a world-class academy. Authors can publish multi-chapter curriculums with live browser executable exercises and automated test validations.
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-10 shadow-sm hover:shadow-md transition-shadow font-sans">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4 font-sans">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-neutral-900" />
                  <span className="font-mono text-xs font-semibold text-neutral-900">Live Execution Engine</span>
                </div>
                <p className="text-xs text-neutral-600 font-sans leading-relaxed">
                  Run TypeScript, Python, and WebAssembly right inside the flub without installing local compilers or runtimes.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-mono text-xs font-semibold text-neutral-900">Automated Test Assertions</span>
                </div>
                <p className="text-xs text-neutral-600 font-sans leading-relaxed">
                  Immediate feedback on code accuracy with automated assertion suites, inline error stacktraces, and milestone tracking.
                </p>
              </div>

              <div className="pt-2">
                <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-neutral-900 hover:text-neutral-600 transition-colors">
                  BROWSE COURSE CATALOG <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Sandbox Visual */}
            <div className="rounded-xl bg-neutral-950 p-5 text-white font-mono text-xs shadow-md">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800 text-[11px] text-neutral-400">
                <span>interactive-runner.ts</span>
                <span className="text-emerald-400 font-bold font-mono">✓ PASSING</span>
              </div>
              <pre className="pt-3 text-[11px] text-neutral-300 leading-relaxed overflow-x-auto font-mono">
{`export function calculateMeshLatency(hops: number[]): number {
  return hops.reduce((acc, curr) => acc + curr, 0);
}

// Test validation
test("guarantees sub-20ms edge latency", () => {
  expect(calculateMeshLatency([4, 6, 4])).toBeLessThan(20);
});`}
              </pre>
              <div className="mt-3 pt-3 border-t border-neutral-800 text-[10px] text-neutral-300 flex items-center justify-between font-mono">
                <span>Test Suites: 1 passed, 1 total</span>
                <span className="text-emerald-400">Time: 12ms</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────── 9. GLOBAL EDGE NETWORK ─────────────────── */}
      <section id="network" className="py-20 sm:py-28 px-6 max-w-6xl mx-auto border-t border-neutral-200/70">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="font-mono text-xs font-semibold uppercase text-neutral-900 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
              05 / GLOBAL MESH INFRASTRUCTURE
            </span>
            <h3 className="font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-900 leading-tight">
              Distributed across 300+ edge locations worldwide
            </h3>
            <p className="text-neutral-600 text-sm sm:text-base leading-relaxed font-sans">
              Powered by Cloudflare Workers and global Anycast routing. Your community data and spatial voice streams are terminated at the nearest server node for maximum reliability.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-neutral-200">
              <MetricStat value={20} suffix="ms" label="Global Audio Latency" />
              <MetricStat value={300} suffix="+ PoPs" label="Edge Locations" />
              <MetricStat value={99} suffix=".99%" label="Uptime SLA" />
              <MetricStat value={50} suffix="k+" label="Connected Members" />
            </div>
          </div>

          {/* Dot-matrix style globe illustration */}
          <div className="lg:col-span-6 flex items-center justify-center p-6 select-none">
            <div className="w-full max-w-md aspect-square rounded-full bg-gradient-to-tr from-neutral-100 via-white to-sky-50 border border-neutral-200/80 shadow-inner relative flex items-center justify-center p-8">
              {/* Globe Rings */}
              <div className="absolute inset-6 rounded-full border border-dashed border-neutral-300 animate-spin" style={{ animationDuration: '60s' }} />
              <div className="absolute inset-16 rounded-full border border-neutral-200" />
              <div className="absolute inset-28 rounded-full border border-dashed border-neutral-300" />
              
              {/* Center Logo */}
              <div className="w-16 h-16 rounded-2xl bg-neutral-950 text-white flex items-center justify-center font-bold text-2xl shadow-xl z-10 font-sans">
                F
              </div>

              {/* Orbiting City Nodes */}
              <div className="absolute top-12 left-16 px-2 py-1 rounded-md bg-white border border-neutral-200 text-[10px] font-mono shadow-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>San Francisco • 8ms</span>
              </div>
              <div className="absolute top-20 right-10 px-2 py-1 rounded-md bg-white border border-neutral-200 text-[10px] font-mono shadow-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>London • 12ms</span>
              </div>
              <div className="absolute bottom-16 left-12 px-2 py-1 rounded-md bg-white border border-neutral-200 text-[10px] font-mono shadow-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Tokyo • 16ms</span>
              </div>
              <div className="absolute bottom-12 right-16 px-2 py-1 rounded-md bg-white border border-neutral-200 text-[10px] font-mono shadow-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Frankfurt • 11ms</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────── 10. ROLE GOVERNANCE & SECURITY ─────────────────── */}
      <section className="py-20 sm:py-28 px-6 max-w-6xl mx-auto border-t border-neutral-200/70">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-mono text-xs font-semibold uppercase text-neutral-600 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
            ENTERPRISE GOVERNANCE
          </span>
          <h3 className="font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-900 mt-4 leading-tight">
            Granular permissions and anti-raid moderation
          </h3>
          <p className="text-neutral-600 text-sm mt-3 leading-relaxed font-sans">
            Keep your flub secure. Only promoted roles can edit server settings, manage channels, or connect GitHub and Notion integrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
          <div className="p-6 rounded-2xl border border-neutral-200 bg-white shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-neutral-950 text-white flex items-center justify-center mb-4 shadow-sm">
              <Shield className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-base text-neutral-900 mb-2">Role-Based Access Control</h4>
            <p className="text-xs text-neutral-600 leading-relaxed font-sans">
              Define custom roles with fine-grained toggles for administrator rights, server editing, channel management, and integration syncs.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200 bg-white shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-neutral-950 text-white flex items-center justify-center mb-4 shadow-sm">
              <Lock className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-base text-neutral-900 mb-2">Anti-Raid &amp; Verification</h4>
            <p className="text-xs text-neutral-600 leading-relaxed font-sans">
              Enforce account verification levels, auto-scan untrusted media, and throttle spammy joins automatically.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200 bg-white shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-neutral-950 text-white flex items-center justify-center mb-4 shadow-sm">
              <Terminal className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-base text-neutral-900 mb-2">Complete Audit Logging</h4>
            <p className="text-xs text-neutral-600 leading-relaxed font-sans">
              Every role update, channel deletion, and moderation action is logged chronologically for complete administrative visibility.
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────── 11. WALL OF LOVE / TESTIMONIALS ─────────────────── */}
      <section className="py-20 sm:py-28 px-6 max-w-6xl mx-auto border-t border-neutral-200/70">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-mono text-xs font-semibold uppercase text-neutral-600 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
            WALL OF LOVE
          </span>
          <h3 className="font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-900 mt-4 leading-tight">
            Loved by modern teams and universities
          </h3>
          <p className="text-neutral-600 text-sm mt-3 font-sans">
            Here is what engineering leaders, university professors, and developers are saying about Flub.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
          <div className="p-6 rounded-2xl border border-neutral-200 bg-white shadow-2xs">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-neutral-700 leading-relaxed font-sans">
              &ldquo;Flub solved our three biggest pain points: fragmented chat, latency in voice discussions, and chaotic task tracking. Our engineering team will never go back.&rdquo;
            </p>
            <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between font-sans">
              <div>
                <div className="font-semibold text-xs text-neutral-900">Marcus Vance</div>
                <div className="text-[11px] text-neutral-500 font-mono">VP Engineering • HyperScale</div>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">Verified</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200 bg-white shadow-2xs">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-neutral-700 leading-relaxed font-sans">
              &ldquo;Having interactive code runtimes directly in our university cohort channels transformed student engagement. Homework submissions went up 40%.&rdquo;
            </p>
            <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between font-sans">
              <div>
                <div className="font-semibold text-xs text-neutral-900">Prof. Clara Diaz</div>
                <div className="text-[11px] text-neutral-500 font-mono">CS Faculty • Berkeley Lab</div>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">Verified</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200 bg-white shadow-2xs">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-neutral-700 leading-relaxed font-sans">
              &ldquo;The Notion and GitHub integrations actually work both ways without writing glue code. Our sprint board updates the moment commits land.&rdquo;
            </p>
            <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between font-sans">
              <div>
                <div className="font-semibold text-xs text-neutral-900">Devon K.</div>
                <div className="text-[11px] text-neutral-500 font-mono">Fullstack Founder • Pulse</div>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">Verified</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200 bg-white shadow-2xs">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-neutral-700 leading-relaxed font-sans">
              &ldquo;The speed is unreal. We moved a 4,000 member Discord server into Flub in under ten minutes using the import tool. Members loved the clean UI.&rdquo;
            </p>
            <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between font-sans">
              <div>
                <div className="font-semibold text-xs text-neutral-900">Siddharth Rao</div>
                <div className="text-[11px] text-neutral-500 font-mono">Community Lead • Web3 Guild</div>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">Verified</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────── 12. FAQ ACCORDION ─────────────────── */}
      <section id="faq" className="py-20 sm:py-28 px-6 max-w-4xl mx-auto border-t border-neutral-200/70">
        <div className="text-center mb-12">
          <span className="font-mono text-xs font-semibold uppercase text-neutral-600 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h3 className="font-serif italic text-3xl sm:text-4xl font-normal text-neutral-900 mt-4">
            Everything you need to know
          </h3>
        </div>

        <div className="divide-y divide-neutral-200/70 border-y border-neutral-200/70 font-sans">
          {[
            {
              q: "How is Flub different from Discord or Slack?",
              a: "Unlike traditional chat tools that get bogged down by endless channel spam, Flub combines structured message threading, built-in interactive code sandbox courses, lossless spatial voice, and bi-directional Notion and GitHub Kanban synchronization into one high-performance canvas."
            },
            {
              q: "Which external integrations does Flub support?",
              a: "Flub features native deep integration with GitHub (repositories, pull requests, issue sync, and commit webhooks) and Notion (2-way database and task board synchronization). You can connect both from server settings with zero webhook code required."
            },
            {
              q: "Is Flub free to use for communities?",
              a: "Yes! Flub is 100% free for open-source communities, study groups, and student cohorts. We provide unlimited channels, voice rooms, and code sandboxes with zero upfront cost."
            },
            {
              q: "Can I import my existing Discord server?",
              a: "Yes. Flub provides a 1-click Discord Server Importer that transfers your categories, channels, and roles automatically in seconds."
            },
            {
              q: "How does the spatial audio and latency compare?",
              a: "Our voice infrastructure runs on Cloudflare Workers edge nodes across 300+ global data centers. Audio packets are terminated at the nearest point of presence, guaranteeing sub-20ms latency and 48kHz lossless stereo sound."
            },
            {
              q: "Who can access and edit server settings?",
              a: "Flub implements strict role governance. Only server owners, administrators, or custom roles specifically granted 'Manage Server' permissions can view or edit flub settings. Basic members cannot tamper with channels or integrations."
            }
          ].map((item, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div key={idx} className="py-5">
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left group cursor-pointer"
                >
                  <span className="flex items-center gap-4 text-base sm:text-lg font-medium text-neutral-900 group-hover:text-neutral-600 transition-colors font-sans">
                    <span className="font-mono text-xs text-neutral-400 font-bold">0{idx + 1}</span>
                    <span>{item.q}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-neutral-900" : ""}`} />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 pl-8 text-sm text-neutral-600 leading-relaxed font-sans">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─────────────────── 13. SIGNATURE BOTTOM DARK CARD (Michelangelus Italic) ─────────────────── */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="rounded-3xl bg-neutral-950 text-white p-10 sm:p-16 md:p-20 relative overflow-hidden text-center shadow-2xl border border-neutral-800">
          {/* Top subtle ambient light glow curve */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-gradient-to-b from-indigo-500/20 via-purple-500/10 to-transparent blur-2xl pointer-events-none select-none" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-mono text-neutral-300 select-none">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>SUPERCHARGE YOUR COMMUNITY</span>
            </div>

            <h3 className="font-serif italic text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal text-white leading-tight text-balance">
              Ready to experience a better way to collaborate?
            </h3>

            <p className="text-neutral-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed text-balance font-sans">
              Join thousands of creators, engineers, and educators who have found their home on Flub. Set up your space in less than 60 seconds.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3.5 font-sans">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-neutral-100 text-neutral-950 font-semibold text-sm shadow-md transition-all group active:scale-98"
              >
                <span>Launch Flub Web</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-medium text-sm transition-all"
              >
                <span>Browse Public Flubs</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────── 14. FOOTER ─────────────────── */}
      <footer className="border-t border-neutral-200/80 bg-white py-14 px-6 select-none font-sans">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start justify-between gap-10">
          <div className="space-y-4 max-w-xs font-sans">
            <FlubBrand lightMode={true} />
            <p className="text-xs text-neutral-500 leading-relaxed font-sans">
              The real-time collaboration platform for modern communities, spatial voice, and interactive learning.
            </p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-[11px] font-mono text-neutral-800 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs font-sans">
            <div className="space-y-2.5">
              <div className="font-mono font-bold text-neutral-900 uppercase tracking-wider text-[11px]">Product</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Real-Time Chat</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Spatial Voice</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Interactive Courses</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Kanban Sync</div>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono font-bold text-neutral-900 uppercase tracking-wider text-[11px]">Integrations</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer flex items-center gap-1.5">
                <GitHubLogo className="w-3 h-3 text-neutral-800" /> GitHub Repos
              </div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer flex items-center gap-1.5">
                <NotionLogo className="w-3 h-3 text-neutral-800" /> Notion Databases
              </div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Discord Importer</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Google Calendar</div>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono font-bold text-neutral-900 uppercase tracking-wider text-[11px]">Resources</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Documentation</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">API Reference</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Security Guide</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">System Status</div>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono font-bold text-neutral-900 uppercase tracking-wider text-[11px]">Legal</div>
              <Link href="/privacy" className="text-neutral-600 hover:text-neutral-900 block">Privacy Policy</Link>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Terms of Service</div>
              <div className="text-neutral-600 hover:text-neutral-900 cursor-pointer">Security &amp; Safety</div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-400 gap-3 font-sans">
          <div>© {new Date().getFullYear()} Flub, Inc. All rights reserved.</div>
          <div className="font-mono text-[11px]">Crafted with Geist Sans, Geist Mono, Michelangelus Italic &amp; Terminal Grotesque</div>
        </div>
      </footer>
    </div>
  );
}
