"use client";

import { motion } from "framer-motion";
import { Activity, ArrowRight, Shield, Zap, Layers, MessageSquare, Mic, BookOpen, Users, User, CheckCircle2, ChevronRight, Hexagon, Database, Globe } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export function LandingPage() {
  const [activeTab, setActiveTab] = useState("curriculum");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black font-sans overflow-x-hidden">
      
      {/* Precision Header */}
      <header className="fixed top-0 inset-x-0 h-16 border-b border-white/10 bg-black/80 backdrop-blur-md z-50 flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-8">
          <Link href="/" className="font-bold text-xl tracking-tighter flex items-center gap-2">
            <Hexagon className="w-6 h-6 fill-white text-white" />
            FLUB
          </Link>
          
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#studio" className="hover:text-white transition-colors">Curriculum Studio</a>
            <a href="#voice" className="hover:text-white transition-colors flex items-center gap-1">Spatial Voice <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold">BETA</span></a>
            <a href="#architecture" className="hover:text-white transition-colors">Architecture</a>
            <a href="#specs" className="hover:text-white transition-colors">Specifications</a>
          </nav>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-foreground/80">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            EDGE NETWORK OPERATIONAL • 0.12ms
          </div>
          <Link href="/login" className="text-sm font-medium text-foreground/80 hover:text-white transition-colors">Log in</Link>
          <Link href="/login" className="px-4 py-2 rounded-md bg-white text-black text-sm font-bold hover:bg-zinc-200 transition-colors">Get Started Free</Link>
        </div>
      </header>

      <main className="pt-32 pb-24">
        
        {/* Jesko-Inspired Hero Section */}
        <section className="relative px-6 md:px-12 max-w-7xl mx-auto mb-32">
          {/* Technical Grid Pattern */}
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
          
          <div className="text-center max-w-4xl mx-auto mt-20">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-foreground/80 mb-8">
                <Database className="w-3.5 h-3.5" /> v2.0 Architecture Released
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-tight mb-8">
                The Precision Learning <br className="hidden md:block" />
                <span className="text-muted-foreground">& Collaboration Engine.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                A highly optimized, zero-bloat environment combining world-class curriculum authoring, sub-15ms spatial voice, and real-time network topology. Built for cohorts that demand performance.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/login" className="px-8 py-4 rounded-lg bg-white text-black text-base font-bold hover:bg-zinc-200 transition-colors flex items-center gap-2 w-full sm:w-auto justify-center">
                  Deploy Workspace <ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#specs" className="px-8 py-4 rounded-lg bg-white/5 text-white border border-white/10 text-base font-bold hover:bg-white/10 transition-colors w-full sm:w-auto justify-center flex">
                  View Specifications
                </a>
              </div>
            
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
                <a href="/downloads/Flub-0.1.0-arm64.dmg" download className="px-8 py-4 rounded-lg bg-white text-black text-base font-bold hover:bg-zinc-200 transition-colors flex items-center gap-2 w-full sm:w-auto justify-center">
                  Download for MacOS
                </a>
                <a href="/downloads/Flub Setup 0.1.0.exe" download className="px-8 py-4 rounded-lg bg-white/10 text-white text-base font-bold hover:bg-white/20 transition-colors flex items-center gap-2 w-full sm:w-auto justify-center">
                  Download for Windows
                </a>
              </div>
\n            </motion.div>
          </div>

          {/* Interactive Workspace Preview */}
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="mt-20">
            <div className="rounded-xl border border-white/10 bg-[#0a0a0a] shadow-2xl overflow-hidden ring-1 ring-white/5">
              <div className="flex items-center gap-2 px-4 h-12 border-b border-white/10 bg-black/50">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-muted" />
                  <div className="w-3 h-3 rounded-full bg-muted" />
                  <div className="w-3 h-3 rounded-full bg-muted" />
                </div>
                <div className="flex-1 flex justify-center gap-4">
                  {['curriculum', 'voice', 'network'].map(tab => (
                    <button 
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`text-xs font-medium uppercase tracking-wider px-3 py-1 rounded-md transition-colors ${activeTab === tab ? 'bg-white text-black' : 'text-muted-foreground hover:text-foreground/80'}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="h-[400px] md:h-[600px] bg-[#050505] relative overflow-hidden flex">
                {/* Mock UI Content based on active tab */}
                {activeTab === 'curriculum' && (
                  <div className="flex-1 p-8 flex flex-col animate-fade-in">
                    <div className="w-48 h-6 bg-white/10 rounded mb-8" />
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 space-y-4">
                        <div className="h-48 bg-white/5 rounded-lg border border-white/10" />
                        <div className="h-24 bg-white/5 rounded-lg border border-white/10" />
                      </div>
                      <div className="space-y-4">
                        <div className="h-12 bg-white/5 rounded-lg border border-white/10" />
                        <div className="h-12 bg-white/5 rounded-lg border border-white/10" />
                        <div className="h-12 bg-white/5 rounded-lg border border-white/10" />
                      </div>
                    </div>
                  </div>
                )}
                
                {activeTab === 'voice' && (
                  <div className="flex-1 p-8 flex flex-col items-center justify-center animate-fade-in relative">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_70%)]" />
                    <div className="flex gap-8 items-center z-10">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="flex flex-col items-center gap-4">
                          <div className={`w-20 h-20 rounded-full border-2 border-white/10 bg-black flex items-center justify-center relative ${i === 2 ? 'ring-2 ring-emerald-500/50 ring-offset-4 ring-offset-black' : ''}`}>
                            <User className="w-8 h-8 text-white/50" />
                            {i === 2 && <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-black flex items-center justify-center"><Mic className="w-3 h-3 text-black" /></div>}
                          </div>
                          <div className="w-16 h-2 bg-white/10 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'network' && (
                  <div className="flex-1 p-8 animate-fade-in">
                    <div className="max-w-2xl mx-auto space-y-4">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-16 border border-white/10 bg-white/5 rounded-lg flex items-center px-4 gap-4">
                          <div className="w-10 h-10 rounded-full bg-white/10" />
                          <div className="space-y-2 flex-1">
                            <div className="w-32 h-3 bg-white/20 rounded" />
                            <div className="w-24 h-2 bg-white/10 rounded" />
                          </div>
                          <div className="w-20 h-8 rounded bg-white/10" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </section>

        {/* Specifications of Excellence */}
        <section id="specs" className="px-6 md:px-12 max-w-7xl mx-auto py-24 border-y border-white/10 bg-black">
          <div className="mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Specifications of Excellence</h2>
            <p className="text-muted-foreground max-w-2xl">Engineered for absolute performance. No unnecessary abstractions, no bloated runtimes.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {[
              { icon: Database, title: "Cloudflare D1 Edge", desc: "SQLite replicated across the global edge network. Zero cold starts, sub-10ms query latency." },
              { icon: Zap, title: "WebRTC Spatial Audio", desc: "Peer-to-peer 320kbps opus audio. Positional acoustics designed for high-density cohorts." },
              { icon: Shield, title: "Role-Based ACLs", desc: "Granular access control policies enforced at the edge. Cryptographically secure JWT sessions." },
              { icon: Globe, title: "Real-time Topology", desc: "WebSocket multiplexing over Cloudflare Workers. Instant state synchronization across clients." }
            ].map((spec, i) => (
              <div key={i} className="space-y-4">
                <spec.icon className="w-6 h-6 text-foreground/80" />
                <h3 className="text-lg font-semibold">{spec.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{spec.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* The Four Pillars */}
        <section id="architecture" className="px-6 md:px-12 max-w-7xl mx-auto py-32 space-y-32">
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/5 text-xs font-mono text-muted-foreground">PILLAR 01</div>
              <h2 className="text-4xl font-bold tracking-tight">The Curriculum & Assessment Studio</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                A desktop-class authoring environment right in the browser. Build complex multi-module courses, upload video assets, and design interactive quizzes with automated grading mechanisms.
              </p>
              <ul className="space-y-3 pt-4">
                {['Notion-style rich text authoring', 'Drag-and-drop module sequencing', 'Live interactive question simulators'].map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm text-foreground/80">
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="aspect-square bg-card rounded-2xl border border-white/10 flex items-center justify-center relative overflow-hidden">
               <BookOpen className="w-32 h-32 text-white/5 absolute" />
               <div className="w-3/4 h-3/4 bg-black border border-white/10 rounded-xl shadow-2xl p-6 flex flex-col gap-4">
                 <div className="h-6 w-1/3 bg-white/10 rounded" />
                 <div className="h-2 w-full bg-white/5 rounded" />
                 <div className="flex-1 border border-white/10 rounded-lg flex items-center justify-center">
                   <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"><div className="w-4 h-4 bg-white rounded-sm" /></div>
                 </div>
               </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="aspect-square bg-card rounded-2xl border border-white/10 flex items-center justify-center order-2 md:order-1 relative overflow-hidden">
               <Mic className="w-32 h-32 text-white/5 absolute" />
               <div className="w-64 h-64 border border-white/10 rounded-full flex items-center justify-center relative">
                 <div className="absolute inset-0 rounded-full border border-emerald-500/20 animate-ping" style={{ animationDuration: '3s' }} />
                 <div className="w-16 h-16 bg-black border border-white/10 rounded-full flex items-center justify-center z-10"><User className="w-6 h-6 text-white" /></div>
                 <div className="absolute top-0 right-10 w-12 h-12 bg-black border border-white/10 rounded-full" />
                 <div className="absolute bottom-10 left-0 w-12 h-12 bg-black border border-white/10 rounded-full" />
               </div>
            </div>
            <div className="space-y-6 order-1 md:order-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/5 text-xs font-mono text-muted-foreground">PILLAR 02</div>
              <h2 className="text-4xl font-bold tracking-tight flex items-center gap-3">Spatial Voice Stages <span className="px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-sm font-bold border border-emerald-500/20">BETA</span></h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Engineered for clarity and density. Join ephemeral voice channels that establish peer-to-peer WebRTC connections instantly, bypassing central server bottlenecks.
              </p>
              <ul className="space-y-3 pt-4">
                {['Zero-latency P2P mesh networking', 'Crystal clear 320kbps Opus encoding', 'Hardware-accelerated noise suppression'].map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm text-foreground/80">
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </section>

        {/* Notion-Style Comparison */}
        <section className="px-6 md:px-12 max-w-5xl mx-auto py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">The Monolithic Advantage</h2>
            <p className="text-muted-foreground">Why duct-tape disparate tools when you can have a unified engine?</p>
          </div>

          <div className="border border-white/10 rounded-xl overflow-hidden bg-[#050505]">
            <div className="grid grid-cols-3 border-b border-white/10 bg-white/5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <div className="p-4 border-r border-white/10">Feature Layer</div>
              <div className="p-4 border-r border-white/10">Fragmented Stack</div>
              <div className="p-4 text-white">Flub Platform</div>
            </div>
            
            {[
              ['Real-time Chat', 'Discord / Slack', 'Native high-velocity channels'],
              ['Course Delivery', 'Teachable / Kajabi', 'Integrated Curriculum Studio'],
              ['Voice & Video', 'Zoom / Google Meet', 'Zero-latency WebRTC Stages'],
              ['Identity & Profiles', 'LinkedIn / Linktree', 'Verified Network Directory'],
              ['Data Residency', 'Scattered across 4+ silos', 'Unified edge SQLite (D1)']
            ].map((row, i) => (
              <div key={i} className="grid grid-cols-3 border-b border-white/5 text-sm">
                <div className="p-4 border-r border-white/10 text-foreground/80 font-medium">{row[0]}</div>
                <div className="p-4 border-r border-white/10 text-muted-foreground">{row[1]}</div>
                <div className="p-4 text-white font-medium bg-white/[0.02] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {row[2]}
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* Prolonged Technical Footer */}
      <footer className="border-t border-white/10 bg-black pt-20 pb-10 px-6 md:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          <div className="space-y-6 md:col-span-2">
            <Link href="/" className="font-bold text-xl tracking-tighter flex items-center gap-2">
              <Hexagon className="w-6 h-6 fill-white text-white" />
              FLUB
            </Link>
            <p className="text-muted-foreground text-sm max-w-sm leading-relaxed">
              The Precision Learning & Collaboration Engine. <br/>
              Built for performance, designed for clarity. 
            </p>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-white/5 border border-white/10 w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-mono text-muted-foreground">All systems operational</span>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-bold mb-6">Platform</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-white transition-colors">Curriculum Studio</a></li>
              <li><a href="#" className="hover:text-white transition-colors">WebRTC Voice</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Network Directory</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Edge Infrastructure</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold mb-6">Resources</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Engineering Blog</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security Manifesto</a></li>
              <li><a href="#" className="hover:text-white transition-colors">GitHub Repository</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-600">
          <p>© {new Date().getFullYear()} Flub Technologies Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-muted-foreground">Privacy Policy</a>
            <a href="#" className="hover:text-muted-foreground">Terms of Service</a>
            <a href="#" className="hover:text-muted-foreground">Telemetry Data</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
