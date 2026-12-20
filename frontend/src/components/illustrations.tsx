'use client';
import { useId, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/* ============================================================
   ORYNEZ LEARN - Illustration system
   Professional product illustration: refined geometric panels,
   dashboard / data / document motifs, fine slate line work on
   white surfaces. Orynez violet leads; blue and teal support,
   amber appears sparingly as a single accent. No characters,
   no faces, no sticker decoration.
   ============================================================ */

const C = {
  violet: '#7c3aed',
  violetDeep: '#5b21b6',
  violetMid: '#8b5cf6',
  violetSoft: '#ede9fe',
  violetLine: '#ddd6fe',
  violetPale: '#f5f3ff',
  blue: '#2563eb',
  blueSoft: '#dbeafe',
  bluePale: '#eff6ff',
  teal: '#0f766e',
  tealMid: '#14b8a6',
  tealSoft: '#ccfbf1',
  amber: '#d97706',
  amberSoft: '#fef3c7',
  ink: '#1e293b',
  slate: '#64748b',
  faint: '#94a3b8',
  line: '#e2e8f0',
  wash: '#f1f5f9',
  paper: '#ffffff',
} as const;

type ArtProps = { className?: string };

function useGrad() {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '');
  return {
    brand: `g-brand-${raw}`,
    violet: `g-violet-${raw}`,
    blue: `g-blue-${raw}`,
    teal: `g-teal-${raw}`,
    amber: `g-amber-${raw}`,
    soft: `g-soft-${raw}`,
    area: `g-area-${raw}`,
    dots: `g-dots-${raw}`,
    shadow: `g-shadow-${raw}`,
  };
}
type G = ReturnType<typeof useGrad>;

function Defs({ g }: { g: G }) {
  return (
    <defs>
      <linearGradient id={g.brand} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8b5cf6" />
        <stop offset="58%" stopColor="#7c3aed" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
      <linearGradient id={g.violet} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#a78bfa" />
        <stop offset="100%" stopColor="#6d28d9" />
      </linearGradient>
      <linearGradient id={g.blue} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
      <linearGradient id={g.teal} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2dd4bf" />
        <stop offset="100%" stopColor="#0f766e" />
      </linearGradient>
      <linearGradient id={g.amber} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id={g.soft} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f5f3ff" />
        <stop offset="100%" stopColor="#eff6ff" />
      </linearGradient>
      <linearGradient id={g.area} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.02" />
      </linearGradient>
      <pattern id={g.dots} width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="1.6" cy="1.6" r="1.6" fill="#c4b5fd" opacity="0.6" />
      </pattern>
      <filter id={g.shadow} x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow
          dx="0"
          dy="7"
          stdDeviation="9"
          floodColor="#312e81"
          floodOpacity="0.10"
        />
      </filter>
    </defs>
  );
}

/* ---------- shared primitives ---------- */

/** Rounded text-line bar. */
function Bar({
  x,
  y,
  w,
  h = 6,
  fill = C.line,
  opacity = 1,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  fill?: string;
  opacity?: number;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={h / 2}
      fill={fill}
      opacity={opacity}
    />
  );
}

/** White product panel with hairline border and soft shadow. */
function Panel({
  g,
  x,
  y,
  w,
  h,
  r = 16,
  fill = C.paper,
  stroke = C.line,
}: {
  g: G;
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  fill?: string;
  stroke?: string;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      fill={fill}
      stroke={stroke}
      filter={`url(#${g.shadow})`}
    />
  );
}

