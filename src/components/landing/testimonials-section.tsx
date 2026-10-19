"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";

const testimonials = [
  {
    quote: "Flub completely transformed our robotics cohort. The governance system with President roles feels like Apple designed Discord for serious student organizations.",
    name: "Elena Liu",
    role: "President, Autonomous Robotics Association",
    avatar: "from-blue-600 to-indigo-600",
    initials: "EL",
  },
  {
    quote: "The *gm calendar shortcut alone saves us 20 minutes per meeting. Everything our hackathon team needs is right inside Flub \u2014 chat, kanban, voice rooms, and courses.",
    name: "Marcus Chen",
    role: "Lead Organizer, HackMIT",
    avatar: "from-emerald-600 to-teal-600",
    initials: "MC",
  },
  {
    quote: "We migrated our entire 300-member design club from Discord and the difference is night and day. Flub feels premium, polished, and purpose-built for communities that care.",
    name: "Sarah Ashworth",
    role: "Co-founder, Creative Collective",
    avatar: "from-violet-600 to-purple-600",
    initials: "SA",
  },
  {
    quote: "The MCP integrations are game-changing. We connect Claude, Linear, and GitHub directly into our workspace. It's like having a custom-built ops center for our builder cohort.",
    name: "Dev Patel",
    role: "CTO, BuilderDAO",
    avatar: "from-amber-600 to-orange-600",
    initials: "DP",
  },
];

export function TestimonialsSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive(prev => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-24 px-6 md:px-12 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full bg-white/[0.02] blur-[100px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] backdrop-blur-md text-xs font-semibold text-white/70 mb-6"
          >
            <Star className="w-3.5 h-3.5 text-amber-400" />
            <span>Loved by Next-Gen Leaders</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight"
          >
            Don&apos;t take our word for it
          </motion.h2>
        </div>

        {/* Testimonial Card */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.96 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="text-center p-8 md:p-14 rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.08]"
            >
              <Quote className="w-10 h-10 text-white/10 mx-auto mb-6" />
              <blockquote className="text-xl md:text-2xl lg:text-3xl font-medium text-white/90 leading-relaxed mb-8 max-w-3xl mx-auto">
                &ldquo;{testimonials[active].quote}&rdquo;
              </blockquote>
              <div className="flex items-center justify-center gap-4">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${testimonials[active].avatar} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                  {testimonials[active].initials}
                </div>
                <div className="text-left">
                  <div className="font-bold text-white text-sm">{testimonials[active].name}</div>
                  <div className="text-xs text-white/40">{testimonials[active].role}</div>
                </div>
              </div>

              {/* Stars */}
              <div className="flex items-center justify-center gap-1 mt-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setActive(prev => (prev - 1 + testimonials.length) % testimonials.length)}
              className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.10] transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    active === i ? "bg-white w-6" : "bg-white/20 hover:bg-white/40"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => setActive(prev => (prev + 1) % testimonials.length)}
              className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.10] transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
