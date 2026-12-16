"use client";
import { useId, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/* ============================================================
   ORYNEZ LEARN — Illustration system
   Cohesive flat SVG art for the bright white theme: violet, blue,
   teal, orange, pink and green — layered cards, orbit rings,
   soft shadows, sparkles. Illustrated and alive on every screen.
   ============================================================ */

function useGrad() {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  return {
    brand: `g-brand-${raw}`,
    blue: `g-blue-${raw}`,
    soft: `g-soft-${raw}`,
    warm: `g-warm-${raw}`,
    pink: `g-pink-${raw}`,
    teal: `g-teal-${raw}`,
    rainbow: `g-rainbow-${raw}`,
  };
}

function Defs({ g }: { g: ReturnType<typeof useGrad> }) {
  return (
    <defs>
      <linearGradient id={g.brand} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8b5cf6" />
        <stop offset="55%" stopColor="#7c3aed" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
      <linearGradient id={g.blue} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
      <linearGradient id={g.soft} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ede9fe" />
        <stop offset="100%" stopColor="#dbeafe" />
      </linearGradient>
      <linearGradient id={g.warm} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#f97316" />
      </linearGradient>
      <linearGradient id={g.pink} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f472b6" />
        <stop offset="100%" stopColor="#db2777" />
      </linearGradient>
      <linearGradient id={g.teal} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2dd4bf" />
        <stop offset="100%" stopColor="#0d9488" />
      </linearGradient>
      <linearGradient id={g.rainbow} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#7c3aed" />
        <stop offset="52%" stopColor="#ec4899" />
        <stop offset="100%" stopColor="#f97316" />
      </linearGradient>
    </defs>
  );
}

const spark = (x: number, y: number, s: number, fill: string, opacity = 1) => (
  <path
    d={`M ${x} ${y - s} Q ${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q ${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q ${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q ${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s} Z`}
    fill={fill}
    opacity={opacity}
  />
);

/** Large hero composition — login panel, landing, dashboard. */
export function HeroScene({ className = "" }: { className?: string }) {
  const g = useGrad();
  return (
    <svg viewBox="0 0 560 440" className={className} role="img" aria-label="Online learning illustration">
      <Defs g={g} />
      {/* backdrop blob + orbit rings */}
      <circle cx="280" cy="215" r="168" fill={`url(#${g.soft})`} opacity="0.75" />
      <circle cx="280" cy="215" r="196" fill="none" stroke="#8b5cf6" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="3 9" />
      <circle cx="280" cy="215" r="228" fill="none" stroke="#38bdf8" strokeOpacity="0.22" strokeWidth="1.5" />
      <circle cx="476" cy="215" r="7" fill="#38bdf8" />
      <circle cx="120" cy="62" r="5" fill="#a78bfa" />
      <circle cx="84" cy="300" r="4" fill="#38bdf8" opacity="0.8" />

      {/* main player card */}
      <g>
        <rect x="118" y="96" width="324" height="228" rx="26" fill="#0e1433" stroke="rgba(255,255,255,0.14)" />
        <rect x="118" y="96" width="324" height="228" rx="26" fill={`url(#${g.brand})`} opacity="0.16" />
        <rect x="138" y="116" width="284" height="132" rx="18" fill={`url(#${g.brand})`} />
        <circle cx="280" cy="182" r="34" fill="rgba(255,255,255,0.22)" />
        <circle cx="280" cy="182" r="26" fill="#ffffff" />
        <path d="M272 168 L296 182 L272 196 Z" fill="#6d28d9" />
        <rect x="138" y="262" width="150" height="12" rx="6" fill="#e2e8f0" opacity="0.9" />
        <rect x="138" y="284" width="96" height="9" rx="4.5" fill="#94a3b8" opacity="0.7" />
        <rect x="330" y="262" width="92" height="30" rx="15" fill="#ffffff" opacity="0.14" />
        <rect x="342" y="273" width="68" height="8" rx="4" fill="#c4b5fd" />
        {/* progress track */}
        <rect x="138" y="306" width="284" height="7" rx="3.5" fill="rgba(255,255,255,0.14)" />
        <rect x="138" y="306" width="196" height="7" rx="3.5" fill={`url(#${g.blue})`} />
      </g>

      {/* floating certificate chip */}
      <g className="origin-center">
        <rect x="356" y="52" width="150" height="64" rx="18" fill="#ffffff" />
        <circle cx="386" cy="84" r="17" fill={`url(#${g.warm})`} />
        <path d="M379 84 l5 5 l9 -10" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="412" y="70" width="76" height="10" rx="5" fill="#1e293b" />
        <rect x="412" y="88" width="52" height="8" rx="4" fill="#94a3b8" />
      </g>

      {/* floating progress chip */}
      <g>
        <rect x="40" y="238" width="148" height="78" rx="18" fill="#ffffff" />
        <circle cx="76" cy="277" r="21" fill="none" stroke="#e2e8f0" strokeWidth="7" />
        <circle cx="76" cy="277" r="21" fill="none" stroke={`url(#${g.brand})`} strokeWidth="7"
          strokeLinecap="round" strokeDasharray="132" strokeDashoffset="33" transform="rotate(-90 76 277)" />
        <rect x="108" y="258" width="62" height="10" rx="5" fill="#1e293b" />
        <rect x="108" y="276" width="44" height="8" rx="4" fill="#94a3b8" />
        <rect x="108" y="292" width="54" height="8" rx="4" fill="#c4b5fd" />
      </g>

      {/* floating quiz chip */}
      <g>
        <rect x="392" y="300" width="132" height="58" rx="16" fill="#ffffff" />
        <rect x="408" y="316" width="26" height="26" rx="8" fill={`url(#${g.blue})`} />
        <path d="M415 329 l5 5 l9 -10" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="444" y="318" width="62" height="9" rx="4.5" fill="#1e293b" />
        <rect x="444" y="334" width="42" height="8" rx="4" fill="#94a3b8" />
      </g>

      {spark(96, 120, 13, "#a78bfa")}
      {spark(492, 150, 10, "#38bdf8", 0.9)}
      {spark(452, 392, 9, "#c4b5fd", 0.8)}
      {spark(70, 372, 8, "#7dd3fc", 0.8)}
    </svg>
  );
}

type ArtProps = { className?: string };

function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 320 220" className={className} role="img" aria-hidden>
      {children}
    </svg>
  );
}