/** Fine check mark centred on (cx, cy). */
function Check({
  cx,
  cy,
  s = 7,
  stroke = C.paper,
  width = 2.6,
}: {
  cx: number;
  cy: number;
  s?: number;
  stroke?: string;
  width?: number;
}) {
  return (
    <path
      d={`M ${cx - s} ${cy + s * 0.1} L ${cx - s * 0.28} ${cy + s * 0.78} L ${cx + s} ${cy - s * 0.72}`}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Progress ring with a violet arc. pct is 0..1. */
function Ring({
  cx,
  cy,
  r,
  pct,
  stroke = C.violet,
  track = C.line,
  width = 6,
}: {
  cx: number;
  cy: number;
  r: number;
  pct: number;
  stroke?: string;
  track?: string;
  width?: number;
}) {
  const circ = 2 * Math.PI * r;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={track}
        strokeWidth={width}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={stroke}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={`${circ * pct} ${circ}`}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
    </g>
  );
}

/** Initials avatar - abstract cohort marker, never a face. */
function Initials({
  cx,
  cy,
  r,
  text,
  bg,
  fg,
}: {
  cx: number;
  cy: number;
  r: number;
  text: string;
  bg: string;
  fg: string;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={bg} />
      <text
        x={cx}
        y={cy + 0.5}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={r * 0.72}
        fontWeight="600"
        fill={fg}
        letterSpacing="0.4">
        {text}
      </text>
    </g>
  );
}

/** Small geometric plus marker (registration-mark style, not a sparkle). */
function Plus({
  x,
  y,
  s = 5,
  stroke = C.faint,
  opacity = 0.8,
}: {
  x: number;
  y: number;
  s?: number;
  stroke?: string;
  opacity?: number;
}) {
  return (
    <path
      d={`M ${x - s} ${y} H ${x + s} M ${x} ${y - s} V ${y + s}`}
      stroke={stroke}
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity={opacity}
    />
  );
}

/** Window chrome: three quiet dots and a hairline. */
function Chrome({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g>
      <circle cx={x + 14} cy={y + 13} r="3.4" fill="#c4b5fd" />
      <circle cx={x + 27} cy={y + 13} r="3.4" fill={C.line} />
      <circle cx={x + 40} cy={y + 13} r="3.4" fill={C.line} />
      <line
        x1={x}
        y1={y + 26}
        x2={x + w}
        y2={y + 26}
        stroke={C.line}
        strokeWidth="1"
      />
    </g>
  );
}

function Scene({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 320 240"
      className={className}
      role="img"
      aria-label={label}>
      {children}
    </svg>
  );
}

/** Empty states share the 320x240 canvas; composition stays distinct per type. */
function Frame({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg viewBox="0 0 320 240" className={className} role="img" aria-hidden>
      {children}
    </svg>
  );
}

/** Quiet backdrop for empty states: one pale disc, one hairline arc. */
function EmptyBase({ g }: { g: G }) {
  return (
    <>
      <Defs g={g} />
      <circle cx="160" cy="112" r="86" fill={`url(#${g.soft})`} />
      <circle
        cx="160"
        cy="112"
        r="104"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.2"
        strokeDasharray="2 7"
      />
      <rect
        x="238"
        y="26"
        width="56"
        height="42"
        fill={`url(#${g.dots})`}
        opacity="0.7"
      />
      <Plus x={46} y={58} stroke="#c4b5fd" />
    </>
  );
}

/* ============================================================
   Hero - large refined product dashboard composition
   ============================================================ */
export function HeroScene({ className = '' }: { className?: string }) {
  const g = useGrad();
  return (
    <svg
      viewBox="0 0 560 440"
      className={className}
      role="img"
      aria-label="Orynez Learn dashboard illustration">
      <Defs g={g} />
      <rect
        x="22"
        y="22"
        width="516"
        height="396"
        rx="30"
        fill={`url(#${g.soft})`}
      />
      <rect x="404" y="38" width="112" height="70" fill={`url(#${g.dots})`} />
      <circle
        cx="478"
        cy="372"
        r="92"
        fill="none"
        stroke={C.violet}
        strokeOpacity="0.16"
        strokeWidth="1.4"
      />
      <circle
        cx="478"
        cy="372"
        r="64"
        fill="none"
        stroke={C.blue}
        strokeOpacity="0.14"
        strokeWidth="1.4"
        strokeDasharray="2 7"
      />
      <Plus x={56} y={64} stroke="#a78bfa" />
      <Plus x={512} y={150} s={4} stroke={C.faint} opacity={0.6} />

      {/* main dashboard window */}
      <Panel g={g} x={92} y={66} w={376} h={308} r={20} />
      {/* sidebar */}
      <path
        d="M92 86 a20 20 0 0 1 20 -20 h60 v308 h-60 a20 20 0 0 1 -20 -20 Z"
        fill="#f8fafc"
      />
      <line x1="172" y1="66" x2="172" y2="374" stroke={C.line} />
      <rect
        x="110"
        y="88"
        width="28"
        height="28"
        rx="8"
        fill={`url(#${g.brand})`}
      />
      <path d="M124 96 l7 6 l-7 6 l-7 -6 Z" fill="#fff" opacity="0.95" />
      <Bar x={110} y={128} w={44} h={6} fill={C.ink} opacity={0.75} />
      {[152, 184, 216, 248].map((y, i) => (
        <g key={y}>
          {i === 0 && (
            <rect
              x="104"
              y={y - 8}
              width="56"
              height="28"
              rx="8"
              fill={C.violetSoft}
            />
          )}
          <circle
            cx="116"
            cy={y + 6}
            r="4"
            fill={i === 0 ? C.violet : '#cbd5e1'}
          />
          <Bar
            x={128}
            y={y + 3}
            w={i % 2 ? 24 : 30}
            h={5.5}
            fill={i === 0 ? C.violetDeep : C.faint}
            opacity={i === 0 ? 0.85 : 0.7}
          />
        </g>
      ))}
      <rect
        x="104"
        y="322"
        width="56"
        height="36"
        rx="10"
        fill={C.violetPale}
        stroke={C.violetLine}
      />
      <Bar x={114} y={332} w={36} h={5} fill={C.violet} opacity={0.8} />
      <Bar x={114} y={343} w={26} h={5} fill="#c4b5fd" />

      {/* header: search + account */}
      <rect x="192" y="86" width="158" height="27" rx="13.5" fill={C.wash} />
      <circle
        cx="209"
        cy="99.5"
        r="5.5"
        fill="none"
        stroke={C.faint}
        strokeWidth="1.8"
      />
      <line
        x1="213.5"
        y1="104"
        x2="218"
        y2="108.5"
        stroke={C.faint}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Bar x={226} y={97} w={64} h={5.5} fill="#cbd5e1" />
      <rect
        x="392"
        y="90"
        width="34"
        height="19"
        rx="9.5"
        fill={C.tealSoft}
        opacity="0.75"
      />
      <circle cx="402" cy="99.5" r="3" fill={C.teal} />
      <Bar x={409} y={97} w={12} h={5} fill={C.teal} opacity={0.8} />
      <Initials
        cx={446}
        cy={99.5}
        r={14}
        text="KR"
        bg={C.violetSoft}
        fg={C.violetDeep}
      />

      {/* KPI row */}
      {[
        { x: 192, kind: 'ring' },
        { x: 284, kind: 'bars' },
        { x: 376, kind: 'line' },
      ].map(({ x, kind }) => (
        <g key={x}>
          <rect
            x={x}
            y="130"
            width="82"
            height="60"
            rx="12"
            fill={C.paper}
            stroke={C.line}
          />
          <Bar x={x + 12} y={142} w={34} h={5} fill={C.faint} opacity={0.8} />
          <Bar x={x + 12} y={154} w={26} h={8} fill={C.ink} opacity={0.85} />
          {kind === 'ring' && (
            <Ring cx={x + 62} cy={166} r={11} pct={0.72} width={4.5} />
          )}
          {kind === 'bars' &&
            [10, 17, 13, 22].map((h, i) => (
              <rect
                key={i}
                x={x + 46 + i * 8}
                y={178 - h}
                width="5"
                height={h}
                rx="2"
                fill={i === 3 ? C.blue : '#bfdbfe'}
              />
            ))}
          {kind === 'line' && (
            <polyline
              points={`${x + 44},176 ${x + 54},166 ${x + 62},170 ${x + 72},158`}
              fill="none"
              stroke={C.tealMid}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      ))}

      {/* chart card */}
      <rect
        x="192"
        y="204"
        width="266"
        height="102"
        rx="12"
        fill={C.paper}
        stroke={C.line}
      />
      <Bar x={208} y={218} w={72} h={6} fill={C.ink} opacity={0.8} />
      <circle cx="392" cy="221" r="3.4" fill={C.violet} />
      <Bar x={400} y={218.5} w={26} h={5} fill={C.faint} />
      <circle cx="434" cy="221" r="3.4" fill={C.blue} />
      <Bar x={442} y={218.5} w={12} h={5} fill={C.faint} />
      {[244, 262, 280].map((y) => (
        <line
          key={y}
          x1="208"
          y1={y}
          x2="442"
          y2={y}
          stroke={C.wash}
          strokeWidth="1.4"
        />
      ))}
      <path
        d="M208 288 L252 266 L292 274 L334 248 L376 256 L442 232 L442 294 L208 294 Z"
        fill={`url(#${g.area})`}
      />
      <polyline
        points="208,288 252,266 292,274 334,248 376,256 442,232"
        fill="none"
        stroke={C.violet}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="208,292 252,282 292,284 334,270 376,274 442,258"
        fill="none"
        stroke={C.blue}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.75"
      />
      {[
        [252, 266],
        [334, 248],
        [442, 232],
      ].map(([cx, cy]) => (
        <circle
          key={cx}
          cx={cx}
          cy={cy}
          r="4"
          fill="#fff"
          stroke={C.violet}
          strokeWidth="2.4"
        />
      ))}

      {/* course progress row */}
      <rect
        x="192"
        y="318"
        width="266"
        height="40"
        rx="12"
        fill={C.paper}
        stroke={C.line}
      />
      <rect
        x="204"
        y="328"
        width="20"
        height="20"
        rx="6"
        fill={`url(#${g.brand})`}
      />
      <path d="M211 334 L219 338 L211 342 Z" fill="#fff" />
      <Bar x={234} y={329} w={92} h={6} fill={C.ink} opacity={0.8} />
      <rect x="234" y="342" width="150" height="5" rx="2.5" fill={C.wash} />
      <rect
        x="234"
        y="342"
        width="104"
        height="5"
        rx="2.5"
        fill={`url(#${g.brand})`}
      />
      <Bar x={404} y={333} w={36} h={7} fill={C.violet} opacity={0.85} />

      {/* floating card: verified certificate */}
      <Panel g={g} x={398} y={34} w={140} h={58} r={14} />
      <circle
        cx="424"
        cy="63"
        r="14"
        fill="none"
        stroke={C.amber}
        strokeWidth="2"
      />
      <circle cx="424" cy="63" r="9.5" fill={C.amberSoft} />
      <Check cx={424} cy={63} s={5} stroke={C.amber} width={2.2} />
      <Bar x={448} y={52} w={68} h={6.5} fill={C.ink} opacity={0.85} />
      <Bar x={448} y={65} w={46} h={5.5} fill={C.faint} />

      {/* floating card: cohort */}
      <Panel g={g} x={34} y={282} w={152} h={76} r={14} />
      <Initials
        cx={60}
        cy={308}
        r={13}
        text="AK"
        bg={C.violetSoft}
        fg={C.violetDeep}
      />
      <Initials
        cx={84}
        cy={308}
        r={13}
        text="RS"
        bg={C.blueSoft}
        fg="#1d4ed8"
      />
      <Initials
        cx={108}
        cy={308}
        r={13}
        text="MP"
        bg={C.tealSoft}
        fg={C.teal}
      />
      <circle
        cx="132"
        cy="308"
        r="13"
        fill={C.wash}
        stroke="#fff"
        strokeWidth="2"
      />
      <Bar x={126} y={305.5} w={12} h={5} fill={C.slate} />
      <Bar x={52} y={332} w={74} h={6} fill={C.ink} opacity={0.8} />
      <Bar x={52} y={344} w={104} h={5} fill={C.line} />
      <rect
        x="52"
        y="344"
        width="72"
        height="5"
        rx="2.5"
        fill={C.tealMid}
        opacity="0.85"
      />

      {/* floating chip: assessment score */}
      <Panel g={g} x={410} y={344} w={128} h={56} r={14} />
      <Ring cx={438} cy={372} r={15} pct={0.92} stroke={C.blue} width={5} />
      <Bar x={462} y={360} w={52} h={6.5} fill={C.ink} opacity={0.85} />
      <Bar x={462} y={373} w={36} h={5.5} fill={C.faint} />
    </svg>
  );
}

/* ============================================================
   Empty states - minimal line-art, one composition per type
   ============================================================ */

/** Ghost course cards with an add marker. */
export function EmptyCoursesArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <EmptyBase g={g} />
      <rect
        x="78"
        y="66"
        width="104"
        height="92"
        rx="12"
        fill={C.paper}
        stroke={C.line}
      />
      <rect x="78" y="66" width="104" height="40" rx="12" fill={C.violetPale} />
      <rect x="78" y="94" width="104" height="12" fill={C.violetPale} />
      <circle
        cx="130"
        cy="86"
        r="13"
        fill="none"
        stroke="#c4b5fd"
        strokeWidth="1.8"
        strokeDasharray="3 4"
      />
      <path d="M126 80 L136 86 L126 92 Z" fill="#c4b5fd" />
      <Bar x={92} y={118} w={64} h={6} fill="#cbd5e1" />
      <Bar x={92} y={132} w={42} h={5.5} fill={C.line} />
      <rect
        x="194"
        y="82"
        width="62"
        height="76"
        rx="12"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="1.6"
        strokeDasharray="5 5"
      />
      <circle cx="225" cy="112" r="13" fill={C.violetSoft} />
      <Plus x={225} y={112} s={5.5} stroke={C.violet} opacity={1} />
      <Bar x={208} y={136} w={34} h={5} fill={C.line} />
      <line
        x1="88"
        y1="186"
        x2="240"
        y2="186"
        stroke={C.line}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </Frame>
  );
}

/** Blank page with faint ruled lines and a note tab. */
export function EmptyNotesArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <EmptyBase g={g} />
      <rect
        x="186"
        y="62"
        width="44"
        height="44"
        rx="8"
        fill={C.amberSoft}
        opacity="0.65"
        transform="rotate(6 208 84)"
      />
      <path
        d="M104 44 h84 l28 28 v124 a10 10 0 0 1 -10 10 h-102 a10 10 0 0 1 -10 -10 v-142 a10 10 0 0 1 10 -10 Z"
        fill={C.paper}
        stroke={C.line}
      />
      <path d="M188 44 v28 h28" fill="none" stroke={C.line} strokeWidth="1.6" />
      <line
        x1="118"
        y1="44"
        x2="118"
        y2="206"
        stroke={C.violetLine}
        strokeWidth="1.4"
      />
      <Bar x={132} y={70} w={52} h={7} fill="#cbd5e1" />
      {[94, 114, 134, 154].map((y, i) => (
        <Bar
          key={y}
          x={132}
          y={y}
          w={i === 3 ? 38 : 62}
          h={5.5}
          fill={C.line}
        />
      ))}
      <circle cx="198" cy="182" r="14" fill={C.violetSoft} />
      <path
        d="M192 188 L203 177 M198 175 h6 v6"
        stroke={C.violet}
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Frame>
  );
}

