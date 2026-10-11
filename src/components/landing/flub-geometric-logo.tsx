"use client";

import { useState } from "react";

interface FlubLogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "hero";
  showGuides?: boolean;
  interactive?: boolean;
  className?: string;
  dark?: boolean;
}

export function FlubGeometricLogo({
  size = "md",
  showGuides = false,
  interactive = true,
  className = "",
  dark = false,
}: FlubLogoProps) {
  const [hovered, setHovered] = useState(false);
  const [manualGuides, setManualGuides] = useState<boolean | null>(null);

  const isBlueprint = manualGuides !== null ? manualGuides : (showGuides || hovered);

  const dimensions = {
    sm: { width: 110, height: 32 },
    md: { width: 145, height: 42 },
    lg: { width: 220, height: 64 },
    xl: { width: 320, height: 94 },
    hero: { width: 440, height: 128 },
  }[size];

  const strokeColor = dark ? "#38bdf8" : "#2563eb";
  const guideColor = dark ? "rgba(56, 189, 248, 0.45)" : "rgba(37, 99, 235, 0.4)";
  const textColor = dark ? "#f8fafc" : "#0f172a";
  const accentGold = "#f59e0b";

  return (
    <div
      className={`relative inline-flex items-center select-none group cursor-pointer ${className}`}
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      onClick={() => interactive && setManualGuides(prev => (prev === null ? true : !prev))}
      title="Click or hover to inspect mathematical geometry"
    >
      <svg
        viewBox="0 0 380 110"
        width={dimensions.width}
        height={dimensions.height}
        className="overflow-visible transition-all duration-300"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="flubGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path
              d="M 10 0 L 0 0 0 10"
              fill="none"
              stroke={guideColor}
              strokeWidth="0.5"
              strokeDasharray="1,3"
            />
          </pattern>
        </defs>

        {/* ─── DRAFTING GUIDES & MATHEMATICAL ANATOMY ─── */}
        {isBlueprint && (
          <g className="transition-opacity duration-300">
            <rect x="0" y="0" width="380" height="110" fill="url(#flubGrid)" opacity="0.3" />

            <line x1="5" y1="12" x2="375" y2="12" stroke={guideColor} strokeWidth="0.8" strokeDasharray="3,3" />
            <line x1="5" y1="58" x2="375" y2="58" stroke={accentGold} strokeWidth="0.8" strokeDasharray="4,2" opacity="0.7" />
            <line x1="5" y1="98" x2="375" y2="98" stroke={guideColor} strokeWidth="0.8" strokeDasharray="3,3" />

            <text x="375" y="10" fontSize="7" fontFamily="monospace" fill={guideColor} textAnchor="end">y=12 [CAP]</text>
            <text x="375" y="56" fontSize="7" fontFamily="monospace" fill={accentGold} textAnchor="end">φ=1.618</text>
            <text x="375" y="106" fontSize="7" fontFamily="monospace" fill={guideColor} textAnchor="end">y=98 [BASE]</text>

            {/* F Guide Arcs & Angles */}
            <circle cx="36" cy="34" r="22" fill="none" stroke={guideColor} strokeWidth="0.7" strokeDasharray="2,2" />
            <path d="M 14 26 L 22 26 L 22 12" fill="none" stroke={strokeColor} strokeWidth="0.8" />
            <circle cx="18" cy="19" r="1" fill={strokeColor} />
            <line x1="36" y1="28" x2="36" y2="40" stroke={strokeColor} strokeWidth="0.6" />
            <line x1="30" y1="34" x2="42" y2="34" stroke={strokeColor} strokeWidth="0.6" />
            <text x="68" y="24" fontSize="7.5" fontFamily="monospace" fill={strokeColor}>r₁=22</text>
            <path d="M 64 22 L 54 26" fill="none" stroke={strokeColor} strokeWidth="0.7" />

            {/* L Guide Lines & Orthogonal Chord */}
            <line x1="104" y1="12" x2="104" y2="105" stroke={guideColor} strokeWidth="0.7" strokeDasharray="2,2" />
            <line x1="100" y1="98" x2="182" y2="98" stroke={guideColor} strokeWidth="0.7" strokeDasharray="2,2" />
            <path d="M 124 90 L 124 98 L 132 98" fill="none" stroke={strokeColor} strokeWidth="0.8" />
            <text x="136" y="94" fontSize="7.5" fontFamily="monospace" fill={strokeColor}>θ=90°</text>

            {/* U Semicircular Arc Guides */}
            <circle cx="228" cy="65" r="33" fill="none" stroke={guideColor} strokeWidth="0.8" strokeDasharray="2,3" />
            <circle cx="228" cy="65" r="13" fill="none" stroke={accentGold} strokeWidth="0.7" strokeDasharray="2,2" />
            <line x1="228" y1="59" x2="228" y2="71" stroke={accentGold} strokeWidth="0.8" />
            <line x1="222" y1="65" x2="234" y2="65" stroke={accentGold} strokeWidth="0.8" />
            <text x="228" y="60" fontSize="7" fontFamily="monospace" fill={accentGold} textAnchor="middle">O₁(228,65)</text>
            <text x="228" y="107" fontSize="7.5" fontFamily="monospace" fill={strokeColor} textAnchor="middle">π rad arc</text>

            {/* B Tangent Circles & Intersect Guides */}
            <circle cx="318" cy="35" r="21" fill="none" stroke={guideColor} strokeWidth="0.8" strokeDasharray="2,3" />
            <circle cx="320" cy="76" r="22" fill="none" stroke={guideColor} strokeWidth="0.8" strokeDasharray="2,3" />
            <line x1="288" y1="56" x2="346" y2="56" stroke={strokeColor} strokeWidth="0.8" strokeDasharray="1,2" />
            <circle cx="334" cy="56" r="2" fill={strokeColor} />
            <text x="348" y="58" fontSize="7" fontFamily="monospace" fill={strokeColor}>tangent</text>
          </g>
        )}

        {/* ─── PURE MATHEMATICAL GEOMETRIC GLYPHS ─── */}
        <g
          className="transition-all duration-300"
          style={{
            fill: isBlueprint ? (dark ? "#38bdf8" : "#1d4ed8") : (dark ? "#ffffff" : textColor),
            fillOpacity: isBlueprint ? 0.95 : 1,
          }}
        >
          {/* F */}
          <path
            d="
              M 14 12
              L 76 12
              A 12 12 0 0 1 88 24
              L 88 32
              L 34 32
              L 34 50
              L 70 50
              L 70 66
              L 34 66
              L 34 98
              L 14 98
              Z
            "
          />

          {/* L */}
          <path
            d="
              M 104 12
              L 124 12
              L 124 78
              L 174 78
              L 174 98
              L 104 98
              Z
            "
          />

          {/* U */}
          <path
            d="
              M 195 12
              L 215 12
              L 215 65
              A 13 13 0 0 0 241 65
              L 241 12
              L 261 12
              L 261 65
              A 33 33 0 0 1 195 65
              Z
            "
          />

          {/* B */}
          <path
            d="
              M 282 12
              L 324 12
              A 21 21 0 0 1 345 33
              A 21 21 0 0 1 324 54
              L 302 54
              L 302 56
              L 326 56
              A 21 21 0 0 1 347 77
              A 21 21 0 0 1 326 98
              L 282 98
              Z

              M 302 26
              L 322 26
              A 8 8 0 0 1 330 34
              A 8 8 0 0 1 322 42
              L 302 42
              Z

              M 302 68
              L 324 68
              A 8.5 8.5 0 0 1 332.5 76.5
              A 8.5 8.5 0 0 1 324 85
              L 302 85
              Z
            "
            fillRule="evenodd"
          />
        </g>
      </svg>

      {/* Floating Pill Badge */}
      {interactive && (
        <span
          className={`absolute -bottom-2.5 right-0 px-1.5 py-0.5 rounded text-[8px] font-mono tracking-widest uppercase transition-all duration-300 pointer-events-none ${
            isBlueprint
              ? "bg-blue-600 text-white shadow-sm opacity-100 scale-100"
              : "bg-black/10 dark:bg-white/10 text-slate-600 dark:text-slate-300 opacity-0 group-hover:opacity-100 scale-95"
          }`}
        >
          {isBlueprint ? "MATH SPEC" : "GEOMETRIC"}
        </span>
      )}
    </div>
  );
}