function Base({ g }: { g: ReturnType<typeof useGrad> }) {
  return (
    <>
      <Defs g={g} />
      <circle cx="160" cy="108" r="82" fill={`url(#${g.soft})`} opacity="0.55" />
      <circle cx="160" cy="108" r="98" fill="none" stroke="#8b5cf6" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="3 8" />
      <ellipse cx="160" cy="192" rx="86" ry="10" fill="#312e81" opacity="0.10" />
      {spark(58, 52, 9, "#a78bfa", 0.9)}
      {spark(266, 66, 7, "#38bdf8", 0.9)}
      <circle cx="248" cy="150" r="4" fill="#38bdf8" opacity="0.7" />
      <circle cx="66" cy="146" r="3.5" fill="#a78bfa" opacity="0.8" />
    </>
  );
}

export function EmptyCoursesArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <rect x="92" y="62" width="136" height="104" rx="16" fill="#ffffff" stroke="#e2e8f0" />
      <rect x="92" y="62" width="136" height="52" rx="16" fill={`url(#${g.brand})`} />
      <circle cx="160" cy="88" r="17" fill="rgba(255,255,255,0.25)" />
      <path d="M155 79 L170 88 L155 97 Z" fill="#fff" />
      <rect x="108" y="128" width="86" height="10" rx="5" fill="#1e293b" />
      <rect x="108" y="146" width="58" height="8" rx="4" fill="#cbd5e1" />
      <rect x="196" y="42" width="52" height="52" rx="14" fill="#ffffff" stroke="#e2e8f0" transform="rotate(8 222 68)" />
      <path d="M222 56 v24 M210 68 h24" stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" transform="rotate(8 222 68)" />
    </Frame>
  );
}

export function EmptyNotesArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <rect x="104" y="44" width="112" height="140" rx="14" fill="#ffffff" stroke="#e2e8f0" transform="rotate(-4 160 114)" />
      <rect x="122" y="68" width="66" height="10" rx="5" fill="#1e293b" transform="rotate(-4 160 114)" />
      {[92, 112, 132].map((y, i) => (
        <rect key={y} x="122" y={y} width={i === 2 ? 44 : 76} height="8" rx="4" fill="#cbd5e1" transform="rotate(-4 160 114)" />
      ))}
      <rect x="196" y="96" width="16" height="74" rx="8" fill={`url(#${g.warm})`} transform="rotate(24 204 133)" />
      <path d="M216 158 l10 20 l-18 -4 Z" fill="#1e293b" transform="rotate(24 204 133)" />
      <circle cx="102" cy="66" r="16" fill={`url(#${g.brand})`} />
      <path d="M96 66 l4.5 4.5 L110 61" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}