/** Fine-line bell inside a quiet ring - no notifications yet. */
export function EmptyBellArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <EmptyBase g={g} />
      <circle cx="160" cy="112" r="58" fill={C.paper} stroke={C.line} />
      <path
        d="M160 76 a26 26 0 0 1 26 26 c0 16 5 22 9 27 h-70 c4 -5 9 -11 9 -27 a26 26 0 0 1 26 -26 Z"
        fill="none"
        stroke={C.slate}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle
        cx="160"
        cy="70"
        r="4"
        fill="none"
        stroke={C.slate}
        strokeWidth="2.2"
      />
      <path
        d="M150 140 a10 10 0 0 0 20 0"
        fill="none"
        stroke={C.slate}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle
        cx="188"
        cy="82"
        r="6"
        fill={C.paper}
        stroke="#c4b5fd"
        strokeWidth="2"
      />
      <path
        d="M96 92 a76 76 0 0 1 14 -26 M224 92 a76 76 0 0 0 -14 -26"
        fill="none"
        stroke="#c4b5fd"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 6"
      />
      <Bar x={128} y={192} w={64} h={6} fill={C.line} />
    </Frame>
  );
}

/** Certificate outline with an empty dashed seal. */
export function EmptyCertArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <EmptyBase g={g} />
      <rect
        x="66"
        y="58"
        width="188"
        height="118"
        rx="12"
        fill={C.paper}
        stroke={C.line}
      />
      <rect
        x="78"
        y="70"
        width="164"
        height="94"
        rx="8"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.4"
        strokeDasharray="4 5"
      />
      <Bar x={140} y={86} w={40} h={4} fill="#c4b5fd" />
      <Bar x={118} y={100} w={84} h={7} fill="#cbd5e1" />
      <Bar x={104} y={116} w={112} h={5.5} fill={C.line} />
      <Bar x={126} y={128} w={68} h={5.5} fill={C.line} />
      <circle
        cx="160"
        cy="162"
        r="17"
        fill={C.paper}
        stroke="#cbd5e1"
        strokeWidth="1.8"
        strokeDasharray="4 4"
      />
      <circle cx="160" cy="162" r="4" fill={C.line} />
      <Bar x={92} y={150} w={36} h={5} fill={C.line} />
      <Bar x={192} y={150} w={36} h={5} fill={C.line} />
    </Frame>
  );
}

/** Search field over ghost result rows. */
export function EmptySearchArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <EmptyBase g={g} />
      <rect
        x="70"
        y="52"
        width="180"
        height="38"
        rx="19"
        fill={C.paper}
        stroke={C.line}
      />
      <circle
        cx="96"
        cy="71"
        r="8"
        fill="none"
        stroke={C.violet}
        strokeWidth="2.4"
      />
      <line
        x1="102"
        y1="77"
        x2="109"
        y2="84"
        stroke={C.violet}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <Bar x={120} y={68} w={76} h={6} fill="#cbd5e1" />
      <rect x="216" y="62" width="22" height="18" rx="9" fill={C.violetSoft} />
      <Plus x={227} y={71} s={4} stroke={C.violet} opacity={1} />
      {[108, 142, 176].map((y, i) => (
        <g key={y} opacity={1 - i * 0.28}>
          <rect
            x="86"
            y={y}
            width="148"
            height="26"
            rx="9"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <circle cx="104" cy={y + 13} r="6" fill={C.wash} />
          <Bar x={118} y={y + 7} w={i === 1 ? 56 : 74} h={5.5} fill={C.line} />
          <Bar x={118} y={y + 16} w={40} h={4.5} fill={C.wash} />
        </g>
      ))}
    </Frame>
  );
}

/** Dashed cohort nodes waiting for the first student. */
export function EmptyStudentsArt({ className }: ArtProps) {
  const g = useGrad();
  const nodes: Array<[number, number]> = [
    [104, 84],
    [160, 66],
    [216, 84],
    [128, 140],
    [192, 140],
  ];
  return (
    <Frame className={className}>
      <EmptyBase g={g} />
      <path
        d="M104 84 L160 66 L216 84 M104 84 L128 140 L192 140 L216 84 M160 66 L128 140 M160 66 L192 140"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.4"
        strokeDasharray="3 5"
      />
      {nodes.map(([cx, cy], i) => (
        <g key={`${cx}-${cy}`}>
          <circle
            cx={cx}
            cy={cy}
            r="19"
            fill={C.paper}
            stroke="#cbd5e1"
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
          <circle cx={cx} cy={cy - 4} r="5" fill={C.line} />
          <path d={`M ${cx - 8} ${cy + 11} a9 7 0 0 1 16 0`} fill={C.line} />
          {i === 1 && <circle cx={cx + 15} cy={cy - 15} r="4" fill="#c4b5fd" />}
        </g>
      ))}
      <circle cx="160" cy="182" r="14" fill={C.violetSoft} />
      <Plus x={160} y={182} s={5.5} stroke={C.violet} opacity={1} />
    </Frame>
  );
}

/** Axes with ghost bars - no data yet. */
export function EmptyChartArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <EmptyBase g={g} />
      <rect
        x="72"
        y="48"
        width="176"
        height="132"
        rx="14"
        fill={C.paper}
        stroke={C.line}
      />
      <Bar x={90} y={64} w={56} h={6} fill="#cbd5e1" />
      <Bar x={90} y={76} w={34} h={5} fill={C.line} />
      {[104, 126, 148].map((y) => (
        <line
          key={y}
          x1="92"
          y1={y}
          x2="228"
          y2={y}
          stroke={C.wash}
          strokeWidth="1.4"
        />
      ))}
      {[38, 58, 46, 72].map((h, i) => (
        <rect
          key={i}
          x={102 + i * 34}
          y={160 - h}
          width="20"
          height={h}
          rx="5"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
      ))}
      <line
        x1="92"
        y1="160"
        x2="228"
        y2="160"
        stroke="#cbd5e1"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <polyline
        points="112,140 146,124 180,132 214,104"
        fill="none"
        stroke="#c4b5fd"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="1 6"
      />
    </Frame>
  );
}

/* ============================================================
   Spot illustrations - assessment, outcome, upload, messaging
   ============================================================ */

