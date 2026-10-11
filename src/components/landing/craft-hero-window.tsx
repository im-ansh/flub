"use client";

import { useState } from "react";
import { 
  FileText, CheckSquare, Calendar, Star, Users, MessageSquare, 
  Sparkles, Check, ChevronRight, Hash, ShieldCheck, Flame, ArrowUpRight
} from "lucide-react";

export function CraftHeroWindow() {
  const [activeCard, setActiveCard] = useState<number>(0);
  const [tasks, setTasks] = useState([
    { id: 1, text: "Draft Club Charter for Fall Cohort", done: true },
    { id: 2, text: "Review Flub President role permissions", done: true },
    { id: 3, text: "Sync Google Calendar agenda via *gm", done: false },
    { id: 4, text: "Host AI Robotics discussion room", done: false },
  ]);

  const toggleTask = (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const cards = [
    {
      id: 0,
      title: "Reading list & Ideas",
      subtitle: "Alex Rivera",
      tag: "Vision 2026",
      bg: "bg-[#FEE4E2] border-[#FECDCA] text-[#7A271A]",
      badgeBg: "bg-[#F04438] text-white",
      highlight: "Collective intelligence for student cohorts and research builders.",
    },
    {
      id: 1,
      title: "Cohort Sprint #04",
      subtitle: "Weekly Sync",
      tag: "Active",
      bg: "bg-[#FEF0C7] border-[#FEDF89] text-[#713B12]",
      badgeBg: "bg-[#F79009] text-white",
      highlight: "3 discussion rooms scheduled. Real-time note sync ready.",
    },
    {
      id: 2,
      title: "Hackathon Roadmap",
      subtitle: "Friday Night",
      tag: "Launchpad",
      bg: "bg-[#D1FADF] border-[#A6F4C5] text-[#054F31]",
      badgeBg: "bg-[#12B76A] text-white",
      highlight: "Prize matrix set. MCP connections deployed for all participants.",
    },
    {
      id: 3,
      title: "Governance & Roles",
      subtitle: "Permissions",
      tag: "Flub Core",
      bg: "bg-[#E0EAFF] border-[#C7D7FE] text-[#1E40AF]",
      badgeBg: "bg-[#4338CA] text-white",
      highlight: "President, Admins, Moderators, and Builders configured.",
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto rounded-3xl bg-white/95 dark:bg-[#16181D]/95 backdrop-blur-2xl shadow-[0_30px_90px_-20px_rgba(0,0,0,0.18)] border border-black/[0.08] dark:border-white/[0.08] overflow-hidden transition-all duration-500">
      
      {/* ─── Window Header Bar ─── */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-black/[0.06] dark:border-white/[0.06] bg-slate-50/70 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]/50 shadow-xs" />
          <div className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]/50 shadow-xs" />
          <div className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29]/50 shadow-xs" />
        </div>

        {/* Center Pill Tab */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.04] text-xs font-medium text-slate-700 dark:text-slate-300">
          <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>All Spaces & Docs</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        </div>

        <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-xs">
          <span className="hidden sm:inline font-mono">cmd + k</span>
          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
            FL
          </div>
        </div>
      </div>

      {/* ─── App Body ─── */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
        
        {/* Left Mini Sidebar */}
        <div className="hidden md:flex md:col-span-3 border-r border-black/[0.06] dark:border-white/[0.06] bg-slate-50/40 dark:bg-white/[0.01] p-4 flex-col justify-between text-xs">
          <div className="space-y-4">
            {/* User Profile */}
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.04] shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
                ✨
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">Alex&apos;s Space</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-2.5 h-2.5" /> Flub President
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] font-medium text-slate-900 dark:text-white">
                <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>All Docs</span>
              </div>
              <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-black/[0.03] transition-colors">
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Tasks & Goals</span>
              </div>
              <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-black/[0.03] transition-colors">
                <Calendar className="w-3.5 h-3.5" />
                <span>Calendar Sync</span>
                <span className="ml-auto text-[9px] px-1 rounded bg-blue-100 text-blue-700 font-mono">*gm</span>
              </div>
              <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-black/[0.03] transition-colors">
                <Users className="w-3.5 h-3.5" />
                <span>Member Roles</span>
              </div>
            </div>

            {/* Discussion Rooms */}
            <div className="pt-2">
              <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 mb-1.5">
                Live Rooms
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center justify-between px-2 py-1 rounded text-slate-700 dark:text-slate-300 hover:bg-black/[0.03]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    # general-chat
                  </span>
                  <span className="text-[10px] text-slate-400">14</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 rounded text-slate-700 dark:text-slate-300 hover:bg-black/[0.03]">
                  <span className="flex items-center gap-1.5">
                    <Hash className="w-3 h-3 text-slate-400" />
                    # robotics-lab
                  </span>
                  <span className="text-[10px] text-slate-400">8</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 rounded text-slate-700 dark:text-slate-300 hover:bg-black/[0.03]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3 h-3 text-purple-500" />
                    # admin-hq
                  </span>
                  <span className="text-[9px] px-1 rounded bg-purple-100 text-purple-700">Admin</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50">
            <div className="font-semibold text-blue-900 dark:text-blue-200 flex items-center gap-1.5 text-[11px]">
              <Sparkles className="w-3 h-3 text-blue-600" />
              Connected MCP
            </div>
            <p className="text-[10px] text-blue-700/80 dark:text-blue-300/80 mt-0.5">
              Anthropic, Supabase & Linear active.
            </p>
          </div>
        </div>

        {/* Right Main Canvas */}
        <div className="col-span-1 md:col-span-9 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold font-serif text-slate-900 dark:text-white">All Documents & Cohorts</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                  4 active
                </span>
              </div>
              <button className="text-xs px-3 py-1.5 rounded-lg bg-black text-white dark:bg-white dark:text-black font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity">
                <span>+ New Space</span>
              </button>
            </div>

            {/* Bento Mini-Cards Grid (Replicating Craft Screenshot) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
              {cards.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setActiveCard(c.id)}
                  className={`p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer relative ${c.bg} ${
                    activeCard === c.id
                      ? "ring-2 ring-slate-900 dark:ring-white scale-[1.02] shadow-md"
                      : "hover:scale-[1.01] opacity-90 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${c.badgeBg}`}>
                      {c.tag}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </div>
                  <h4 className="font-bold text-sm tracking-tight mb-1">{c.title}</h4>
                  <p className="text-[11px] opacity-75 mb-3">{c.subtitle}</p>
                  <div className="text-[10px] line-clamp-2 leading-relaxed opacity-90 border-t border-black/10 dark:border-white/10 pt-2">
                    {c.highlight}
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Document Preview Box */}
            <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-slate-50/60 dark:bg-white/[0.02] p-5">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-black/[0.05] dark:border-white/[0.05]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                    {cards[activeCard].title} — Live Checklist
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">Interactive Sandbox</span>
              </div>

              <div className="space-y-2.5">
                {tasks.map(t => (
                  <div
                    key={t.id}
                    onClick={() => toggleTask(t.id)}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.04] cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <div
                      className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                        t.done
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-slate-300 dark:border-slate-600 bg-transparent"
                      }`}
                    >
                      {t.done && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`text-xs font-medium transition-all ${
                        t.done
                          ? "text-slate-400 dark:text-slate-500 line-through"
                          : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {t.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Bar Info */}
          <div className="flex items-center justify-between pt-4 text-xs text-slate-500 dark:text-slate-400 border-t border-black/[0.05] dark:border-white/[0.05]">
            <span className="flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              Sub-millisecond state sync on Cloudflare Edge
            </span>
            <span className="font-mono text-[11px]">Synced 1s ago</span>
          </div>
        </div>

      </div>
    </div>
  );
}