export function EmptyBellArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <path d="M160 48 a40 40 0 0 1 40 40 c0 26 8 34 14 40 H106 c6 -6 14 -14 14 -40 a40 40 0 0 1 40 -40 Z" fill={`url(#${g.brand})`} />
      <circle cx="160" cy="146" r="12" fill={`url(#${g.warm})`} />
      <circle cx="160" cy="42" r="7" fill="#38bdf8" />
      <path d="M96 84 a72 72 0 0 1 20 -34 M224 84 a72 72 0 0 0 -20 -34" stroke="#a78bfa" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
      <circle cx="206" cy="66" r="13" fill="#f43f5e" />
      <rect x="202" y="60" width="8" height="12" rx="4" fill="#fff" />
    </Frame>
  );
}

export function EmptyCertArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <rect x="76" y="58" width="168" height="112" rx="14" fill="#ffffff" stroke="#e2e8f0" />
      <rect x="76" y="58" width="168" height="14" rx="7" fill={`url(#${g.brand})`} />
      <rect x="120" y="90" width="80" height="11" rx="5.5" fill="#1e293b" />
      <rect x="104" y="112" width="112" height="8" rx="4" fill="#cbd5e1" />
      <rect x="126" y="128" width="68" height="8" rx="4" fill="#e2e8f0" />
      <circle cx="206" cy="146" r="19" fill={`url(#${g.warm})`} />
      <path d="M198 146 l6 6 l11 -12" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M196 160 l-6 26 l14 -8 l12 10 l-4 -26" fill="#7c3aed" opacity="0.9" />
    </Frame>
  );
}

export function EmptySearchArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <rect x="84" y="58" width="120" height="96" rx="14" fill="#ffffff" stroke="#e2e8f0" />
      <rect x="100" y="78" width="70" height="10" rx="5" fill="#1e293b" />
      <rect x="100" y="98" width="88" height="8" rx="4" fill="#cbd5e1" />
      <rect x="100" y="114" width="56" height="8" rx="4" fill="#e2e8f0" />
      <circle cx="196" cy="128" r="34" fill="rgba(255,255,255,0.35)" stroke={`url(#${g.brand})`} strokeWidth="10" />
      <line x1="220" y1="152" x2="248" y2="180" stroke="#6d28d9" strokeWidth="13" strokeLinecap="round" />
    </Frame>
  );
}

export function EmptyStudentsArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <circle cx="128" cy="92" r="26" fill={`url(#${g.brand})`} />
      <path d="M92 168 a36 30 0 0 1 72 0 Z" fill="#4c1d95" />
      <circle cx="196" cy="102" r="21" fill={`url(#${g.blue})`} />
      <path d="M166 168 a30 25 0 0 1 60 0 Z" fill="#0369a1" />
      <path d="M104 74 l24 -12 l24 12 l-24 10 Z" fill="#1e1b4b" />
      <rect x="146" y="78" width="4" height="16" rx="2" fill="#fbbf24" />
      <circle cx="148" cy="98" r="4" fill="#f59e0b" />
    </Frame>
  );
}

export function EmptyChartArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <rect x="80" y="52" width="160" height="124" rx="16" fill="#ffffff" stroke="#e2e8f0" />
      <line x1="100" y1="156" x2="220" y2="156" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
      <rect x="108" y="122" width="20" height="34" rx="6" fill="#c4b5fd" />
      <rect x="140" y="104" width="20" height="52" rx="6" fill="#8b5cf6" />
      <rect x="172" y="84" width="20" height="72" rx="6" fill={`url(#${g.brand})`} />
      <polyline points="104,116 146,96 180,74 216,60" fill="none" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M202 58 h16 v16" fill="none" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}