/** Assessment panel: segmented progress, options, timer ring. */
export function QuizArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Defs g={g} />
      <rect
        x="24"
        y="30"
        width="70"
        height="56"
        fill={`url(#${g.dots})`}
        opacity="0.8"
      />
      <circle
        cx="272"
        cy="196"
        r="52"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <Panel g={g} x={62} y={24} w={196} h={192} r={16} />
      <Bar x={82} y={42} w={64} h={7} fill={C.ink} opacity={0.85} />
      <Bar x={82} y={55} w={40} h={5} fill={C.faint} />
      <Ring
        cx={232}
        cy={50}
        r={14}
        pct={0.68}
        stroke={C.amber}
        track={C.amberSoft}
        width={4.5}
      />
      <path
        d="M232 43 v7 l5 4"
        fill="none"
        stroke={C.slate}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={82 + i * 40}
          y="74"
          width="34"
          height="5"
          rx="2.5"
          fill={i < 2 ? C.violet : C.line}
          opacity={i === 1 ? 0.65 : 1}
        />
      ))}
      <Bar x={82} y={92} w={128} h={7} fill={C.ink} opacity={0.75} />
      <Bar x={82} y={104} w={84} h={6} fill="#cbd5e1" />
      {[122, 150, 178].map((y, i) => (
        <g key={y}>
          <rect
            x="82"
            y={y}
            width="156"
            height="23"
            rx="8"
            fill={i === 0 ? C.violetPale : C.paper}
            stroke={i === 0 ? '#c4b5fd' : C.line}
            strokeWidth={i === 0 ? 1.6 : 1.2}
          />
          <circle
            cx="97"
            cy={y + 11.5}
            r="6.5"
            fill={i === 0 ? C.violet : C.paper}
            stroke={i === 0 ? C.violet : '#cbd5e1'}
            strokeWidth="1.6"
          />
          {i === 0 && <Check cx={97} cy={y + 11.5} s={3.4} width={1.8} />}
          <Bar
            x={112}
            y={y + 8.5}
            w={i === 1 ? 58 : 78}
            h={6}
            fill={i === 0 ? C.violetDeep : C.faint}
            opacity={i === 0 ? 0.8 : 0.75}
          />
        </g>
      ))}
    </Frame>
  );
}

/** Confirmation: check inside a ring with a measured arc. */
export function SuccessArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Defs g={g} />
      <circle cx="160" cy="102" r="84" fill={`url(#${g.soft})`} />
      <rect
        x="36"
        y="34"
        width="56"
        height="42"
        fill={`url(#${g.dots})`}
        opacity="0.8"
      />
      <circle cx="160" cy="102" r="56" fill={C.paper} stroke={C.line} />
      <circle
        cx="160"
        cy="102"
        r="56"
        fill="none"
        stroke={`url(#${g.brand})`}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="264 352"
        transform="rotate(-90 160 102)"
      />
      <circle cx="160" cy="102" r="42" fill={C.violetPale} />
      <path
        d="M138 104 L154 119 L184 84"
        fill="none"
        stroke={C.violet}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="216" cy="102" r="4.5" fill={C.blue} />
      <circle cx="120" cy="60" r="3.5" fill={C.tealMid} />
      <Plus x={232} y={56} stroke="#c4b5fd" />
      <rect
        x="102"
        y="180"
        width="116"
        height="30"
        rx="15"
        fill={C.paper}
        stroke={C.line}
      />
      <circle cx="122" cy="195" r="8" fill={C.tealSoft} />
      <Check cx={122} cy={195} s={4} stroke={C.teal} width={2} />
      <Bar x={138} y={192} w={58} h={6} fill={C.slate} />
    </Frame>
  );
}

/** Award medallion: concentric rings, faceted centre, laurel ticks. */
export function TrophyArt({ className }: ArtProps) {
  const g = useGrad();
  const ticks = Array.from({ length: 7 }, (_, i) => 128 + i * 17);
  return (
    <Frame className={className}>
      <Defs g={g} />
      <circle cx="160" cy="104" r="88" fill={`url(#${g.soft})`} />
      <circle
        cx="160"
        cy="104"
        r="104"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.2"
        strokeDasharray="2 7"
      />
      {/* ribbon tails */}
      <path
        d="M132 146 L112 202 L136 190 L148 206 L156 152 Z"
        fill={C.violet}
        opacity="0.9"
      />
      <path
        d="M188 146 L208 202 L184 190 L172 206 L164 152 Z"
        fill={C.blue}
        opacity="0.85"
      />
      {/* laurel ticks */}
      {ticks.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 160 + 66 * Math.cos(rad),
          y1 = 104 + 66 * Math.sin(rad);
        const x2 = 160 + 74 * Math.cos(rad),
          y2 = 104 + 74 * Math.sin(rad);
        const radR = ((180 - deg) * Math.PI) / 180;
        const x3 = 160 + 66 * Math.cos(radR),
          y3 = 104 + 66 * Math.sin(radR);
        const x4 = 160 + 74 * Math.cos(radR),
          y4 = 104 + 74 * Math.sin(radR);
        return (
          <g key={deg} stroke="#a78bfa" strokeWidth="2.4" strokeLinecap="round">
            <line x1={x1} y1={y1} x2={x2} y2={y2} />
            <line x1={x3} y1={y3} x2={x4} y2={y4} />
          </g>
        );
      })}
      <circle cx="160" cy="104" r="54" fill={C.paper} stroke={C.line} />
      <circle
        cx="160"
        cy="104"
        r="46"
        fill="none"
        stroke={`url(#${g.amber})`}
        strokeWidth="2.4"
      />
      <circle cx="160" cy="104" r="38" fill={C.violetPale} />
      {/* faceted diamond */}
      <path
        d="M160 76 L182 100 L160 132 L138 100 Z"
        fill={`url(#${g.brand})`}
      />
      <path
        d="M138 100 H182 M160 76 L150 100 L160 132 M160 76 L170 100 L160 132"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="1.6"
      />
      <rect x="116" y="216" width="88" height="5" rx="2.5" fill={C.line} />
      <rect x="136" y="216" width="48" height="5" rx="2.5" fill="#c4b5fd" />
    </Frame>
  );
}

/** Upload panel: dashed dropzone over file progress rows. */
export function UploadArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Defs g={g} />
      <rect
        x="232"
        y="26"
        width="62"
        height="48"
        fill={`url(#${g.dots})`}
        opacity="0.8"
      />
      <circle
        cx="44"
        cy="198"
        r="40"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <Panel g={g} x={52} y={32} w={216} h={176} r={16} />
      <rect
        x="72"
        y="52"
        width="176"
        height="82"
        rx="12"
        fill="#f8fafc"
        stroke="#c4b5fd"
        strokeWidth="1.6"
        strokeDasharray="6 5"
      />
      <path
        d="M146 66 h20 l12 12 v34 a6 6 0 0 1 -6 6 h-26 a6 6 0 0 1 -6 -6 v-40 a6 6 0 0 1 6 -6 Z"
        fill={C.paper}
        stroke={C.line}
        strokeWidth="1.6"
      />
      <path d="M166 66 v12 h12" fill="none" stroke={C.line} strokeWidth="1.6" />
      <Bar x={148} y={92} w={24} h={4.5} fill={C.line} />
      <Bar x={148} y={101} w={17} h={4.5} fill={C.wash} />
      <circle
        cx="182"
        cy="112"
        r="14"
        fill={`url(#${g.brand})`}
        stroke="#fff"
        strokeWidth="3"
      />
      <path
        d="M182 119 V105 M176 111 l6 -6 l6 6"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[
        { y: 150, pct: 1, done: true },
        { y: 180, pct: 0.58, done: false },
      ].map(({ y, pct, done }) => (
        <g key={y}>
          <rect
            x="72"
            y={y}
            width="26"
            height="26"
            rx="7"
            fill={done ? C.tealSoft : C.violetSoft}
            opacity="0.8"
          />
          <Bar
            x={80}
            y={y + 8}
            w={10}
            h={4}
            fill={done ? C.teal : C.violet}
            opacity={0.85}
          />
          <Bar
            x={80}
            y={y + 15}
            w={7}
            h={4}
            fill={done ? C.teal : C.violet}
            opacity={0.5}
          />
          <Bar x={108} y={y + 3} w={72} h={6} fill={C.ink} opacity={0.75} />
          <rect
            x="108"
            y={y + 15}
            width="104"
            height="5"
            rx="2.5"
            fill={C.wash}
          />
          <rect
            x="108"
            y={y + 15}
            width={104 * pct}
            height="5"
            rx="2.5"
            fill={done ? C.tealMid : C.violet}
          />
          {done ? (
            <g>
              <circle cx="234" cy={y + 13} r="9" fill={C.tealSoft} />
              <Check cx={234} cy={y + 13} s={4.4} stroke={C.teal} width={2.1} />
            </g>
          ) : (
            <Bar
              x={222}
              y={y + 9}
              w={24}
              h={7}
              fill={C.violet}
              opacity={0.85}
            />
          )}
        </g>
      ))}
    </Frame>
  );
}

