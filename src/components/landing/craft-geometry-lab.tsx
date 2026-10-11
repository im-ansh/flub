"use client";

import { useState } from "react";
import { FlubGeometricLogo } from "./flub-geometric-logo";
import { Compass, Sparkles, Sliders, CheckCircle2 } from "lucide-react";

export function CraftGeometryLab() {
  const [mode, setMode] = useState<"solid" | "blueprint">("blueprint");
  const [activeLetter, setActiveLetter] = useState<"F" | "L" | "U" | "B">("F");

  const letters = {
    F: {
      name: "Letter F",
      angle: "θ = 90°",
      arc: "r = 22px quadrant",
      golden: "φ = 1.618 crossbar",
      formula: "P(t) = (1-t)²P₀ + 2t(1-t)P₁ + t²P₂",
      desc: "Constructed from a vertical pillar capped with a 90° circular quadrant arc at the outer apex, intersected at the golden ratio cord (φ = 1.618) by an orthogonal mid-beam.",
    },
    L: {
      name: "Letter L",
      angle: "θ = 90°",
      arc: "r = 8px fillet",
      golden: "W/H = 0.618",
      formula: "v₁ · v₂ = 0 (Euclidean orthogonality)",
      desc: "Right-angled Euclidean pillar descending into an orthogonal base foot with a 45° terminal chamfer.",
    },
    U: {
      name: "Letter U",
      angle: "180° (π rad)",
      arc: "R = 33px, r = 13px",
      golden: "Concentric Euler arcs",
      formula: "x² + (y - y₀)² = R² (y ≥ y₀)",
      desc: "Dual parallel vertical pillars joined at the base by concentric semicircular arcs spanning exactly π radians.",
    },
    B: {
      name: "Letter B",
      angle: "Double tangent",
      arc: "R₁ = 21px, R₂ = 22px",
      golden: "Inflection cusp at y=56",
      formula: "C₁(r₁) ∩ C₂(r₂) at golden junction",
      desc: "Dual stacked harmonic circular lobes tangent to the vertical spine, proportioned with slight optical base weighting for gravitational harmony.",
    },
  };

  return (
    <section id="geometry" className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
          <Compass className="w-3.5 h-3.5" />
          The Mathematical Typography
        </div>
        <h2 className="text-4xl md:text-5xl font-serif text-slate-900 dark:text-white tracking-tight mb-4">
          Coded with arcs, angles, and golden ratios
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
          Unlike generic vector text, every stroke of the FLUB identity is generated through pure Euclidean geometry — precision quadrant sweeps, concentric Euler arcs, and harmonic tangents.
        </p>
      </div>

      {/* Main Interactive Stage */}
      <div className="rounded-[36px] bg-white dark:bg-[#121418] border border-black/[0.08] dark:border-white/[0.08] shadow-[0_20px_60px_rgba(0,0,0,0.06)] p-8 md:p-14 overflow-hidden">
        
        {/* Top Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-black/[0.06] dark:border-white/[0.06]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode("blueprint")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                mode === "blueprint"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200"
              }`}
            >
              📐 Blueprint Drafting View
            </button>
            <button
              onClick={() => setMode("solid")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                mode === "solid"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                  : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200"
              }`}
            >
              ⬛ Solid Modernist View
            </button>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/[0.06] p-1 rounded-xl">
            {(["F", "L", "U", "B"] as const).map(letter => (
              <button
                key={letter}
                onClick={() => setActiveLetter(letter)}
                className={`w-8 h-8 rounded-lg font-mono font-bold text-xs transition-all ${
                  activeLetter === letter
                    ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>

        {/* Central Display */}
        <div className="flex flex-col items-center justify-center py-10 bg-slate-50/70 dark:bg-black/20 rounded-2xl border border-black/[0.04] dark:border-white/[0.04] mb-8">
          <FlubGeometricLogo
            size="hero"
            showGuides={mode === "blueprint"}
            interactive={true}
            dark={false}
          />
          <p className="mt-4 text-xs font-mono text-slate-400">
            Hover or click any glyph to inspect live coordinate calculations
          </p>
        </div>

        {/* Letter Anatomy Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-black/[0.04]">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Selected Glyph</div>
            <div className="text-xl font-bold font-serif text-slate-900 dark:text-white mt-1">
              {letters[activeLetter].name}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-black/[0.04]">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Arc Sweep</div>
            <div className="text-sm font-bold font-mono text-blue-600 dark:text-blue-400 mt-1">
              {letters[activeLetter].arc}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-black/[0.04]">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Angle / Tangent</div>
            <div className="text-sm font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
              {letters[activeLetter].angle}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-black/[0.04]">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Harmonic Ratio</div>
            <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
              {letters[activeLetter].golden}
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
          <strong>Geometric Proof: </strong> {letters[activeLetter].desc}
        </div>
      </div>
    </section>
  );
}