export function QuizArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <rect x="92" y="46" width="136" height="136" rx="16" fill="#ffffff" stroke="#e2e8f0" />
      <rect x="110" y="64" width="76" height="11" rx="5.5" fill="#1e293b" />
      {[92, 122, 152].map((y, i) => (
        <g key={y}>
          <rect x="110" y={y} width="100" height="22" rx="11" fill={i === 0 ? "#ede9fe" : "#f1f5f9"} stroke={i === 0 ? "#a78bfa" : "none"} />
          <circle cx="124" cy={y + 11} r="6" fill={i === 0 ? "#7c3aed" : "#cbd5e1"} />
          {i === 0 && <path d="M121 11 l2.5 2.5 L128 9" transform={`translate(0 ${y})`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />}
          <rect x="140" y={y + 7} width={i === 1 ? 44 : 58} height="8" rx="4" fill="#94a3b8" />
        </g>
      ))}
      <circle cx="222" cy="56" r="20" fill={`url(#${g.warm})`} />
      <path d="M222 44 v12 l8 6" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}

export function SuccessArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <circle cx="160" cy="108" r="52" fill={`url(#${g.brand})`} />
      <circle cx="160" cy="108" r="66" fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="4 8" opacity="0.7" />
      <path d="M132 110 l20 20 l38 -42" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {spark(84, 66, 11, "#fbbf24")}
      {spark(240, 78, 9, "#38bdf8")}
      {spark(228, 158, 8, "#a78bfa")}
    </Frame>
  );
}

export function TrophyArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <path d="M118 52 h84 v34 a42 42 0 0 1 -84 0 Z" fill={`url(#${g.warm})`} />
      <path d="M118 62 h-22 a24 24 0 0 0 26 30 M202 62 h22 a24 24 0 0 1 -26 30" fill="none" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round" />
      <rect x="150" y="124" width="20" height="22" fill="#d97706" />
      <rect x="126" y="146" width="68" height="14" rx="6" fill="#92400e" />
      <path d="M160 66 l5.5 11.5 L178 79 l-9 8.5 l2.4 12.5 L160 94 l-11.4 6 L151 87.5 L142 79 l12.5 -1.5 Z" fill="#fff7ed" />
      {spark(84, 60, 10, "#fbbf24")}
      {spark(242, 54, 8, "#38bdf8")}
    </Frame>
  );
}

export function UploadArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <path d="M104 158 a34 30 0 0 1 6 -59 a44 38 0 0 1 84 -6 a30 26 0 0 1 22 65 Z" fill={`url(#${g.soft})`} stroke="#c4b5fd" strokeWidth="2" />
      <path d="M160 158 V104 M138 126 l22 -22 l22 22" stroke="#6d28d9" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="96" y="170" width="128" height="10" rx="5" fill="#e2e8f0" />
      <rect x="96" y="170" width="84" height="10" rx="5" fill={`url(#${g.brand})`} />
    </Frame>
  );
}

export function AnnouncementArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <path d="M96 92 L196 58 v84 L96 122 Z" fill={`url(#${g.brand})`} />
      <path d="M112 118 v34 a12 12 0 0 0 24 0 v-26" fill="#4c1d95" />
      <path d="M212 78 a34 34 0 0 1 0 44 M228 64 a52 52 0 0 1 0 72" stroke="#38bdf8" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="84" y="88" width="18" height="38" rx="8" fill="#312e81" />
    </Frame>
  );
}

export function NotFoundArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Base g={g} />
      <text x="160" y="128" textAnchor="middle" fontFamily="Sora, sans-serif" fontWeight="800" fontSize="76" fill={`url(#${g.brand})`}>
        404
      </text>
      <rect x="106" y="146" width="108" height="10" rx="5" fill="#cbd5e1" />
      <circle cx="238" cy="70" r="24" fill="rgba(255,255,255,0.4)" stroke="#7c3aed" strokeWidth="8" />
      <line x1="255" y1="87" x2="276" y2="108" stroke="#6d28d9" strokeWidth="10" strokeLinecap="round" />
    </Frame>
  );
}

/** Compact decorative strip — dashboard headers, form side panels. */
export function OrbitDecor({ className = "" }: { className?: string }) {
  const g = useGrad();
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden>
      <Defs g={g} />
      <circle cx="230" cy="60" r="86" fill="none" stroke="#8b5cf6" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 8" />
      <circle cx="230" cy="60" r="58" fill={`url(#${g.brand})`} opacity="0.22" />
      <circle cx="316" cy="60" r="6" fill="#38bdf8" />
      <circle cx="196" cy="132" r="4.5" fill="#a78bfa" />
      {spark(70, 50, 10, "#a78bfa", 0.9)}
      {spark(120, 140, 7, "#38bdf8", 0.8)}
      <rect x="34" y="96" width="86" height="54" rx="14" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.18)" />
      <rect x="48" y="110" width="44" height="8" rx="4" fill="#c4b5fd" />
      <rect x="48" y="126" width="58" height="7" rx="3.5" fill="rgba(255,255,255,0.45)" />
    </svg>
  );
}