/** Announcement stack: pinned message over quieter message cards. */
export function AnnouncementArt({ className }: ArtProps) {
  const g = useGrad();
  const rows = [
    {
      y: 40,
      initials: 'OL',
      bg: C.violetSoft,
      fg: C.violetDeep,
      pinned: true,
      opacity: 1,
    },
    {
      y: 102,
      initials: 'AK',
      bg: C.blueSoft,
      fg: '#1d4ed8',
      pinned: false,
      opacity: 0.92,
    },
    {
      y: 164,
      initials: 'RS',
      bg: C.tealSoft,
      fg: C.teal,
      pinned: false,
      opacity: 0.78,
    },
  ];
  return (
    <Frame className={className}>
      <Defs g={g} />
      <circle
        cx="282"
        cy="42"
        r="44"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <rect
        x="22"
        y="176"
        width="56"
        height="42"
        fill={`url(#${g.dots})`}
        opacity="0.7"
      />
      {rows.map(({ y, initials, bg, fg, pinned, opacity }, i) => (
        <g key={y} opacity={opacity}>
          {i === 0 ? (
            <Panel g={g} x={52} y={y} w={216} h={52} r={13} />
          ) : (
            <rect
              x="52"
              y={y}
              width="216"
              height="52"
              rx="13"
              fill={C.paper}
              stroke={C.line}
            />
          )}
          <rect
            x="52"
            y={y}
            width="4"
            height="52"
            rx="2"
            fill={pinned ? C.violet : C.line}
          />
          <Initials
            cx={82}
            cy={y + 26}
            r={14}
            text={initials}
            bg={bg}
            fg={fg}
          />
          <Bar
            x={106}
            y={y + 14}
            w={pinned ? 82 : 64}
            h={6.5}
            fill={C.ink}
            opacity={0.82}
          />
          <Bar
            x={106}
            y={y + 27}
            w={pinned ? 118 : 96}
            h={5.5}
            fill={C.faint}
            opacity={0.85}
          />
          <Bar x={106} y={y + 38} w={58} h={5} fill={C.line} />
          {pinned ? (
            <g>
              <rect
                x="214"
                y={y + 11}
                width="42"
                height="17"
                rx="8.5"
                fill={C.amberSoft}
              />
              <circle cx="224" cy={y + 19.5} r="3" fill={C.amber} />
              <Bar x={231} y={y + 17} w={17} h={5} fill={C.amber} />
            </g>
          ) : (
            <circle
              cx="248"
              cy={y + 18}
              r="4"
              fill={i === 1 ? C.violet : C.line}
            />
          )}
        </g>
      ))}
    </Frame>
  );
}

/** Geometric 404 over a dashed route grid. */
export function NotFoundArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Frame className={className}>
      <Defs g={g} />
      <rect
        x="34"
        y="30"
        width="252"
        height="150"
        fill={`url(#${g.dots})`}
        opacity="0.55"
      />
      <path
        d="M36 178 C96 150 128 188 172 158 C212 132 244 152 288 122"
        fill="none"
        stroke="#c4b5fd"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 7"
      />
      <circle
        cx="36"
        cy="178"
        r="5"
        fill={C.paper}
        stroke={C.violet}
        strokeWidth="2.4"
      />
      <circle cx="288" cy="122" r="11" fill={C.paper} stroke={C.line} />
      <path
        d="M284 118 l8 8 M292 118 l-8 8"
        stroke={C.amber}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text
        x="160"
        y="122"
        textAnchor="middle"
        fontWeight="700"
        fontSize="82"
        letterSpacing="2"
        fill={`url(#${g.brand})`}>
        404
      </text>
      <line
        x1="104"
        y1="142"
        x2="216"
        y2="142"
        stroke={C.line}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect
        x="96"
        y="160"
        width="128"
        height="32"
        rx="16"
        fill={C.paper}
        stroke={C.line}
      />
      <circle
        cx="116"
        cy="176"
        r="6.5"
        fill="none"
        stroke={C.slate}
        strokeWidth="2.2"
      />
      <line
        x1="121"
        y1="181"
        x2="126.5"
        y2="186.5"
        stroke={C.slate}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <Bar x={136} y={173} w={58} h={6} fill="#cbd5e1" />
      <Plus x={58} y={58} stroke="#a78bfa" />
      <Plus x={268} y={66} s={4} stroke={C.faint} opacity={0.6} />
    </Frame>
  );
}

/** Compact decorative strip - abstract arcs, dot grid, glass panel.
    Reads on violet header surfaces and on light backgrounds alike. */
export function OrbitDecor({ className = '' }: { className?: string }) {
  const g = useGrad();
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden>
      <Defs g={g} />
      <circle
        cx="238"
        cy="64"
        r="80"
        fill="none"
        stroke="#a78bfa"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeDasharray="2 7"
      />
      <circle
        cx="238"
        cy="64"
        r="56"
        fill="none"
        stroke="#8b5cf6"
        strokeOpacity="0.4"
        strokeWidth="1.4"
      />
      <circle
        cx="238"
        cy="64"
        r="32"
        fill={`url(#${g.brand})`}
        opacity="0.28"
      />
      <circle cx="294" cy="64" r="5" fill="#38bdf8" />
      <circle cx="206" cy="112" r="4" fill="#2dd4bf" opacity="0.9" />
      <circle cx="238" cy="64" r="4.5" fill="#ffffff" opacity="0.9" />
      <rect
        x="24"
        y="22"
        width="84"
        height="56"
        fill={`url(#${g.dots})`}
        opacity="0.75"
      />
      <rect
        x="28"
        y="106"
        width="112"
        height="62"
        rx="13"
        fill="rgba(255,255,255,0.10)"
        stroke="rgba(255,255,255,0.28)"
      />
      <rect
        x="28"
        y="106"
        width="112"
        height="62"
        rx="13"
        fill="none"
        stroke="#ddd6fe"
        strokeOpacity="0.5"
      />
      <Bar x={44} y={122} w={48} h={6} fill="#c4b5fd" />
      <Bar x={44} y={136} w={68} h={5.5} fill="#ffffff" opacity={0.55} />
      <rect
        x="44"
        y="150"
        width="80"
        height="5"
        rx="2.5"
        fill="#ffffff"
        opacity="0.25"
      />
      <rect x="44" y="150" width="52" height="5" rx="2.5" fill="#a78bfa" />
      <Plus x={164} y={44} s={4.5} stroke="#c4b5fd" opacity={0.9} />
      <Plus x={292} y={152} s={4} stroke="#94a3b8" opacity={0.7} />
    </svg>
  );
}

/** Subtle drift wrapper - a few pixels over several seconds, never bouncy.
    Honours prefers-reduced-motion by rendering statically. */
export function Float({
  children,
  className = '',
  slow = false,
}: {
  children: ReactNode;
  className?: string;
  slow?: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -4, 0] }}
      transition={{
        duration: slow ? 11 : 8,
        repeat: Infinity,
        ease: 'easeInOut',
      }}>
      {children}
    </motion.div>
  );
}

const CONFETTI = [
  { x: -118, y: -88, r: 160, c: '#7c3aed', s: 9 },
  { x: -72, y: -126, r: -120, c: '#2563eb', s: 7 },
  { x: -22, y: -146, r: 200, c: '#14b8a6', s: 8 },
  { x: 30, y: -138, r: -170, c: '#f59e0b', s: 7 },
  { x: 80, y: -118, r: 140, c: '#8b5cf6', s: 9 },
  { x: 124, y: -80, r: -200, c: '#38bdf8', s: 7 },
  { x: -140, y: -32, r: 110, c: '#0f766e', s: 6 },
  { x: 144, y: -28, r: -110, c: '#6d28d9', s: 6 },
  { x: -94, y: -60, r: 180, c: '#60a5fa', s: 6 },
  { x: 100, y: -56, r: -150, c: '#d97706', s: 6 },
  { x: -46, y: -104, r: 130, c: '#a78bfa', s: 5 },
  { x: 56, y: -100, r: -190, c: '#2dd4bf', s: 5 },
];

