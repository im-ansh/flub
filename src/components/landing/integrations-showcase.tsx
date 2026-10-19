"use client";

import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

const integrations = [
  { name: "Claude", desc: "AI assistant", gradient: "from-amber-500 to-orange-500", letter: "C" },
  { name: "ChatGPT", desc: "Language model", gradient: "from-emerald-500 to-green-500", letter: "G" },
  { name: "Linear", desc: "Issue tracking", gradient: "from-indigo-500 to-violet-500", letter: "L" },
  { name: "GitHub", desc: "Code hosting", gradient: "from-slate-600 to-slate-800", letter: "G" },
  { name: "Supabase", desc: "Backend", gradient: "from-emerald-400 to-teal-500", letter: "S" },
  { name: "Notion", desc: "Documentation", gradient: "from-slate-700 to-neutral-800", letter: "N" },
  { name: "Figma", desc: "Design", gradient: "from-pink-500 to-rose-500", letter: "F" },
  { name: "Slack", desc: "Messaging", gradient: "from-purple-500 to-fuchsia-500", letter: "#" },
  { name: "Google Cal", desc: "Scheduling", gradient: "from-blue-500 to-sky-500", letter: "\ud83d\udcc5" },
  { name: "Zoom", desc: "Video calls", gradient: "from-blue-600 to-blue-700", letter: "Z" },
  { name: "Discord", desc: "Import", gradient: "from-indigo-500 to-blue-600", letter: "D" },
  { name: "PostHog", desc: "Analytics", gradient: "from-amber-600 to-orange-600", letter: "P" },
  { name: "Vercel", desc: "Deploy", gradient: "from-slate-800 to-black", letter: "V" },
  { name: "Raycast", desc: "Launcher", gradient: "from-rose-500 to-red-500", letter: "R" },
  { name: "VS Code", desc: "Editor", gradient: "from-sky-500 to-blue-600", letter: "V" },
  { name: "Spotify", desc: "Music", gradient: "from-green-500 to-emerald-600", letter: "\u266b" },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 20, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1 },
};

export function IntegrationsShowcase() {
  return (
    <section className="py-24 px-6 md:px-12 relative overflow-hidden">
      {/* Ambient Gradient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-violet-500/10 blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[150px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] backdrop-blur-md text-xs font-semibold text-white/70 mb-6"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Integrations & MCP</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight mb-5"
          >
            Connects to{" "}
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              everything
            </span>{" "}
            you love
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-base md:text-lg text-white/50 max-w-2xl mx-auto"
          >
            MCP-native architecture means Flub plugs into your AI tools, dev stack, and productivity apps with zero friction.
          </motion.p>
        </div>

        {/* Integration Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-12"
        >
          {integrations.map((int) => (
            <motion.div
              key={int.name}
              variants={item}
              whileHover={{ scale: 1.08, y: -4 }}
              className="group flex flex-col items-center gap-2.5 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.12] transition-all cursor-pointer"
            >
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${int.gradient} flex items-center justify-center text-white font-bold text-sm shadow-lg group-hover:shadow-xl transition-shadow`}>
                {int.letter}
              </div>
              <div className="text-center">
                <div className="text-[11px] font-semibold text-white/80 group-hover:text-white transition-colors">{int.name}</div>
                <div className="text-[9px] text-white/30 group-hover:text-white/50 transition-colors">{int.desc}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 md:p-8 rounded-2xl bg-gradient-to-r from-violet-500/10 to-blue-500/10 border border-white/[0.08] backdrop-blur-xl"
        >
          <div>
            <h3 className="text-lg font-bold text-white mb-1">MCP-Native Architecture</h3>
            <p className="text-sm text-white/50">Connect any Model Context Protocol tool, AI agent, or API endpoint to your Flub workspace.</p>
          </div>
          <Link
            href="/login"
            className="shrink-0 px-6 py-3 rounded-full bg-white text-slate-900 font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-2"
          >
            <span>Explore Integrations</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