/* ============================================================
   Colorful scene library — bright multi-hue illustrations for
   heroes, dashboards, empty states and success moments.
   ============================================================ */

/** Gentle floating wrapper for illustration accents (transform-only). */
export function Float({ children, className = "", slow = false }: { children: ReactNode; className?: string; slow?: boolean }) {
  return <div className={`${slow ? "animate-float-slow" : "animate-float"} ${className}`}>{children}</div>;
}

const CONFETTI = [
  { x: -120, y: -90, r: 220, c: "#7c3aed", s: 10 }, { x: -70, y: -130, r: -160, c: "#ec4899", s: 8 },
  { x: -20, y: -150, r: 300, c: "#f97316", s: 9 }, { x: 30, y: -140, r: -240, c: "#14b8a6", s: 8 },
  { x: 80, y: -120, r: 180, c: "#38bdf8", s: 10 }, { x: 125, y: -80, r: -300, c: "#f59e0b", s: 8 },
  { x: -140, y: -30, r: 140, c: "#22c55e", s: 7 }, { x: 145, y: -25, r: -140, c: "#8b5cf6", s: 7 },
  { x: -95, y: -60, r: 260, c: "#f43f5e", s: 6 }, { x: 100, y: -55, r: -200, c: "#06b6d4", s: 6 },
  { x: -45, y: -105, r: 190, c: "#a3e635", s: 6 }, { x: 55, y: -100, r: -280, c: "#fb7185", s: 6 },
];

/** Celebration confetti burst — certificate claim, quiz pass, course complete. */
export function ConfettiBurst({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div aria-hidden className={`pointer-events-none absolute left-1/2 top-1/2 z-20 ${className}`}>
      {CONFETTI.map((p, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 90], rotate: p.r, opacity: [1, 1, 0], scale: [1, 1, 0.7] }}
          transition={{ duration: 1.6, delay: i * 0.03, ease: [0.22, 1, 0.36, 1], times: [0, 0.55, 1] }}
          className="absolute rounded-[2px]"
          style={{ width: p.s, height: p.s * 0.62, background: p.c }}
        />
      ))}
    </div>
  );
}

function Scene({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 320 240" className={className} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/** Login / landing hero — laptop, books, rocket, stars. */
export function LoginArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Learning illustration" className={className}>
      <Defs g={g} />
      <circle cx="160" cy="118" r="102" fill="#ede9fe" />
      <circle cx="160" cy="118" r="102" fill="none" stroke="#c4b5fd" strokeDasharray="3 7" strokeWidth="2" />
      <circle cx="52" cy="52" r="16" fill="#fef3c7" />
      <circle cx="272" cy="66" r="22" fill="#fce7f3" />
      <circle cx="262" cy="188" r="14" fill="#ccfbf1" />
      {/* laptop */}
      <rect x="82" y="82" width="156" height="104" rx="14" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      <rect x="94" y="94" width="132" height="80" rx="9" fill={`url(#${g.rainbow})`} />
      <circle cx="160" cy="134" r="21" fill="#ffffff" opacity="0.95" />
      <path d="M153 123 L172 134 L153 145 Z" fill="#7c3aed" />
      <rect x="70" y="186" width="180" height="12" rx="6" fill="#cbd5e1" />
      <rect x="140" y="186" width="40" height="12" rx="6" fill="#94a3b8" />
      {/* book stack */}
      <rect x="30" y="176" width="58" height="14" rx="4" fill={`url(#${g.teal})`} />
      <rect x="36" y="160" width="50" height="14" rx="4" fill={`url(#${g.warm})`} />
      <rect x="42" y="144" width="42" height="14" rx="4" fill={`url(#${g.pink})`} />
      {/* rocket */}
      <g transform="translate(238 26) rotate(24)">
        <path d="M20 0 C34 14 36 34 30 52 L10 52 C4 34 6 14 20 0 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
        <circle cx="20" cy="26" r="8" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
        <path d="M10 44 L-4 62 L12 58 Z" fill="#f97316" />
        <path d="M30 44 L44 62 L28 58 Z" fill="#ec4899" />
        <path d="M14 52 Q20 72 26 52 Z" fill="#fbbf24" />
      </g>
      {spark(66, 92, 9, "#f59e0b")}
      {spark(252, 128, 8, "#8b5cf6")}
      {spark(112, 44, 7, "#ec4899")}
      {spark(206, 208, 7, "#14b8a6")}
      <circle cx="96" cy="216" r="4" fill="#38bdf8" />
      <circle cx="232" cy="96" r="4" fill="#f97316" />
    </Scene>
  );
}