/** Celebration confetti burst - violet / blue / teal / amber only. */
export function ConfettiBurst({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute left-1/2 top-1/2 z-20 ${className}`}>
      {CONFETTI.map((p, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
          animate={{
            x: p.x,
            y: [0, p.y, p.y + 90],
            rotate: p.r,
            opacity: [1, 1, 0],
            scale: [1, 1, 0.7],
          }}
          transition={{
            duration: 1.6,
            delay: i * 0.03,
            ease: [0.22, 1, 0.36, 1],
            times: [0, 0.55, 1],
          }}
          className="absolute rounded-[2px]"
          style={{ width: p.s, height: p.s * 0.62, background: p.c }}
        />
      ))}
    </div>
  );
}

/* ============================================================
   Scene library - one distinct product composition per surface
   ============================================================ */

/** Login / landing - lesson player window, course rows, progress ring card. */
export function LoginArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Learning dashboard illustration" className={className}>
      <Defs g={g} />
      <circle
        cx="268"
        cy="46"
        r="58"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <rect
        x="18"
        y="150"
        width="62"
        height="56"
        fill={`url(#${g.dots})`}
        opacity="0.8"
      />
      <Panel g={g} x={52} y={36} w={214} h={168} r={16} />
      <Chrome x={52} y={36} w={214} />
      <Bar x={112} y={49} w={72} h={6} fill={C.line} />
      {/* lesson panel */}
      <rect
        x="70"
        y="74"
        width="178"
        height="72"
        rx="12"
        fill={`url(#${g.brand})`}
      />
      <circle cx="228" cy="84" r="30" fill="#ffffff" opacity="0.10" />
      <circle
        cx="228"
        cy="84"
        r="19"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.35"
        strokeWidth="1.4"
      />
      <path
        d="M70 132 L128 108 L172 122 L248 96 L248 146 L70 146 Z"
        fill="#ffffff"
        opacity="0.10"
      />
      <circle cx="159" cy="106" r="19" fill="#ffffff" />
      <path d="M153 97 L169 106 L153 115 Z" fill={C.violet} />
      <rect
        x="84"
        y="134"
        width="150"
        height="4.5"
        rx="2.25"
        fill="#ffffff"
        opacity="0.35"
      />
      <rect x="84" y="134" width="94" height="4.5" rx="2.25" fill="#ffffff" />
      {/* course rows */}
      {[
        { y: 158, grad: g.blue, pct: 0.82 },
        { y: 182, grad: g.teal, pct: 0.46 },
      ].map(({ y, grad, pct }) => (
        <g key={y}>
          <rect
            x="70"
            y={y}
            width="18"
            height="18"
            rx="5"
            fill={`url(#${grad})`}
          />
          <Bar x={96} y={y + 1} w={74} h={6} fill={C.ink} opacity={0.78} />
          <rect
            x="96"
            y={y + 12}
            width="92"
            height="4.5"
            rx="2.25"
            fill={C.wash}
          />
          <rect
            x="96"
            y={y + 12}
            width={92 * pct}
            height="4.5"
            rx="2.25"
            fill={C.violet}
            opacity="0.85"
          />
        </g>
      ))}
      {/* verified chip */}
      <Panel g={g} x={20} y={24} w={96} h={36} r={11} />
      <circle cx="40" cy="42" r="10" fill={C.tealSoft} />
      <Check cx={40} cy={42} s={5} stroke={C.teal} width={2.2} />
      <Bar x={58} y={36} w={44} h={6} fill={C.ink} opacity={0.82} />
      <Bar x={58} y={47} w={30} h={5} fill={C.faint} />
      {/* progress ring card */}
      <Panel g={g} x={224} y={148} w={80} h={80} r={14} />
      <Ring cx={264} cy={180} r={20} pct={0.75} width={6} />
      <Bar x={254} y={174} w={20} h={7} fill={C.ink} opacity={0.85} />
      <Bar x={246} y={210} w={36} h={5.5} fill={C.faint} />
    </Scene>
  );
}

/** Dashboard - KPI tiles, area chart and a completion donut. */
export function DashboardArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Analytics dashboard illustration" className={className}>
      <Defs g={g} />
      <rect
        x="246"
        y="18"
        width="62"
        height="48"
        fill={`url(#${g.dots})`}
        opacity="0.8"
      />
      <circle
        cx="36"
        cy="206"
        r="42"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <Panel g={g} x={36} y={30} w={248} h={180} r={16} />
      <Bar x={56} y={48} w={78} h={7.5} fill={C.ink} opacity={0.85} />
      <Bar x={56} y={61} w={48} h={5.5} fill={C.faint} />
      <rect x="216" y="46" width="48" height="20" rx="10" fill={C.violetSoft} />
      <circle cx="228" cy="56" r="3.2" fill={C.violet} />
      <Bar x={236} y={53.5} w={18} h={5} fill={C.violetDeep} opacity={0.85} />
      {/* KPI tiles */}
      {[56, 132, 208].map((x, i) => (
        <g key={x}>
          <rect
            x={x}
            y="78"
            width="68"
            height="42"
            rx="10"
            fill="#f8fafc"
            stroke={C.line}
          />
          <Bar x={x + 10} y={88} w={28} h={5} fill={C.faint} />
          <Bar x={x + 10} y={99} w={22} h={8} fill={C.ink} opacity={0.85} />
          {i === 0 && (
            <polyline
              points={`${x + 42},110 ${x + 50},102 ${x + 56},105 ${x + 62},96`}
              fill="none"
              stroke={C.tealMid}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {i === 1 &&
            [7, 12, 9, 15].map((h, j) => (
              <rect
                key={j}
                x={x + 42 + j * 6}
                y={112 - h}
                width="4"
                height={h}
                rx="1.6"
                fill={j === 3 ? C.blue : '#bfdbfe'}
              />
            ))}
          {i === 2 && <Ring cx={x + 54} cy={99} r={9} pct={0.64} width={3.6} />}
        </g>
      ))}
      {/* area chart */}
      {[140, 158, 176].map((y) => (
        <line
          key={y}
          x1="56"
          y1={y}
          x2="196"
          y2={y}
          stroke={C.wash}
          strokeWidth="1.4"
        />
      ))}
      <path
        d="M56 188 L88 166 L116 174 L148 148 L196 138 L196 192 L56 192 Z"
        fill={`url(#${g.area})`}
      />
      <polyline
        points="56,188 88,166 116,174 148,148 196,138"
        fill="none"
        stroke={C.violet}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[
        [88, 166],
        [148, 148],
        [196, 138],
      ].map(([cx, cy]) => (
        <circle
          key={cx}
          cx={cx}
          cy={cy}
          r="3.8"
          fill="#fff"
          stroke={C.violet}
          strokeWidth="2.3"
        />
      ))}
      {/* donut + legend */}
      <circle
        cx="240"
        cy="158"
        r="24"
        fill="none"
        stroke={C.wash}
        strokeWidth="9"
      />
      <circle
        cx="240"
        cy="158"
        r="24"
        fill="none"
        stroke={C.violet}
        strokeWidth="9"
        strokeDasharray="86 151"
        transform="rotate(-90 240 158)"
      />
      <circle
        cx="240"
        cy="158"
        r="24"
        fill="none"
        stroke={C.blue}
        strokeWidth="9"
        strokeDasharray="38 151"
        strokeDashoffset="-90"
        transform="rotate(-90 240 158)"
      />
      <circle
        cx="240"
        cy="158"
        r="24"
        fill="none"
        stroke={C.tealMid}
        strokeWidth="9"
        strokeDasharray="20 151"
        strokeDashoffset="-132"
        transform="rotate(-90 240 158)"
      />
      <Bar x={231} y={154} w={18} h={7} fill={C.ink} opacity={0.85} />
      {[
        [C.violet, 192],
        [C.blue, 202],
      ].map(([fill, y]) => (
        <g key={String(y)}>
          <circle cx="218" cy={Number(y)} r="3.2" fill={String(fill)} />
          <Bar x={227} y={Number(y) - 2.5} w={30} h={5} fill={C.faint} />
        </g>
      ))}
    </Scene>
  );
}

