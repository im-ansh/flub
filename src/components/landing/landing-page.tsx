"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { FlubGeometricLogo } from "./flub-geometric-logo";
import { FeatureCarousel } from "./feature-carousel";
import { IntegrationsShowcase } from "./integrations-showcase";
import { TestimonialsSection } from "./testimonials-section";
import {
  ArrowRight, Sparkles, Users, MessageSquare,
  Globe, ChevronDown, Play, Zap, Shield, Cpu
} from "lucide-react";

/* ─── Animated Counter ─── */
function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          let start = 0;
          const duration = 2000;
          const startTime = Date.now();
          const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * value));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, hasAnimated]);

  return <div ref={ref}>{count}{suffix}</div>;
}

/* ─── Floating Particles Background ─── */
function ParticleField() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 40 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-white/20"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.1, 0.4, 0.1],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 3,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#060608] text-white font-sans selection:bg-blue-500/30 selection:text-white overflow-x-hidden">

      {/* ═══════════════════ 1. FLOATING PILL NAVBAR ═══════════════════ */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="fixed top-5 inset-x-0 z-50 flex justify-center px-4 pointer-events-none"
      >
        <div className={`w-full max-w-4xl rounded-full backdrop-blur-2xl border shadow-2xl px-5 py-2.5 flex items-center justify-between pointer-events-auto transition-all duration-500 ${
          scrolled
            ? "bg-[#0a0a0f]/90 border-white/[0.08] shadow-black/40"
            : "bg-white/[0.04] border-white/[0.06] shadow-black/20"
        }`}>
          <Link href="/" className="flex items-center gap-2">
            <FlubGeometricLogo size="sm" interactive={false} dark={true} />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-white/60">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#integrations" className="hover:text-white transition-colors">Integrations</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Community</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-xs font-medium text-white/60 hover:text-white transition-colors hidden sm:block px-2">
              Log in
            </Link>
            <Link
              href="/login"
              className="px-5 py-2 rounded-full bg-white text-black text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-white/10"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </motion.header>

      {/* ═══════════════════ 2. HERO SECTION ═══════════════════ */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-6 pt-28 pb-20 overflow-hidden">
        {/* Gradient Mesh Background */}
        <div className="absolute inset-0">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/15 blur-[150px] animate-float" />
          <div className="absolute top-[10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[150px]" style={{ animationDelay: "1s" }} />
          <div className="absolute bottom-[-10%] left-[30%] w-[700px] h-[700px] rounded-full bg-cyan-600/10 blur-[180px]" style={{ animationDelay: "2s" }} />
        </div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }} />

        <ParticleField />

        <motion.div style={{ opacity: heroOpacity, scale: heroScale }} className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Eyebrow Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] backdrop-blur-md text-xs font-semibold text-white/70 mb-8 shadow-lg shadow-white/[0.02]"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>The community OS for builders, clubs & cohorts</span>
            <ArrowRight className="w-3 h-3 text-white/40" />
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95] mb-7"
          >
            <span className="block">Where great</span>
            <span className="block bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent pb-2">
              communities
            </span>
            <span className="block">come alive</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-lg md:text-xl text-white/40 max-w-2xl mx-auto leading-relaxed mb-10"
          >
            A tactile, world-class workspace with real-time chat, governance roles,
            calendar sync, courses, voice rooms, and project boards &mdash; all in one beautiful place.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link
              href="/login"
              className="group w-full sm:w-auto px-8 py-4 rounded-full bg-white text-black font-bold text-sm shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.25)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <span>Start Building for Free</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-7 py-4 rounded-full bg-white/[0.06] border border-white/[0.08] text-white/80 font-semibold text-sm hover:bg-white/[0.10] transition-all flex items-center justify-center gap-2 backdrop-blur-md"
            >
              <Play className="w-3.5 h-3.5" />
              <span>See How It Works</span>
            </a>
          </motion.div>

          {/* Hero App Window */}
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="relative"
          >
            {/* Glow Behind Window */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/20 via-violet-500/10 to-transparent blur-3xl scale-110 -z-10" />

            {/* macOS Window */}
            <div className="rounded-2xl md:rounded-3xl bg-[#0c0d10]/90 backdrop-blur-2xl border border-white/[0.08] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] overflow-hidden">
              {/* Title Bar */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06] bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                  <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                  <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
                </div>
                <div className="flex items-center gap-2 px-4 py-1 rounded-lg bg-white/[0.04] border border-white/[0.04] text-xs text-white/40 font-mono">
                  app.flub.club
                </div>
                <div className="w-20" />
              </div>

              {/* App Content Mockup */}
              <div className="grid grid-cols-12 min-h-[380px] md:min-h-[460px]">
                {/* Server Sidebar */}
                <div className="col-span-1 border-r border-white/[0.04] bg-white/[0.01] p-2 hidden md:flex flex-col items-center gap-2 pt-3">
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white font-bold text-xs shadow-md">F</div>
                  <div className="w-6 h-[1px] bg-white/[0.06] my-1" />
                  <div className="w-9 h-9 rounded-2xl bg-white/[0.06] flex items-center justify-center text-white/40 text-xs">R</div>
                  <div className="w-9 h-9 rounded-2xl bg-white/[0.06] flex items-center justify-center text-white/40 text-xs">D</div>
                  <div className="w-9 h-9 rounded-2xl bg-white/[0.06] flex items-center justify-center text-white/40 text-xs">H</div>
                </div>

                {/* Channel Sidebar */}
                <div className="col-span-3 md:col-span-2 border-r border-white/[0.04] bg-white/[0.01] p-3 hidden sm:block">
                  <div className="text-[10px] font-bold text-white/30 uppercase tracking-wider mb-3">Channels</div>
                  <div className="space-y-0.5">
                    {["# general", "# robotics-lab", "# design-review", "# announcements"].map((ch, i) => (
                      <div key={i} className={`px-2 py-1.5 rounded-lg text-xs ${i === 0 ? "bg-white/[0.06] text-white font-medium" : "text-white/40 hover:text-white/60"}`}>
                        {ch}
                      </div>
                    ))}
                  </div>
                  <div className="text-[10px] font-bold text-white/30 uppercase tracking-wider mt-4 mb-2">Voice Rooms</div>
                  <div className="space-y-0.5">
                    <div className="px-2 py-1.5 rounded-lg text-xs text-white/40 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Study Lounge
                    </div>
                  </div>
                </div>

                {/* Main Chat Area */}
                <div className="col-span-12 sm:col-span-9 md:col-span-7 p-4 md:p-6 flex flex-col">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.04]">
                    <span className="text-sm font-semibold text-white"># general</span>
                    <span className="text-[10px] text-white/30 ml-auto">24 online</span>
                  </div>
                  <div className="flex-1 space-y-4">
                    {[
                      { name: "Alex Rivera", msg: "Hey everyone! \ud83d\udc4b Who's ready for the sprint review?", time: "2:30 PM", color: "bg-violet-500" },
                      { name: "Sam Kim", msg: "Let me check the calendar real quick \u2014 *gm", time: "2:31 PM", color: "bg-emerald-500" },
                      { name: "Flub Bot", msg: "\ud83d\udcc5 Robotics Sprint Review \u2022 Today 4:00 PM \u2022 Google Meet", time: "2:31 PM", color: "bg-blue-500", isBot: true },
                    ].map((m, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.2 + i * 0.3 }}
                        className="flex items-start gap-3"
                      >
                        <div className={`w-8 h-8 rounded-full ${m.color} flex items-center justify-center text-white text-[10px] font-bold shrink-0 ${"isBot" in m && m.isBot ? "ring-2 ring-blue-400/50" : ""}`}>
                          {m.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-white">{m.name}</span>
                            {"isBot" in m && m.isBot && <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">BOT</span>}
                            <span className="text-[10px] text-white/30">{m.time}</span>
                          </div>
                          <p className={`text-xs mt-0.5 ${"isBot" in m && m.isBot ? "text-blue-300/80 bg-blue-500/10 px-3 py-2 rounded-lg mt-1 border border-blue-500/20" : "text-white/60"}`}>
                            {m.msg}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  {/* Message Input */}
                  <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-white/[0.04] border border-white/[0.04]">
                    <span className="text-xs text-white/30 flex-1">Message #general</span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded bg-white/[0.06] flex items-center justify-center text-white/30 text-xs">+</div>
                      <div className="w-6 h-6 rounded bg-white/[0.06] flex items-center justify-center text-white/30 text-[10px]">\ud83d\ude04</div>
                    </div>
                  </div>
                </div>

                {/* Members Sidebar */}
                <div className="col-span-2 border-l border-white/[0.04] bg-white/[0.01] p-3 hidden md:block">
                  <div className="text-[10px] font-bold text-white/30 uppercase tracking-wider mb-3">Members &mdash; 24</div>
                  {[
                    { name: "Alex R.", role: "President", color: "bg-amber-500" },
                    { name: "Sam K.", role: "Admin", color: "bg-red-500" },
                    { name: "Maya L.", role: "Builder", color: "bg-emerald-500" },
                    { name: "Dev P.", role: "Member", color: "bg-slate-500" },
                  ].map((m, i) => (
                    <div key={i} className="flex items-center gap-2 py-1.5">
                      <div className={`w-6 h-6 rounded-full ${m.color} flex items-center justify-center text-white text-[8px] font-bold`}>
                        {m.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] text-white/60 truncate">{m.name}</div>
                        <div className="text-[8px] text-white/30">{m.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30"
        >
          <span className="text-[10px] font-medium uppercase tracking-widest">Scroll to explore</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </motion.div>
      </section>

      {/* ═══════════════════ 3. SOCIAL PROOF BAR ═══════════════════ */}
      <section className="py-16 px-6 border-y border-white/[0.04] bg-white/[0.01]">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { value: 500, suffix: "+", label: "Active Communities", icon: Globe },
              { value: 12000, suffix: "+", label: "Messages per Day", icon: MessageSquare },
              { value: 98, suffix: "%", label: "Uptime SLA", icon: Zap },
              { value: 50, suffix: "ms", label: "Avg Response Time", icon: Cpu },
            ].map((stat, i) => {
              const StatIcon = stat.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center"
                >
                  <StatIcon className="w-5 h-5 text-white/20 mx-auto mb-3" />
                  <div className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs text-white/40 mt-1 font-medium">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 4. FEATURE CAROUSEL ═══════════════════ */}
      <div id="features">
        <FeatureCarousel />
      </div>

      {/* ═══════════════════ 5. BENTO GRID SECTION ═══════════════════ */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight mb-5"
            >
              Built different,{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                by design
              </span>
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Card 1: Edge Infrastructure */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group p-8 rounded-3xl bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-white/[0.06] hover:border-blue-500/20 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Cloudflare Edge</h3>
              <p className="text-sm text-white/40 leading-relaxed">
                Sub-millisecond state sync. Your messages arrive before you blink, powered by 300+ global edge nodes.
              </p>
            </motion.div>

            {/* Card 2: Governance */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="group p-8 rounded-3xl bg-gradient-to-br from-violet-500/10 to-purple-500/5 border border-white/[0.06] hover:border-violet-500/20 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6 text-violet-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Club Governance</h3>
              <p className="text-sm text-white/40 leading-relaxed">
                President, Admin, Mod, Builder. Every role is fully configurable with granular channel permissions.
              </p>
            </motion.div>

            {/* Card 3: MCP Native */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="group p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-white/[0.06] hover:border-amber-500/20 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Sparkles className="w-6 h-6 text-amber-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">MCP Native</h3>
              <p className="text-sm text-white/40 leading-relaxed">
                Connect Claude, ChatGPT, Linear, and any MCP tool directly into your community workspace.
              </p>
            </motion.div>

            {/* Card 4: Calendar Sync (wide) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="group md:col-span-2 p-8 rounded-3xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-white/[0.06] hover:border-emerald-500/20 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <MessageSquare className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">Actionable Chat</h3>
                  <p className="text-sm text-white/40 leading-relaxed">
                    Type <code className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono text-xs">*gm</code> in any channel to pull your Google Calendar agenda and send meeting invites instantly. Conversations become momentum.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Card 5: Courses */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25 }}
              className="group p-8 rounded-3xl bg-gradient-to-br from-rose-500/10 to-pink-500/5 border border-white/[0.06] hover:border-rose-500/20 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-rose-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Cohort Courses</h3>
              <p className="text-sm text-white/40 leading-relaxed">
                Create learning paths with modules, quizzes, and progress tracking. Education meets community.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ 6. INTEGRATIONS SHOWCASE ═══════════════════ */}
      <div id="integrations">
        <IntegrationsShowcase />
      </div>

      {/* ═══════════════════ 7. TESTIMONIALS ═══════════════════ */}
      <div id="testimonials">
        <TestimonialsSection />
      </div>

      {/* ═══════════════════ 8. FINAL CTA ═══════════════════ */}
      <section id="pricing" className="py-32 px-6 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full bg-gradient-to-r from-blue-600/15 via-violet-600/15 to-cyan-600/10 blur-[180px]" />
        </div>

        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <FlubGeometricLogo size="lg" dark={true} interactive={false} className="mx-auto mb-8" />
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight mb-6">
              Ready to build something{" "}
              <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
                extraordinary
              </span>
              ?
            </h2>
            <p className="text-base md:text-lg text-white/40 max-w-xl mx-auto mb-10">
              Join hundreds of student organizations, builder cohorts, and creative teams who chose Flub as their home.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/login"
                className="group w-full sm:w-auto px-10 py-4 rounded-full bg-white text-black font-bold text-sm shadow-[0_0_50px_rgba(255,255,255,0.15)] hover:shadow-[0_0_80px_rgba(255,255,255,0.25)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>Get Started for Free</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <span className="text-xs text-white/30">No credit card required</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════ 9. FOOTER ═══════════════════ */}
      <footer className="py-12 px-6 border-t border-white/[0.04] bg-[#060608]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <FlubGeometricLogo size="sm" dark={true} interactive={false} />
              <span className="text-xs text-white/30">The community OS for builders</span>
            </div>

            <div className="flex items-center gap-6 text-xs text-white/40 font-medium">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#integrations" className="hover:text-white transition-colors">Integrations</a>
              <a href="#testimonials" className="hover:text-white transition-colors">Community</a>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-white/20 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>All systems operational &bull; {new Date().getFullYear()}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