/** Student dashboard hero — goal flag on a colorful path. */
export function DashboardArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Progress illustration" className={className}>
      <Defs g={g} />
      <circle cx="160" cy="118" r="100" fill="#e0f2fe" />
      <path d="M28 196 C90 150 120 196 168 150 C210 110 238 140 292 96" fill="none" stroke={`url(#${g.rainbow})`} strokeWidth="7" strokeLinecap="round" strokeDasharray="1 16" />
      {/* steps */}
      <rect x="40" y="182" width="52" height="16" rx="8" fill={`url(#${g.teal})`} />
      <rect x="104" y="156" width="52" height="16" rx="8" fill={`url(#${g.blue})`} />
      <rect x="168" y="128" width="52" height="16" rx="8" fill={`url(#${g.pink})`} />
      <rect x="228" y="98" width="56" height="16" rx="8" fill={`url(#${g.warm})`} />
      {/* flag */}
      <rect x="252" y="34" width="5" height="66" rx="2.5" fill="#475569" />
      <path d="M257 36 L292 46 L257 58 Z" fill={`url(#${g.rainbow})`} />
      <circle cx="254" cy="32" r="6" fill="#f59e0b" />
      {/* check badges */}
      <circle cx="66" cy="168" r="13" fill="#22c55e" stroke="#ffffff" strokeWidth="3" />
      <path d="M59 168 L64 173 L73 162" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="130" cy="142" r="13" fill="#22c55e" stroke="#ffffff" strokeWidth="3" />
      <path d="M123 142 L128 147 L137 136" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="194" cy="114" r="13" fill="#ffffff" stroke="#ec4899" strokeWidth="3" />
      <circle cx="194" cy="114" r="4.5" fill="#ec4899" />
      {spark(56, 66, 9, "#f59e0b")}
      {spark(118, 44, 7, "#8b5cf6")}
      {spark(282, 168, 8, "#14b8a6")}
      <circle cx="92" cy="104" r="5" fill="#f472b6" />
      <circle cx="222" cy="60" r="4" fill="#38bdf8" />
    </Scene>
  );
}

/** Courses — colorful book stack with play badge. */
export function CoursesArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Courses illustration" className={className}>
      <Defs g={g} />
      <circle cx="160" cy="120" r="98" fill="#fef3c7" />
      <rect x="78" y="168" width="164" height="30" rx="8" fill={`url(#${g.teal})`} />
      <rect x="90" y="138" width="140" height="30" rx="8" fill={`url(#${g.pink})`} />
      <rect x="102" y="108" width="116" height="30" rx="8" fill={`url(#${g.blue})`} />
      <rect x="114" y="78" width="92" height="30" rx="8" fill={`url(#${g.rainbow})`} />
      {[92, 104, 116, 128].map((y, i) => (
        <rect key={y} x={126 + i * 0} y={y} width="52" height="6" rx="3" fill="#ffffff" opacity="0.85" transform={`translate(${i * -12} 0)`} />
      ))}
      <circle cx="228" cy="84" r="27" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      <circle cx="228" cy="84" r="19" fill={`url(#${g.warm})`} />
      <path d="M222 74 L238 84 L222 94 Z" fill="#ffffff" />
      <circle cx="84" cy="72" r="17" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      <path d="M84 60 L88 69 L97 70 L90 76 L92 85 L84 80 L76 85 L78 76 L71 70 L80 69 Z" fill="#f59e0b" />
      {spark(262, 150, 8, "#8b5cf6")}
      {spark(58, 132, 7, "#ec4899")}
      <circle cx="248" cy="196" r="5" fill="#14b8a6" />
      <circle cx="66" cy="204" r="4" fill="#38bdf8" />
    </Scene>
  );
}