/** Courses - structured catalogue grid with filters. */
export function CoursesArt({ className }: ArtProps) {
  const g = useGrad();
  const cards = [
    { x: 56, y: 96, grad: g.brand, motif: 'play', pct: 0.72 },
    { x: 166, y: 96, grad: g.blue, motif: 'code', pct: 0.4 },
    { x: 56, y: 158, grad: g.teal, motif: 'bars', pct: 0.9 },
    { x: 166, y: 158, grad: g.violet, motif: 'ring', pct: 0.24 },
  ];
  return (
    <Scene label="Course catalogue illustration" className={className}>
      <Defs g={g} />
      <circle
        cx="288"
        cy="206"
        r="44"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <Panel g={g} x={36} y={26} w={248} h={188} r={16} />
      <Bar x={56} y={42} w={70} h={7.5} fill={C.ink} opacity={0.85} />
      <rect x="176" y="38" width="88" height="22" rx="11" fill={C.wash} />
      <circle
        cx="190"
        cy="49"
        r="4.6"
        fill="none"
        stroke={C.faint}
        strokeWidth="1.7"
      />
      <line
        x1="193.5"
        y1="52.5"
        x2="197"
        y2="56"
        stroke={C.faint}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <Bar x={204} y={46.5} w={42} h={5} fill="#cbd5e1" />
      {/* filter pills */}
      {[
        { x: 56, w: 44, active: true },
        { x: 108, w: 52, active: false },
        { x: 168, w: 44, active: false },
        { x: 220, w: 44, active: false },
      ].map(({ x, w, active }) => (
        <g key={x}>
          <rect
            x={x}
            y="68"
            width={w}
            height="19"
            rx="9.5"
            fill={active ? C.violet : C.paper}
            stroke={active ? C.violet : C.line}
          />
          <Bar
            x={x + 11}
            y={75}
            w={w - 22}
            h={5}
            fill={active ? '#fff' : C.faint}
            opacity={active ? 0.95 : 0.85}
          />
        </g>
      ))}
      {cards.map(({ x, y, grad, motif, pct }) => (
        <g key={`${x}-${y}`}>
          <rect
            x={x}
            y={y}
            width="98"
            height="54"
            rx="10"
            fill={C.paper}
            stroke={C.line}
          />
          <path
            d={`M${x} ${y + 10} a10 10 0 0 1 10 -10 h78 a10 10 0 0 1 10 10 v12 h-98 Z`}
            fill={`url(#${grad})`}
          />
          <circle cx={x + 84} cy={y + 6} r="13" fill="#ffffff" opacity="0.14" />
          {motif === 'play' && (
            <path
              d={`M${x + 13} ${y + 6} L${x + 22} ${y + 11} L${x + 13} ${y + 16} Z`}
              fill="#fff"
            />
          )}
          {motif === 'code' && (
            <path
              d={`M${x + 16} ${y + 6} L${x + 10} ${y + 11} L${x + 16} ${y + 16} M${x + 24} ${y + 6} L${x + 30} ${y + 11} L${x + 24} ${y + 16}`}
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {motif === 'bars' &&
            [6, 11, 8].map((h, i) => (
              <rect
                key={i}
                x={x + 11 + i * 7}
                y={y + 17 - h}
                width="4.4"
                height={h}
                rx="1.8"
                fill="#fff"
                opacity={0.65 + i * 0.16}
              />
            ))}
          {motif === 'ring' && (
            <circle
              cx={x + 17}
              cy={y + 11}
              r="6.5"
              fill="none"
              stroke="#fff"
              strokeWidth="2.6"
              strokeDasharray="30 41"
              strokeLinecap="round"
              transform={`rotate(-90 ${x + 17} ${y + 11})`}
            />
          )}
          <Bar x={x + 10} y={y + 29} w={56} h={6} fill={C.ink} opacity={0.8} />
          <rect
            x={x + 10}
            y={y + 42}
            width="62"
            height="4.5"
            rx="2.25"
            fill={C.wash}
          />
          <rect
            x={x + 10}
            y={y + 42}
            width={62 * pct}
            height="4.5"
            rx="2.25"
            fill={C.violet}
            opacity="0.85"
          />
          <circle cx={x + 86} cy={y + 44} r="3" fill={C.tealMid} />
        </g>
      ))}
    </Scene>
  );
}

/** Certificate - minimal document, concentric seal, verification chip. */
export function CertificateArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Certificate illustration" className={className}>
      <Defs g={g} />
      <circle
        cx="160"
        cy="118"
        r="102"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.2"
        strokeDasharray="2 7"
      />
      <rect
        x="24"
        y="176"
        width="62"
        height="48"
        fill={`url(#${g.dots})`}
        opacity="0.75"
      />
      <Panel g={g} x={54} y={46} w={212} h={146} r={12} />
      <rect
        x="66"
        y="58"
        width="188"
        height="122"
        rx="8"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
      />
      <rect
        x="142"
        y="72"
        width="36"
        height="4"
        rx="2"
        fill={`url(#${g.brand})`}
      />
      <Bar x={118} y={86} w={84} h={8} fill={C.ink} opacity={0.85} />
      <Bar x={102} y={103} w={116} h={5.5} fill={C.faint} opacity={0.85} />
      <Bar x={130} y={116} w={60} h={9} fill={C.violet} opacity={0.9} />
      <Bar x={112} y={133} w={96} h={5.5} fill={C.line} />
      <Bar x={84} y={160} w={44} h={5} fill="#cbd5e1" />
      <line
        x1="84"
        y1="172"
        x2="128"
        y2="172"
        stroke={C.line}
        strokeWidth="1.4"
      />
      <Bar x={192} y={160} w={44} h={5} fill="#cbd5e1" />
      <line
        x1="192"
        y1="172"
        x2="236"
        y2="172"
        stroke={C.line}
        strokeWidth="1.4"
      />
      {/* seal overlapping the lower edge */}
      <circle cx="160" cy="192" r="25" fill={C.paper} stroke={C.line} />
      <circle
        cx="160"
        cy="192"
        r="20"
        fill="none"
        stroke={`url(#${g.amber})`}
        strokeWidth="2.2"
      />
      <circle cx="160" cy="192" r="14.5" fill={C.amberSoft} opacity="0.8" />
      <Check cx={160} cy={192} s={6.5} stroke={C.amber} width={2.8} />
      {/* verification chip */}
      <Panel g={g} x={208} y={22} w={98} h={36} r={11} />
      <path
        d="M228 31 l8 3 v6 c0 6 -3.4 9.6 -8 11 c-4.6 -1.4 -8 -5 -8 -11 v-6 Z"
        fill={C.violetSoft}
      />
      <Check cx={228} cy={41} s={4} stroke={C.violet} width={2} />
      <Bar x={244} y={34} w={46} h={6} fill={C.ink} opacity={0.82} />
      <Bar x={244} y={45} w={32} h={5} fill={C.faint} />
    </Scene>
  );
}

/** Students - cohort initials grid with per-learner progress. */
export function StudentsArt({ className }: ArtProps) {
  const g = useGrad();
  const tiles = [
    { x: 56, y: 76, t: 'AK', bg: C.violetSoft, fg: C.violetDeep, pct: 0.84 },
    { x: 128, y: 76, t: 'RS', bg: C.blueSoft, fg: '#1d4ed8', pct: 0.62 },
    { x: 200, y: 76, t: 'MP', bg: C.tealSoft, fg: C.teal, pct: 0.95 },
    { x: 56, y: 140, t: 'JT', bg: C.bluePale, fg: C.blue, pct: 0.48 },
    { x: 128, y: 140, t: 'SN', bg: C.amberSoft, fg: C.amber, pct: 0.71 },
    { x: 200, y: 140, t: '+9', bg: C.wash, fg: C.slate, pct: 0.3 },
  ];
  return (
    <Scene label="Students illustration" className={className}>
      <Defs g={g} />
      <rect
        x="252"
        y="16"
        width="56"
        height="42"
        fill={`url(#${g.dots})`}
        opacity="0.8"
      />
      <Panel g={g} x={36} y={30} w={248} h={180} r={16} />
      <Bar x={56} y={47} w={72} h={7.5} fill={C.ink} opacity={0.85} />
      <Bar x={56} y={60} w={44} h={5.5} fill={C.faint} />
      <rect
        x="216"
        y="44"
        width="48"
        height="20"
        rx="10"
        fill={C.tealSoft}
        opacity="0.8"
      />
      <circle cx="228" cy="54" r="3.2" fill={C.teal} />
      <Bar x={236} y={51.5} w={18} h={5} fill={C.teal} />
      <path
        d="M88 102 L160 102 L232 102 M88 166 L160 166 L232 166 M88 102 L88 166 M232 102 L232 166"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.2"
        strokeDasharray="3 5"
      />
      {tiles.map(({ x, y, t, bg, fg, pct }) => (
        <g key={`${x}-${y}`}>
          <rect
            x={x}
            y={y}
            width="64"
            height="54"
            rx="11"
            fill={C.paper}
            stroke={C.line}
          />
          <Initials cx={x + 20} cy={y + 19} r={11} text={t} bg={bg} fg={fg} />
          <Bar
            x={x + 37}
            y={y + 13}
            w={18}
            h={5.5}
            fill={C.ink}
            opacity={0.75}
          />
          <Bar x={x + 37} y={y + 22} w={13} h={4.5} fill={C.faint} />
          <rect
            x={x + 10}
            y={y + 40}
            width="44"
            height="4.5"
            rx="2.25"
            fill={C.wash}
          />
          <rect
            x={x + 10}
            y={y + 40}
            width={44 * pct}
            height="4.5"
            rx="2.25"
            fill={pct > 0.9 ? C.tealMid : C.violet}
            opacity="0.85"
          />
        </g>
      ))}
    </Scene>
  );
}

