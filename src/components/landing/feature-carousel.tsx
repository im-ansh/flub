"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, ShieldCheck, Calendar,
  BookOpen, Radio, LayoutGrid, ChevronLeft, ChevronRight,
  Zap
} from "lucide-react";

const features = [
  {
    id: "chat",
    icon: MessageSquare,
    label: "Real-time Chat",
    title: "Lightning-fast messaging that feels alive",
    description: "Rich markdown, threaded replies, emoji reactions, and sub-millisecond sync powered by Cloudflare\u2019s edge network. Every conversation is instant.",
    color: "from-blue-500 to-cyan-400",
    bgGlow: "bg-blue-500/20",
    previewData: {
      type: "chat" as const,
      messages: [
        { name: "Alex R.", msg: "Just pushed the new firmware update \ud83d\ude80", time: "2m", avatar: "bg-violet-500" },
        { name: "Sam K.", msg: "Looks great! The sensor calibration is spot on", time: "1m", avatar: "bg-emerald-500" },
        { name: "Maya L.", msg: "Running tests now \u2014 will report back in 15min", time: "now", avatar: "bg-amber-500" },
      ],
    },
  },
  {
    id: "roles",
    icon: ShieldCheck,
    label: "Governance & Roles",
    title: "Built-in hierarchy that actually works",
    description: "President, Admin, Moderator, Builder \u2014 every role is configurable. Lock channels, assign permissions, and run your community like a pro organization.",
    color: "from-violet-500 to-purple-400",
    bgGlow: "bg-violet-500/20",
    previewData: {
      type: "roles" as const,
      roles: [
        { role: "President", perm: "Full Control", badge: "bg-amber-500", icon: "\ud83d\udc51" },
        { role: "Administrator", perm: "Manage All", badge: "bg-red-500", icon: "\ud83d\udee1\ufe0f" },
        { role: "Moderator", perm: "Moderate Chat", badge: "bg-blue-500", icon: "\u26a1" },
        { role: "Builder", perm: "Create Content", badge: "bg-emerald-500", icon: "\ud83d\udd27" },
      ],
    },
  },
  {
    id: "calendar",
    icon: Calendar,
    label: "Calendar Sync",
    title: "Type *gm \u2014 your calendar appears instantly",
    description: "No more switching tabs. Type the magic shortcut in any channel to pull your Google Calendar events and send meeting invites with a single tap.",
    color: "from-amber-500 to-orange-400",
    bgGlow: "bg-amber-500/20",
    previewData: { type: "calendar" as const },
  },
  {
    id: "courses",
    icon: BookOpen,
    label: "Courses & Learning",
    title: "Structured courses inside your community",
    description: "Build cohort-based learning experiences with modules, quizzes, progress tracking, and certificates \u2014 all without leaving Flub.",
    color: "from-emerald-500 to-teal-400",
    bgGlow: "bg-emerald-500/20",
    previewData: {
      type: "courses" as const,
      courses: [
        { title: "Intro to Robotics", progress: 100, students: 24, color: "bg-emerald-500" },
        { title: "Advanced ML Models", progress: 67, students: 18, color: "bg-blue-500" },
        { title: "Design Thinking", progress: 34, students: 31, color: "bg-violet-500" },
      ],
    },
  },
  {
    id: "rooms",
    icon: Radio,
    label: "Discussion Rooms",
    title: "Voice & video rooms for real-time collaboration",
    description: "Spin up voice rooms, video calls, and live screen sharing sessions instantly. Perfect for hackathons, study groups, and team standups.",
    color: "from-rose-500 to-pink-400",
    bgGlow: "bg-rose-500/20",
    previewData: { type: "rooms" as const },
  },
  {
    id: "kanban",
    icon: LayoutGrid,
    label: "Project Kanban",
    title: "Visual project boards built right in",
    description: "Organize hackathon tasks, club initiatives, and team projects with drag-and-drop kanban boards. Assign, track, and ship \u2014 all inside Flub.",
    color: "from-sky-500 to-indigo-400",
    bgGlow: "bg-sky-500/20",
    previewData: {
      type: "kanban" as const,
      columns: [
        { col: "To Do", items: ["Research APIs", "Write specs"], color: "border-slate-500/30" },
        { col: "In Progress", items: ["Build prototype"], color: "border-amber-500/30" },
        { col: "Done", items: ["Setup repo", "Design mockup"], color: "border-emerald-500/30" },
      ],
    },
  },
];