/** Certificate — big seal, ribbons, sparkles. */
export function CertificateArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Certificate illustration" className={className}>
      <Defs g={g} />
      <circle cx="160" cy="118" r="100" fill="#fce7f3" />
      <rect x="62" y="52" width="196" height="138" rx="14" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      <rect x="62" y="52" width="196" height="14" rx="7" fill={`url(#${g.rainbow})`} />
      <rect x="116" y="84" width="88" height="11" rx="5.5" fill="#334155" />
      <rect x="96" y="106" width="128" height="7" rx="3.5" fill="#cbd5e1" />
      <rect x="108" y="120" width="104" height="7" rx="3.5" fill="#e2e8f0" />
      <rect x="84" y="158" width="56" height="6" rx="3" fill="#cbd5e1" />
      <rect x="180" y="158" width="56" height="6" rx="3" fill="#cbd5e1" />
      {/* seal */}
      <path d="M146 176 L138 214 L156 202 L164 216 L168 178 Z" fill="#db2777" />
      <path d="M174 176 L182 214 L164 202 L156 216 L152 178 Z" fill="#f97316" opacity="0.9" />
      <circle cx="160" cy="162" r="24" fill={`url(#${g.warm})`} stroke="#ffffff" strokeWidth="3" />
      <path d="M160 148 L164.5 157.5 L175 158.5 L167 165.5 L169.5 176 L160 170 L150.5 176 L153 165.5 L145 158.5 L155.5 157.5 Z" fill="#ffffff" />
      {spark(48, 70, 9, "#f59e0b")}
      {spark(276, 84, 8, "#8b5cf6")}
      {spark(262, 176, 7, "#14b8a6")}
      <circle cx="52" cy="168" r="5" fill="#38bdf8" />
      <circle cx="282" cy="128" r="4" fill="#ec4899" />
    </Scene>
  );
}

