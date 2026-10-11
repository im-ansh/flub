"use client";

import { useState } from "react";
import { 
  Sparkles, Grid, Compass, Users, ArrowRight, Bot, 
  Terminal, Calendar, MessageSquare, Code, Cpu, Workflow
} from "lucide-react";
import Link from "next/link";

export function CraftBentoImagine() {
  const [activeTemplate, setActiveTemplate] = useState("Hackathon Hub");

  const mcpIcons = [
    { name: "Claude", color: "bg-amber-500", letter: "C" },
    { name: "ChatGPT", color: "bg-emerald-600", letter: "G" },
    { name: "Linear", color: "bg-indigo-600", letter: "L" },
    { name: "Cursor", color: "bg-blue-600", letter: "C" },
    { name: "Raycast", color: "bg-rose-500", letter: "R" },
    { name: "VS Code", color: "bg-sky-500", letter: "V" },
    { name: "GitHub", color: "bg-neutral-800", letter: "G" },
    { name: "Supabase", color: "bg-teal-500", letter: "S" },
  ];

  const apiIcons = [
    { name: "Calendar", color: "bg-blue-500", letter: "📅" },
    { name: "Workspace", color: "bg-red-500", letter: "📁" },
    { name: "Slack", color: "bg-purple-600", letter: "#" },
    { name: "Notion", color: "bg-neutral-800", letter: "N" },
    { name: "Discord", color: "bg-indigo-500", letter: "D" },
    { name: "Zoom", color: "bg-blue-600", letter: "Z" },
    { name: "Spotify", color: "bg-green-500", letter: "♫" },
    { name: "PostHog", color: "bg-amber-600", letter: "P" },
  ];

  const templates = ["Hackathon Hub", "Reading Tracker", "Robotics Lab", "Dream Journal"];

  return (
    <div className="w-full rounded-[36px] bg-[#89C59F] p-8 md:p-12 lg:p-16 text-slate-950 relative overflow-hidden shadow-[0_20px_50px_rgba(16,185,129,0.12)] border border-emerald-200/50">
      
      {/* Background Stipple Texture */}
      <div 
        className="absolute inset-0 opacity-15 pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(#064e3b 1px, transparent 1px)`,
          backgroundSize: "20px 20px"
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
        
        {/* Left Side: Editorial Content */}
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-emerald-950/80">
            IMAGINE
          </div>

          <h2 className="text-4xl md:text-5xl font-serif font-normal leading-[1.1] text-slate-950 tracking-tight">
            Imagine the possibilities when everything&apos;s connected to Flub
          </h2>

          <p className="text-base text-slate-900/85 max-w-md leading-relaxed">
            Make Flub yours — connect the AI models and tools your cohort loves, trigger live agendas with <span className="font-mono bg-white/40 px-1.5 py-0.5 rounded text-xs font-semibold">*gm</span>, and build exactly what your club needs.
          </p>

          <div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-slate-900 font-semibold text-sm shadow-[0_10px_25px_-5px_rgba(0,0,0,0.15)] hover:shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <span>Learn more</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right Side: Bento Sub-cards (Exactly like Craft Screenshot 1) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Top Row: Two Equal White Sub-cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Sub-card 1: MCP Connections */}
            <div className="rounded-3xl bg-white p-5 shadow-xs border border-emerald-950/5 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 font-bold text-xs text-slate-900 mb-3.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>MCP connections</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {mcpIcons.map((icon, i) => (
                  <div
                    key={i}
                    title={icon.name}
                    className={`w-9 h-9 rounded-xl ${icon.color} text-white flex items-center justify-center font-bold text-xs shadow-xs hover:scale-110 transition-transform cursor-pointer`}
                  >
                    {icon.letter}
                  </div>
                ))}
              </div>
            </div>

            {/* Sub-card 2: API Integrations */}
            <div className="rounded-3xl bg-white p-5 shadow-xs border border-emerald-950/5 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 font-bold text-xs text-slate-900 mb-3.5">
                <Grid className="w-3.5 h-3.5 text-blue-500" />
                <span>API integrations</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {apiIcons.map((icon, i) => (
                  <div
                    key={i}
                    title={icon.name}
                    className={`w-9 h-9 rounded-xl ${icon.color} text-white flex items-center justify-center font-bold text-xs shadow-xs hover:scale-110 transition-transform cursor-pointer`}
                  >
                    {icon.letter}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Sub-card 3: Start Building */}
          <div className="rounded-3xl bg-white p-5 shadow-xs border border-emerald-950/5">
            <div className="flex items-center gap-2 font-bold text-xs text-slate-900 mb-3">
              <Compass className="w-3.5 h-3.5 text-emerald-600" />
              <span>Start Building</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {templates.map(tpl => (
                <button
                  key={tpl}
                  onClick={() => setActiveTemplate(tpl)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-center transition-all ${
                    activeTemplate === tpl
                      ? "bg-[#89C59F] text-slate-950 shadow-xs"
                      : "bg-[#89C59F]/30 hover:bg-[#89C59F]/50 text-slate-800"
                  }`}
                >
                  {tpl}
                </button>
              ))}
            </div>
          </div>

          {/* Sub-card 4: Community Stack */}
          <div className="rounded-3xl bg-white p-4 shadow-xs border border-emerald-950/5 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
              <Users className="w-4 h-4 text-slate-600" />
              <span>Community</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-sky-300 border-2 border-white" />
                <div className="w-6 h-6 rounded-full bg-emerald-300 border-2 border-white" />
                <div className="w-6 h-6 rounded-full bg-indigo-300 border-2 border-white" />
                <div className="w-6 h-6 rounded-full bg-amber-300 border-2 border-white" />
                <div className="w-6 h-6 rounded-full bg-slate-800 border-2 border-white" />
              </div>
              <div className="text-right">
                <div className="font-bold text-xs text-slate-900">500+ builders</div>
                <div className="text-[10px] text-slate-500">Explore community spaces</div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
