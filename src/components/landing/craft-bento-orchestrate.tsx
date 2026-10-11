"use client";

import { useState } from "react";
import { 
  ShieldCheck, Users, Check, ArrowRight, LayoutTemplate, 
  Radio, Share2, Sparkles, SlidersHorizontal, Lock
} from "lucide-react";
import Link from "next/link";

export function CraftBentoOrchestrate() {
  const [isAdminOnly, setIsAdminOnly] = useState(true);

  return (
    <div className="w-full rounded-[36px] bg-[#9BB0F3] p-8 md:p-12 lg:p-16 text-slate-950 relative overflow-hidden shadow-[0_20px_50px_rgba(79,70,229,0.12)] border border-indigo-200/40">
      
      {/* Background Tactile Paper Texture Grain */}
      <div 
        className="absolute inset-0 opacity-15 pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(#1e1b4b 1px, transparent 1px)`,
          backgroundSize: "20px 20px"
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
        
        {/* Left Side: Overlapping Mockup Cards */}
        <div className="lg:col-span-6 relative flex items-center justify-center min-h-[380px]">
          
          {/* Back Card (Clean White macOS Window) */}
          <div className="w-full max-w-[380px] rounded-2xl bg-white/95 dark:bg-[#181A20] shadow-[0_20px_40px_rgba(0,0,0,0.12)] border border-black/[0.06] p-5 pb-6">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-black/[0.05]">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
              </div>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                Todo Matrix
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                <div className="w-4 h-4 rounded bg-emerald-500 text-white flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
                <span>Elect Flub President & Administrators</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                <div className="w-4 h-4 rounded bg-emerald-500 text-white flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
                <span>Lock sensitive discussion rooms to Admins</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-400 line-through">
                <div className="w-4 h-4 rounded border border-slate-300" />
                <span>Assign builder badges to contributors</span>
              </div>
            </div>
          </div>

          {/* Front Floating Card (Warm Peach/Apricot Tint - Like Craft Screenshot) */}
          <div className="absolute top-10 right-2 sm:right-6 w-full max-w-[340px] rounded-2xl bg-[#FFE4D6] shadow-[0_25px_50px_rgba(0,0,0,0.18)] border border-[#FFD0B8] p-5 text-slate-900 transition-transform hover:scale-[1.02] duration-300">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F5C2A8]">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#E57373]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#FFB74D]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#81C784]" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFA07A] text-slate-900">
                Flub Governance
              </span>
            </div>

            <h4 className="font-bold text-base mb-1 text-slate-900">President & Roles Engine</h4>
            <p className="text-xs text-slate-700 mb-4 leading-relaxed">
              Automatic creator promotion. Full granular permission overrides.
            </p>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded-xl bg-white/70 backdrop-blur-xs">
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-700" />
                  Creator = President
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold bg-indigo-100 text-indigo-800">
                  AUTO
                </span>
              </div>

              <div 
                onClick={() => setIsAdminOnly(!isAdminOnly)}
                className="flex items-center justify-between p-2 rounded-xl bg-white/70 backdrop-blur-xs cursor-pointer hover:bg-white transition-colors"
              >
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-red-600" />
                  Admin Only Rooms
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold transition-colors ${
                  isAdminOnly ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
                }`}>
                  {isAdminOnly ? "ENABLED" : "OFF"}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Editorial Content (Exactly matching Craft Layout) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-slate-800/80">
            WRITE & GOVERN
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-normal leading-[1.08] text-slate-950 tracking-tight">
            From first thought <br className="hidden sm:inline" />
            to final form
          </h2>

          <p className="text-base md:text-lg text-slate-800/90 max-w-xl leading-relaxed">
            In Flub, your community moves with you — elect leaders, create custom role tiers, lock discussion rooms to administrators, and transform spontaneous group chats into structured cohorts you&apos;re proud to showcase.
          </p>

          <div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-slate-900 font-semibold text-sm shadow-[0_10px_25px_-5px_rgba(0,0,0,0.15)] hover:shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <span>Explore Roles</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Feature Grid Chips */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-900/10">
            <div className="flex items-center gap-2.5 font-medium text-sm text-slate-900">
              <LayoutTemplate className="w-4 h-4 opacity-80" />
              <span>Cohort Templates</span>
            </div>
            <div className="flex items-center gap-2.5 font-medium text-sm text-slate-900">
              <Radio className="w-4 h-4 opacity-80" />
              <span>Voice & Rooms</span>
            </div>
            <div className="flex items-center gap-2.5 font-medium text-sm text-slate-900">
              <Sparkles className="w-4 h-4 opacity-80" />
              <span>Write with AI</span>
            </div>
            <div className="flex items-center gap-2.5 font-medium text-sm text-slate-900">
              <Share2 className="w-4 h-4 opacity-80" />
              <span>Publish & Share</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