/** Students — colorful avatar group. */
export function StudentsArt({ className }: ArtProps) {
  const g = useGrad();
  const people: Array<[number, number, string, string]> = [
    [96, 108, "#fde68a", "#7c3aed"], [160, 88, "#fca5a5", "#0ea5e9"], [224, 108, "#a7f3d0", "#db2777"],
    [128, 156, "#bfdbfe", "#f97316"], [192, 156, "#ddd6fe", "#0d9488"],
  ];
  return (
    <Scene label="Students illustration" className={className}>
      <Defs g={g} />
      <circle cx="160" cy="120" r="100" fill="#ccfbf1" />
      {people.map(([x, y, skin, shirt]) => (
        <g key={`${x}-${y}`}>
          <path d={`M ${x - 26} ${y + 52} C ${x - 26} ${y + 24} ${x + 26} ${y + 24} ${x + 26} ${y + 52} Z`} fill={shirt} />
          <circle cx={x} cy={y} r="21" fill={skin} stroke="#ffffff" strokeWidth="3" />
          <path d={`M ${x - 21} ${y - 4} A 21 21 0 0 1 ${x + 21} ${y - 4} L ${x + 21} ${y - 12} A 21 21 0 0 0 ${x - 21} ${y - 12} Z`} fill="#334155" opacity="0.85" />
          <circle cx={x - 7} cy={y + 3} r="2.4" fill="#1e293b" />
          <circle cx={x + 7} cy={y + 3} r="2.4" fill="#1e293b" />
          <path d={`M ${x - 6} ${y + 10} Q ${x} ${y + 15} ${x + 6} ${y + 10}`} fill="none" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
      {spark(48, 56, 8, "#f59e0b")}
      {spark(276, 60, 8, "#8b5cf6")}
      {spark(160, 34, 7, "#ec4899")}
    </Scene>
  );
}

/** Reports — colorful bars, line, donut. */
export function ReportsArt({ className }: ArtProps) {
  const g = useGrad();
  const bars: Array<[number, number, string]> = [
    [70, 64, "#8b5cf6"], [104, 96, "#38bdf8"], [138, 78, "#14b8a6"], [172, 118, "#ec4899"], [206, 92, "#f97316"],
  ];
  return (
    <Scene label="Reports illustration" className={className}>
      <Defs g={g} />
      <circle cx="160" cy="118" r="100" fill="#e0f2fe" />
      <rect x="48" y="44" width="224" height="156" rx="16" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      <rect x="66" y="60" width="72" height="9" rx="4.5" fill="#334155" />
      <rect x="66" y="76" width="44" height="6" rx="3" fill="#cbd5e1" />
      {bars.map(([x, h, c]) => (
        <rect key={x} x={x} y={182 - h} width="24" height={h} rx="7" fill={c} />
      ))}
      <polyline points="82,140 116,112 150,126 184,84 218,102" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {[82, 116, 150, 184, 218].map((x, i) => (
        <circle key={x} cx={x} cy={[140, 112, 126, 84, 102][i]} r="5.5" fill="#ffffff" stroke="#f59e0b" strokeWidth="3" />
      ))}
      <circle cx="248" cy="78" r="17" fill="none" stroke="#e2e8f0" strokeWidth="8" />
      <circle cx="248" cy="78" r="17" fill="none" stroke={`url(#${g.rainbow})`} strokeWidth="8" strokeDasharray="74 107" strokeLinecap="round" transform="rotate(-90 248 78)" />
      {spark(38, 60, 7, "#ec4899")}
      {spark(288, 176, 8, "#f59e0b")}
    </Scene>
  );
}

/** Settings — colorful gears and sliders. */
export function SettingsArt({ className }: ArtProps) {
  const g = useGrad();
  const gear = (cx: number, cy: number, r: number, fill: string) => (
    <g key={`${cx}-${cy}`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={cx - 5} y={cy - r - 9} width="10" height="16" rx="4" fill={fill}
          transform={`rotate(${i * 45} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <circle cx={cx} cy={cy} r={r * 0.45} fill="#ffffff" />
    </g>
  );
  return (
    <Scene label="Settings illustration" className={className}>
      <Defs g={g} />
      <circle cx="160" cy="118" r="100" fill="#ede9fe" />
      {gear(126, 104, 40, "#8b5cf6")}
      {gear(206, 146, 30, "#f97316")}
      {gear(216, 66, 20, "#14b8a6")}
      <rect x="64" y="176" width="192" height="10" rx="5" fill="#e2e8f0" />
      <rect x="64" y="176" width="128" height="10" rx="5" fill={`url(#${g.rainbow})`} />
      <circle cx="192" cy="181" r="13" fill="#ffffff" stroke="#db2777" strokeWidth="4" />
      {spark(56, 66, 8, "#f59e0b")}
      {spark(272, 196, 7, "#38bdf8")}
    </Scene>
  );
}

/** Notes — notebook, pencil, sticky notes. */
export function NotesArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Notes illustration" className={className}>
      <Defs g={g} />
      <circle cx="160" cy="118" r="100" fill="#fef3c7" />
      <rect x="92" y="44" width="128" height="156" rx="14" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      <rect x="92" y="44" width="20" height="156" rx="10" fill={`url(#${g.rainbow})`} />
      {[76, 98, 120, 142].map((y, i) => (
        <rect key={y} x="128" y={y} width={i % 2 ? 58 : 74} height="8" rx="4" fill={["#c4b5fd", "#fbcfe8", "#99f6e4", "#fed7aa"][i]} />
      ))}
      <circle cx="102" cy="66" r="4" fill="#ffffff" />
      <circle cx="102" cy="96" r="4" fill="#ffffff" />
      <circle cx="102" cy="126" r="4" fill="#ffffff" />
      <circle cx="102" cy="156" r="4" fill="#ffffff" />
      {/* pencil */}
      <g transform="translate(216 118) rotate(32)">
        <rect x="-9" y="-58" width="18" height="84" rx="4" fill="#f59e0b" />
        <path d="M-9 26 L0 48 L9 26 Z" fill="#fde68a" />
        <path d="M-3.5 39 L0 48 L3.5 39 Z" fill="#334155" />
        <rect x="-9" y="-70" width="18" height="14" rx="4" fill="#ec4899" />
      </g>
      <rect x="44" y="140" width="46" height="46" rx="8" fill="#fbcfe8" transform="rotate(-8 67 163)" />
      <rect x="54" y="154" width="26" height="5" rx="2.5" fill="#db2777" transform="rotate(-8 67 163)" />
      <rect x="54" y="165" width="18" height="5" rx="2.5" fill="#f472b6" transform="rotate(-8 67 163)" />
      {spark(262, 56, 8, "#8b5cf6")}
      {spark(56, 72, 7, "#14b8a6")}
    </Scene>
  );
}