/** Reports - bar chart with trend line and a KPI rail. */
export function ReportsArt({ className }: ArtProps) {
  const g = useGrad();
  const bars = [
    { x: 62, h: 42, fill: '#c4b5fd' },
    { x: 92, h: 64, fill: C.violetMid },
    { x: 122, h: 52, fill: '#93c5fd' },
    { x: 152, h: 82, fill: C.violet },
    { x: 182, h: 68, fill: C.blue },
  ];
  return (
    <Scene label="Reports illustration" className={className}>
      <Defs g={g} />
      <circle
        cx="34"
        cy="40"
        r="36"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <Panel g={g} x={36} y={30} w={248} h={180} r={16} />
      <Bar x={56} y={47} w={76} h={7.5} fill={C.ink} opacity={0.85} />
      <Bar x={56} y={60} w={46} h={5.5} fill={C.faint} />
      <circle cx="196" cy="53" r="3.4" fill={C.violet} />
      <Bar x={204} y={50.5} w={24} h={5} fill={C.faint} />
      <circle cx="238" cy="53" r="3.4" fill={C.tealMid} />
      <Bar x={246} y={50.5} w={18} h={5} fill={C.faint} />
      {[92, 116, 140].map((y) => (
        <line
          key={y}
          x1="56"
          y1={y}
          x2="208"
          y2={y}
          stroke={C.wash}
          strokeWidth="1.4"
        />
      ))}
      {bars.map(({ x, h, fill }) => (
        <g key={x}>
          <rect x={x} y={164 - h} width="20" height={h} rx="5" fill={fill} />
          <Bar x={x + 4} y={172} w={12} h={4.5} fill={C.line} />
        </g>
      ))}
      <polyline
        points="72,128 102,108 132,118 162,88 192,100"
        fill="none"
        stroke={C.teal}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[
        [72, 128],
        [132, 118],
        [192, 100],
      ].map(([cx, cy]) => (
        <circle
          key={cx}
          cx={cx}
          cy={cy}
          r="3.8"
          fill="#fff"
          stroke={C.teal}
          strokeWidth="2.3"
        />
      ))}
      <line
        x1="56"
        y1="164"
        x2="208"
        y2="164"
        stroke={C.line}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* KPI rail */}
      <line
        x1="220"
        y1="76"
        x2="220"
        y2="196"
        stroke={C.wash}
        strokeWidth="1.6"
      />
      {[
        { y: 84, accent: C.violet },
        { y: 124, accent: C.blue },
        { y: 164, accent: C.tealMid },
      ].map(({ y, accent }) => (
        <g key={y}>
          <rect x="232" y={y} width="4" height="26" rx="2" fill={accent} />
          <Bar x={244} y={y + 2} w={24} h={7} fill={C.ink} opacity={0.85} />
          <Bar x={244} y={y + 14} w={18} h={5} fill={C.faint} />
        </g>
      ))}
      <Bar x={56} y={192} w={96} h={5.5} fill={C.line} />
      <Bar x={164} y={192} w={44} h={5.5} fill={C.wash} />
    </Scene>
  );
}

/** Settings - profile row, segmented control, toggles and a slider. */
export function SettingsArt({ className }: ArtProps) {
  const g = useGrad();
  const toggles = [
    { y: 132, on: true },
    { y: 160, on: false },
  ];
  return (
    <Scene label="Settings illustration" className={className}>
      <Defs g={g} />
      <rect
        x="22"
        y="28"
        width="62"
        height="48"
        fill={`url(#${g.dots})`}
        opacity="0.8"
      />
      <circle
        cx="282"
        cy="200"
        r="44"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <Panel g={g} x={56} y={26} w={208} h={188} r={16} />
      <Initials
        cx={88}
        cy={56}
        r={16}
        text="KR"
        bg={C.violetSoft}
        fg={C.violetDeep}
      />
      <Bar x={114} y={46} w={66} h={7} fill={C.ink} opacity={0.85} />
      <Bar x={114} y={59} w={44} h={5.5} fill={C.faint} />
      <rect
        x="208"
        y="46"
        width="38"
        height="20"
        rx="10"
        fill={C.paper}
        stroke={C.line}
      />
      <Bar x={219} y={53.5} w={16} h={5} fill={C.slate} />
      <line
        x1="76"
        y1="84"
        x2="244"
        y2="84"
        stroke={C.wash}
        strokeWidth="1.6"
      />
      {/* segmented control */}
      <rect x="76" y="94" width="168" height="26" rx="9" fill={C.wash} />
      <rect
        x="79"
        y="97"
        width="54"
        height="20"
        rx="7"
        fill={C.paper}
        stroke={C.line}
      />
      {[92, 148, 204].map((x, i) => (
        <Bar
          key={x}
          x={x}
          y={104.5}
          w={28}
          h={5.5}
          fill={i === 0 ? C.violetDeep : C.faint}
          opacity={i === 0 ? 0.9 : 0.85}
        />
      ))}
      {toggles.map(({ y, on }) => (
        <g key={y}>
          <Bar x={76} y={y} w={72} h={6.5} fill={C.ink} opacity={0.78} />
          <Bar x={76} y={y + 11} w={48} h={5} fill={C.faint} opacity={0.85} />
          <rect
            x="204"
            y={y - 2}
            width="40"
            height="22"
            rx="11"
            fill={on ? C.violet : C.line}
          />
          <circle cx={on ? 233 : 215} cy={y + 9} r="8" fill="#fff" />
        </g>
      ))}
      {/* slider row */}
      <Bar x={76} y={190} w={56} h={6.5} fill={C.ink} opacity={0.78} />
      <rect x="150" y="192" width="94" height="5" rx="2.5" fill={C.wash} />
      <rect
        x="150"
        y="192"
        width="58"
        height="5"
        rx="2.5"
        fill={`url(#${g.brand})`}
      />
      <circle
        cx="208"
        cy="194.5"
        r="8"
        fill="#fff"
        stroke={C.violet}
        strokeWidth="2.6"
      />
    </Scene>
  );
}

/** Notes - annotated document with a margin comment card. */
export function NotesArt({ className }: ArtProps) {
  const g = useGrad();
  return (
    <Scene label="Notes illustration" className={className}>
      <Defs g={g} />
      <rect
        x="18"
        y="168"
        width="62"
        height="48"
        fill={`url(#${g.dots})`}
        opacity="0.8"
      />
      <circle
        cx="286"
        cy="40"
        r="40"
        fill="none"
        stroke={C.violetLine}
        strokeWidth="1.3"
        strokeDasharray="2 7"
      />
      <Panel g={g} x={66} y={26} w={152} h={188} r={12} />
      <path d="M188 26 h18 l-9 22 l-9 -22 Z" fill={C.violet} opacity="0.9" />
      <line
        x1="92"
        y1="26"
        x2="92"
        y2="214"
        stroke={C.violetLine}
        strokeWidth="1.4"
      />
      <Bar x={106} y={44} w={62} h={8} fill={C.ink} opacity={0.85} />
      <Bar x={106} y={59} w={38} h={5.5} fill={C.faint} />
      <Bar x={106} y={80} w={92} h={5.5} fill="#cbd5e1" />
      <rect
        x="102"
        y="92"
        width="100"
        height="13"
        rx="4"
        fill={C.amberSoft}
        opacity="0.85"
      />
      <Bar x={106} y={96} w={84} h={5.5} fill={C.amber} opacity={0.75} />
      <Bar x={106} y={114} w={76} h={5.5} fill={C.line} />
      {[
        { y: 134, done: true },
        { y: 156, done: true },
        { y: 178, done: false },
      ].map(({ y, done }) => (
        <g key={y}>
          <rect
            x="106"
            y={y}
            width="13"
            height="13"
            rx="4"
            fill={done ? C.violet : C.paper}
            stroke={done ? C.violet : '#cbd5e1'}
            strokeWidth="1.6"
          />
          {done && <Check cx={112.5} cy={y + 6.5} s={3.6} width={1.9} />}
          <Bar
            x={128}
            y={y + 4}
            w={done ? 58 : 44}
            h={5.5}
            fill={done ? C.slate : '#cbd5e1'}
            opacity={done ? 0.85 : 1}
          />
        </g>
      ))}
      {/* margin comment */}
      <Panel g={g} x={196} y={92} w={96} h={84} r={12} />
      <Initials
        cx={216}
        cy={114}
        r={11}
        text="MP"
        bg={C.tealSoft}
        fg={C.teal}
      />
      <Bar x={234} y={107} w={40} h={6} fill={C.ink} opacity={0.8} />
      <Bar x={234} y={118} w={26} h={5} fill={C.faint} />
      <Bar x={210} y={136} w={68} h={5.5} fill="#cbd5e1" />
      <Bar x={210} y={147} w={50} h={5.5} fill={C.line} />
      <rect x="210" y="158" width="40" height="14" rx="7" fill={C.violetSoft} />
      <Bar x={220} y={162.5} w={20} h={5} fill={C.violetDeep} opacity={0.85} />
    </Scene>
  );
}
