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
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
}