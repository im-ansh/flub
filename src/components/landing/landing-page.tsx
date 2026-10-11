"use client";

import { useState } from "react";
import Link from "next/link";
import { FlubGeometricLogo } from "./flub-geometric-logo";
import { CraftHeroWindow } from "./craft-hero-window";
import { CraftBentoOrchestrate } from "./craft-bento-orchestrate";
import { CraftBentoImagine } from "./craft-bento-imagine";
import { CraftGeometryLab } from "./craft-geometry-lab";
import { 
  ArrowRight, Sparkles, ShieldCheck, Calendar, Users, 
  MessageSquare, Star, Compass, CheckCircle2, ChevronRight,
  Globe, Heart
} from "lucide-react";

export function LandingPage() {
  const [calendarShortcutTried, setCalendarShortcutTried] = useState(false);

  return (
    <div className="min-h-screen bg-[#FBFBFD] dark:bg-[#0B0C0E] text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-500/20 selection:text-blue-900 transition-colors">
      
      {/* ─── 1. FLOATING PILL NAVBAR (Craft.do Inspired) ─── */}
      <header className="fixed top-5 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="w-full max-w-4xl rounded-full bg-white/85 dark:bg-[#16181D]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08] shadow-[0_12px_36px_rgba(0,0,0,0.08)] px-5 py-2.5 flex items-center justify-between pointer-events-auto transition-all">
          
          {/* Logo with Mathematical Blueprint Mode */}
          <Link href="/" className="flex items-center gap-2">
            <FlubGeometricLogo size="sm" interactive={true} />
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <a href="#product" className="hover:text-black dark:hover:text-white transition-colors">Product</a>
            <a href="#orchestrate" className="hover:text-black dark:hover:text-white transition-colors">Orchestrate</a>
            <a href="#imagine" className="hover:text-black dark:hover:text-white transition-colors">Imagine</a>
            <a href="#geometry" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1">
              <span>📐 Geometry</span>
            </a>
            <a href="#community" className="hover:text-black dark:hover:text-white transition-colors">Community</a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-black dark:hover:text-white transition-colors hidden sm:block px-2"
            >
              Log in
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-sm"
            >
              Try Flub Free
            </Link>
          </div>
        </div>
      </header>

      {/* ─── 2. HERO SECTION (Sky Blue Pastel with Collage & App Mockup) ─── */}
      <section className="relative pt-32 pb-24 px-6 md:px-12 overflow-hidden bg-gradient-to-b from-[#A2C7E8] via-[#C9E0F7] to-[#FBFBFD] dark:from-[#112338] dark:via-[#0F172A] dark:to-[#0B0C0E]">
        
        {/* Subtle Mathematical Arc Drafting Overlay in Background */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20%" cy="30%" r="280" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="6,6" />
            <circle cx="80%" cy="20%" r="340" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4,4" />
            <line x1="0" y1="30%" x2="100%" y2="30%" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,4" />
          </svg>
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10 pt-6 pb-12">
          
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/10 backdrop-blur-md border border-white/60 dark:border-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-xs mb-8">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Award-Winning Community OS for Cohorts & Clubs</span>
          </div>

          {/* Craft-Style Editorial Serif Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-serif font-normal text-slate-950 dark:text-white tracking-tight leading-[1.05] mb-6">
            Your space for clubs, <br className="hidden sm:inline" />
            cohorts, and big ideas
          </h1>

          <p className="text-lg md:text-xl text-slate-700 dark:text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed mb-10">
            A tactile, world-class workspace where student clubs, builders, and creative cohorts organize discussions, schedule meetings with <span className="font-mono bg-white/60 dark:bg-white/10 px-1.5 py-0.5 rounded text-sm font-semibold">*gm</span>, and govern custom roles with ease.
          </p>

          {/* CTA Pill Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white text-slate-950 font-bold text-sm shadow-[0_12px_30px_-5px_rgba(0,0,0,0.15)] hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <span>Try Flub Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#orchestrate"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-black/5 dark:bg-white/10 text-slate-900 dark:text-white font-semibold text-sm hover:bg-black/10 dark:hover:bg-white/15 transition-all flex items-center justify-center gap-2"
            >
              <span>See How It Works</span>
            </a>
          </div>
        </div>

        {/* ─── Hero App Window Mockup ─── */}
        <div id="product" className="relative z-10 pt-4">
          <CraftHeroWindow />
        </div>

      </section>

      {/* ─── 3. BENTO SECTION 1: ORCHESTRATE (Craft Reference Image 2) ─── */}
      <section id="orchestrate" className="py-16 px-6 md:px-12 max-w-7xl mx-auto">
        <CraftBentoOrchestrate />
      </section>

      {/* ─── 4. BENTO SECTION 2: IMAGINE (Craft Reference Image 1) ─── */}
      <section id="imagine" className="py-16 px-6 md:px-12 max-w-7xl mx-auto">
        <CraftBentoImagine />
      </section>

      {/* ─── 5. INTERACTIVE GEOMETRIC FONT ANATOMY ─── */}
      <CraftGeometryLab />

      {/* ─── 6. CHAT & CALENDAR SHORTCUT INTERACTIVE SHOWCASE ─── */}
      <section className="py-16 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="rounded-[36px] bg-[#FCE3D2] p-8 md:p-14 text-slate-950 relative overflow-hidden shadow-[0_20px_50px_rgba(249,115,22,0.10)] border border-orange-200/50">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-orange-950/80">
                ACTIONABLE CHAT
              </div>
              <h2 className="text-4xl md:text-5xl font-serif font-normal leading-[1.1] text-slate-950 tracking-tight">
                Conversations that turn into scheduled momentum
              </h2>
              <p className="text-base text-slate-800/90 max-w-lg leading-relaxed">
                No need to switch tabs or open separate calendar software. Type <span className="font-mono bg-white/60 px-2 py-0.5 rounded font-bold">*gm</span> in any Flub channel or discussion room to instantly pull upcoming Google Calendar events and send invites with one tap.
              </p>

              <div>
                <button
                  onClick={() => setCalendarShortcutTried(true)}
                  className="px-6 py-3 rounded-full bg-slate-950 text-white text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-md flex items-center gap-2"
                >
                  <span>Simulate typing *gm</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                </button>
              </div>
            </div>

            {/* Chat Simulator Widget */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white p-5 shadow-[0_15px_35px_rgba(0,0,0,0.08)] border border-black/[0.06] space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2 border-b border-black/[0.05]">
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                    #
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900"># robotics-core</div>
                    <div className="text-[10px] text-slate-400">12 members active</div>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-purple-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                      AR
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-[11px]">Alex Rivera (President)</div>
                      <p className="text-slate-600 mt-0.5">Who&apos;s ready for the design review today? Let&apos;s check our calendar.</p>
                    </div>
                  </div>

                  {calendarShortcutTried && (
                    <div className="ml-8 p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-slate-800 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-blue-600" />
                          Google Calendar Agenda (*gm)
                        </span>
                        <span className="text-[10px] bg-blue-200 text-blue-900 px-1.5 py-0.5 rounded font-mono font-bold">
                          TODAY
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-900">Robotics Team Sprint & Review</div>
                      <div className="text-[11px] text-slate-600 mt-0.5">4:00 PM – 5:00 PM • Google Meet</div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2 border-t border-black/[0.05]">
                    <input
                      readOnly
                      value={calendarShortcutTried ? "*gm" : "Type *gm to preview..."}
                      className="flex-1 bg-slate-100 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-700 outline-none"
                    />
                    <button
                      onClick={() => setCalendarShortcutTried(true)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold text-xs"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ─── 7. SOCIAL PROOF / COMMUNITY SECTION ─── */}
      <section id="community" className="py-20 px-6 md:px-12 max-w-5xl mx-auto text-center">
        <div className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-4">
          Trusted by Next-Generation Leaders
        </div>
        <blockquote className="text-2xl md:text-3xl font-serif font-normal text-slate-900 dark:text-white leading-relaxed mb-6">
          &ldquo;Flub completely transformed our robotics cohort. From the mathematical geometric design to instant *gm calendar sync and custom president roles, it feels like Apple crafted Discord.&rdquo;
        </blockquote>
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm">
            EL
          </div>
          <div className="text-left">
            <div className="font-bold text-sm text-slate-900 dark:text-white">Elena Liu</div>
            <div className="text-xs text-slate-500">President, Autonomous Robotics Association</div>
          </div>
        </div>
      </section>

      {/* ─── 8. CALL TO ACTION ─── */}
      <section className="py-24 px-6 md:px-12 bg-slate-900 text-white text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <FlubGeometricLogo size="lg" dark={true} className="mb-2" />
          <h2 className="text-4xl md:text-5xl font-serif font-normal tracking-tight">
            Ready to build a world-class club space?
          </h2>
          <p className="text-slate-400 text-base max-w-xl mx-auto">
            Experience the tactile elegance of Flub. Join hundreds of student groups, builder cohorts, and creative teams today.
          </p>
          <div className="pt-4">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-slate-950 font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-xl"
            >
              <span>Get Started with Flub</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 9. FOOTER ─── */}
      <footer className="py-12 px-6 md:px-12 border-t border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#0B0C0E]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <FlubGeometricLogo size="sm" />
            <span>— The Mathematical Community OS</span>
          </div>

          <div className="flex items-center gap-6 font-medium">
            <a href="#product" className="hover:text-black dark:hover:text-white transition-colors">Product</a>
            <a href="#orchestrate" className="hover:text-black dark:hover:text-white transition-colors">Orchestrate</a>
            <a href="#imagine" className="hover:text-black dark:hover:text-white transition-colors">Imagine</a>
            <a href="#geometry" className="hover:text-black dark:hover:text-white transition-colors">Geometry</a>
            <Link href="/privacy" className="hover:text-black dark:hover:text-white transition-colors">Privacy</Link>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Crafted for Webby Awards • {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