function FeaturePreview({ data }: { data: (typeof features)[number]["previewData"] }) {
  if (data.type === "chat" && "messages" in data) {
    return (
      <div className="space-y-3">
        {data.messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
            className="flex items-start gap-3 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/[0.06]"
          >
            <div className={`w-8 h-8 rounded-full ${m.avatar} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}>
              {m.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white">{m.name}</span>
                <span className="text-[10px] text-white/40">{m.time}</span>
              </div>
              <p className="text-xs text-white/70 mt-0.5">{m.msg}</p>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  if (data.type === "roles" && "roles" in data) {
    return (
      <div className="space-y-2.5">
        {data.roles.map((r, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/[0.06]"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-base">{r.icon}</span>
              <span className="text-xs font-semibold text-white">{r.role}</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${r.badge} text-white font-semibold`}>
              {r.perm}
            </span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (data.type === "calendar") {
    return (
      <div className="space-y-3">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-3 rounded-xl bg-white/5 border border-white/[0.06]">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-[9px] font-bold">AR</div>
            <span className="text-xs text-white/70">Alex typed <code className="text-amber-400 bg-white/10 px-1.5 rounded">*gm</code></span>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-amber-300">Today&apos;s Agenda</span>
          </div>
          <div className="text-xs font-semibold text-white">Robotics Sprint Review</div>
          <div className="text-[11px] text-white/50 mt-0.5">4:00 PM – 5:00 PM • Google Meet</div>
          <button className="mt-2 px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-semibold">
            Join Meeting →
          </button>
        </motion.div>
      </div>
    );
  }

  if (data.type === "courses" && "courses" in data) {
    return (
      <div className="space-y-2.5">
        {data.courses.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }} className="p-3 rounded-xl bg-white/5 border border-white/[0.06]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white">{c.title}</span>
              <span className="text-[10px] text-white/40">{c.students} students</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${c.progress}%` }} transition={{ delay: i * 0.12 + 0.3, duration: 0.8 }} className={`h-full rounded-full ${c.color}`} />
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  if (data.type === "rooms") {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-4 rounded-xl bg-white/5 border border-white/[0.06]">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-white">\ud83c\udf99\ufe0f Design Review Room</span>
          <span className="text-[10px] text-white/40 ml-auto">Live</span>
        </div>
        <div className="flex items-center gap-2">
          {["bg-violet-500", "bg-cyan-500", "bg-amber-500", "bg-rose-500"].map((c, i) => (
            <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }} className={`w-8 h-8 rounded-full ${c} border-2 border-white/10 flex items-center justify-center`}>
              <div className="w-3 h-3 rounded-full bg-white/30 animate-pulse" />
            </motion.div>
          ))}
          <div className="w-8 h-8 rounded-full bg-white/10 border-2 border-dashed border-white/20 flex items-center justify-center text-white/40 text-xs">+</div>
        </div>
      </motion.div>
    );
  }

  if (data.type === "kanban" && "columns" in data) {
    return (
      <div className="grid grid-cols-3 gap-2">
        {data.columns.map((col, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className={`p-2 rounded-xl bg-white/5 border ${col.color}`}>
            <div className="text-[10px] font-bold text-white/60 uppercase tracking-wider mb-2">{col.col}</div>
            {col.items.map((item, j) => (
              <div key={j} className="p-2 rounded-lg bg-white/5 text-[10px] text-white/80 mb-1.5 last:mb-0">{item}</div>
            ))}
          </motion.div>
        ))}
      </div>
    );
  }

  return null;
}

export function FeatureCarousel() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const navigate = useCallback((newIndex: number) => {
    setDirection(newIndex > active ? 1 : -1);
    setActive(newIndex);
  }, [active]);

  const next = useCallback(() => {
    setDirection(1);
    setActive(prev => (prev + 1) % features.length);
  }, []);

  const prev = useCallback(() => {
    setDirection(-1);
    setActive(prev => (prev - 1 + features.length) % features.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, isPaused]);

  const current = features[active];
  const Icon = current.icon;

  return (
    <section className="py-24 px-6 md:px-12 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full ${current.bgGlow} blur-[120px] opacity-30 transition-all duration-700`} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] backdrop-blur-md text-xs font-semibold text-white/70 mb-6">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Everything Your Community Needs</span>
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight mb-5">
            Powerful features,{" "}
            <span className={`bg-gradient-to-r ${current.color} bg-clip-text text-transparent transition-all duration-500`}>
              beautifully crafted
            </span>
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-base md:text-lg text-white/50 max-w-2xl mx-auto">
            Every feature is designed with obsessive attention to detail. Built for student clubs, builder cohorts, and creative teams who demand the best.
          </motion.p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {features.map((f, i) => {
            const FIcon = f.icon;
            return (
              <button key={f.id} onClick={() => navigate(i)} onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)} className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 ${active === i ? "bg-white text-slate-900 shadow-lg shadow-white/10 scale-105" : "bg-white/[0.06] text-white/60 hover:bg-white/[0.10] hover:text-white/80 border border-white/[0.06]"}`}>
                <FIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{f.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative" onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div key={current.id} custom={direction} initial={{ opacity: 0, x: direction * 60, scale: 0.97 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: direction * -60, scale: 0.97 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] overflow-hidden">
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${current.color} flex items-center justify-center mb-6 shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4">{current.title}</h3>
                <p className="text-sm md:text-base text-white/50 leading-relaxed mb-8 max-w-md">{current.description}</p>
                <div className="flex items-center gap-2">
                  {features.map((_, i) => (
                    <button key={i} onClick={() => navigate(i)} className="relative h-1.5 rounded-full overflow-hidden transition-all duration-300" style={{ width: active === i ? 32 : 12 }}>
                      <div className="absolute inset-0 bg-white/20 rounded-full" />
                      {active === i && (
                        <motion.div initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 5, ease: "linear" }} className={`absolute inset-0 bg-gradient-to-r ${current.color} rounded-full`} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-8 md:p-10 bg-white/[0.02] border-t lg:border-t-0 lg:border-l border-white/[0.06] flex items-center">
                <div className="w-full">
                  <FeaturePreview data={current.previewData} />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/10 items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all z-20 hidden lg:flex">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/10 items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all z-20 hidden lg:flex">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
