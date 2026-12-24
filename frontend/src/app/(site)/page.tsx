'use client';

/* ============================================================
   Orynez homepage - design preview v3 (owner approval).
   Editorial studio style language: oversized typography,
   numbered sections, sticky stacking showcase, parallax
   throughout. Original Orynez implementation and copy.
   Light premium base, violet primary,
   no invented stats or testimonials.
   ============================================================ */

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import '@/site/styles/HomeIndustrial.css';
import { IxMotion } from '@/site/components/industrial';
import dynamic from 'next/dynamic';
const ThreeCharacter = dynamic(() => import('@/components/ThreeCharacter'), { ssr: false });
import { ORYNEZ_LOGO_3D } from '@/site/logo3d-data';
import { NAHIQ_IMAGE, ORYNEZ_LEARN_IMAGE, TRIVON_IMAGE, RIVAA_IMAGE, UNIFLOQ_IMAGE } from '@/site/product-images-data';

/* ---------- Original SVG icon system (consistent 2px stroke) ---------- */
type IconProps = { color: string; size?: number };
const stroke = (color: string) => ({
  fill: 'none',
  stroke: color,
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});
const IconQueue = ({ color, size = 26 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    {...stroke(color)}
    aria-hidden="true">
    <path d="M4 21v-2a4 4 0 0 1 4-4h2" />
    <circle cx="9" cy="7" r="3.2" />
    <path d="M15.5 11.5 18 9l2.5 2.5" />
    <path d="M18 9v7" />
    <path d="M13.5 21h7" />
  </svg>
);
const IconLearn = ({ color, size = 26 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    {...stroke(color)}
    aria-hidden="true">
    <path d="M12 4 2.5 8.5 12 13l9.5-4.5L12 4Z" />
    <path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
    <path d="M21.5 8.5V15" />
  </svg>
);
const IconBuilding = ({ color, size = 26 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    {...stroke(color)}
    aria-hidden="true">
    <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
    <path d="M16 9h3a1 1 0 0 1 1 1v11" />
    <path d="M2.5 21h19" />
    <path d="M8 7h2M8 11h2M8 15h2" />
  </svg>
);
const IconSalon = ({ color, size = 26 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    {...stroke(color)}
    aria-hidden="true">
    <circle cx="6" cy="6" r="2.6" />
    <circle cx="6" cy="18" r="2.6" />
    <path d="M8.2 7.8 20 19.5" />
    <path d="M8.2 16.2 20 4.5" />
  </svg>
);
const IconBasket = ({ color, size = 26 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    {...stroke(color)}
    aria-hidden="true">
    <path d="M4 9h16l-1.6 10.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8L4 9Z" />
    <path d="M8.5 9 12 3.5 15.5 9" />
    <path d="M9.5 13.5v3M14.5 13.5v3" />
  </svg>
);
const IconTeam = ({ color, size = 26 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    {...stroke(color)}
    aria-hidden="true">
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
    <path d="M16 5.4a3.2 3.2 0 0 1 0 5.9M17.8 15.3c1.7.7 2.9 2.3 3.2 4.7" />
  </svg>
);
const IconCheck = ({ color = '#16a34a', size = 19 }: Partial<IconProps>) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    {...stroke(color)}
    aria-hidden="true">
    <circle cx="12" cy="12" r="9.2" fill={`${color}14`} />
    <path d="m8.2 12.4 2.6 2.6 5-5.4" />
  </svg>
);
const IconArrow = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    {...stroke('currentColor')}
    aria-hidden="true">
    <path d="M4 12h15M13.5 6l6 6-6 6" />
  </svg>
);
const IconArrowUpRight = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    {...stroke('currentColor')}
    aria-hidden="true">
    <path d="M6 18 18 6M9 6h9v9" />
  </svg>
);

/* ---------- Data (real products only) ---------- */
/** Contact link that preselects the product and intent (subject
 *  prefills the message on the contact form). */
const contactHref = (product: string, intent: string) =>
  `/contact?type=Product Inquiry&product=${encodeURIComponent(product)}&subject=${encodeURIComponent(intent)}`;

const PRODUCTS = [
  {
    name: 'NahiQ',
    img: NAHIQ_IMAGE,
    tag: 'Restaurants',
    href: '/products/nahiq',
    accent: '#ea580c',
    soft: '#fff1e6',
    Icon: IconQueue,
    desc: 'Pickup-first restaurant discovery and advance ordering for India. Cravings On. Queues Gone. - no delivery logistics, no per-order commission at launch.',
    status: 'Launching soon',
    alt: 'NahiQ product banner for pickup-first restaurant discovery and advance ordering',
    ctas: [
      { label: 'Join launch list', href: contactHref('NahiQ', 'Join the NahiQ launch list') },
      { label: 'Become a restaurant partner', href: contactHref('NahiQ', 'Become a NahiQ restaurant partner') },
    ],
  },
  {
    name: 'Orynez Learn',
    img: ORYNEZ_LEARN_IMAGE,
    tag: 'Education',
    href: '/learn',
    accent: '#7c3aed',
    soft: '#f1eaff',
    Icon: IconLearn,
    desc: 'Practical tech education with guided video chapters, quizzes, progress tracking, bookmarks and verified certificates. Learn by building.',
    status: 'Live platform',
    alt: 'Orynez Learn product banner for guided video courses with quizzes and certificates',
    ctas: [
      { label: 'Explore course', href: '/learn' },
      { label: 'Request access', href: contactHref('Orynez Learn', 'Request access to Orynez Learn') },
    ],
  },
  {
    name: 'Trivon',
    img: TRIVON_IMAGE,
    tag: 'PG Management',
    href: '/products/trivon',
    accent: '#d97706',
    soft: '#fef3e2',
    Icon: IconBuilding,
    desc: 'Smart PG (paying guest) management for India - QR meal tokens, billing and dues, resident experience, staff and multi-PG operations in one system.',
    status: 'Launching soon',
    alt: 'Trivon product banner for PG (paying guest) meals, billing and resident management',
    ctas: [
      { label: 'Join early access', href: contactHref('Trivon', 'Join Trivon early access') },
    ],
  },
  {
    name: 'Rivaa',
    img: RIVAA_IMAGE,
    tag: 'Salons & Beauty',
    href: '/products/rivaa',
    accent: '#db2777',
    soft: '#fdeef6',
    Icon: IconSalon,
    desc: 'A dedicated management platform being built for salons and beauty businesses - appointments, billing, staff and customer care in one place.',
    status: 'In development / early access',
    alt: 'Rivaa product banner for salon appointments, clients, staff and billing',
    ctas: [
      { label: 'Register interest', href: contactHref('Rivaa', 'Register interest in Rivaa') },
    ],
  },
  {
    name: 'Unifloq',
    img: UNIFLOQ_IMAGE,
    tag: 'Workforce',
    href: '/products/unifloq',
    accent: '#2563eb',
    soft: '#e9f0fe',
    Icon: IconTeam,
    desc: 'Employees, payroll, attendance, projects and team communication in one unified workforce platform for growing teams.',
    status: 'Active platform',
    alt: 'Unifloq product banner for employee management, payroll, projects and team chat',
    ctas: [
      { label: 'Book a demo', href: contactHref('Unifloq', 'Book a Unifloq demo') },
    ],
  },
];

const PRINCIPLES = [
  {
    n: '01',
    accent: '#7c3aed',
    title: 'Product thinking. Custom execution.',
    desc: 'We apply product thinking to our own platforms and custom client work alike: complete workflows - onboarding, roles, permissions, subscriptions, payments and reports - scoped to the business, not a pile of screens.',
  },
  {
    n: '02',
    accent: '#ea580c',
    title: 'Built for real operations',
    desc: 'Tenant isolation, audit trails and role-based access live in the foundation, so business data stays separated and accountable from day one.',
  },
  {
    n: '03',
    accent: '#0d9488',
    title: 'Support after launch',
    desc: 'Onboarding, training and support continue after go-live, from the same team that built the product.',
  },
];

const JOURNEY = [
  {
    n: '01',
    accent: '#7c3aed',
    title: 'Understand',
    desc: 'We map your workflow first - roles, billing, and the daily problems actually worth solving.',
  },
  {
    n: '02',
    accent: '#a855f7',
    title: 'Design',
    desc: 'Premium, light interfaces designed to be easy for your team to learn and use daily.',
  },
  {
    n: '03',
    accent: '#db2777',
    title: 'Build',
    desc: 'Complete software with real data flows - not wireframes, not demos.',
  },
  {
    n: '04',
    accent: '#f97316',
    title: 'Verify',
    desc: 'Checked across key flows - permissions, payments and edge cases - before release to your business.',
  },
  {
    n: '05',
    accent: '#0d9488',
    title: 'Launch & support',
    desc: 'Onboarding, training and ongoing support from the Chennai team that built it.',
  },
];

const CHAPTERS = [
  { name: 'Introduction & Installing Python', count: 'Chapters 1–2' },
  { name: 'Variables, Numbers & Strings', count: 'Chapters 3–5' },
  { name: 'Logic, Data Structures & Loops', count: 'Chapters 6–8' },
  { name: 'Functions & Object-Oriented Programming', count: 'Chapters 9–10' },
];

const SERVICES = [
  { label: 'Website development', href: '/services/website-development' },
  { label: 'Web & software applications', href: '/services/web-applications' },
  { label: 'Digital marketing', href: '/services/digital-marketing' },
  { label: 'Orynez Learn', href: '/learn' },
];

/* ---------- Panoramic city illustration (original SVG, from v2) ---------- */
function PanoramaScene() {
  const b = (x: number, w: number, h: number, c: string, roof: string) => (
    <g key={`${x}-${h}`}>
      <rect x={x} y={300 - h} width={w} height={h} rx="6" fill={c} />
      <polygon
        points={`${x},${300 - h} ${x + 14},${286 - h} ${x + w + 14},${286 - h} ${x + w},${300 - h}`}
        fill={roof}
      />
      <polygon
        points={`${x + w},${300 - h} ${x + w + 14},${286 - h} ${x + w + 14},${286} ${x + w},300`}
        fill={roof}
        opacity=".55"
      />
      {Array.from({ length: Math.floor(h / 34) }).map((_, r) =>
        Array.from({ length: Math.max(1, Math.floor(w / 26)) }).map(
          (__, col) => (
            <rect
              key={`${r}-${col}`}
              x={x + 10 + col * 26}
              y={312 - h + r * 34}
              width="13"
              height="17"
              rx="3"
              fill={(r + col) % 3 === 0 ? '#fbbf24' : '#ffffff'}
              opacity={(r + col) % 3 === 0 ? 0.9 : 0.75}
            />
          ),
        ),
      )}
    </g>
  );
  return (
    <svg
      className="ih-pano-svg"
      viewBox="0 0 1600 320"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true">
      <circle cx="1390" cy="62" r="40" fill="#fde68a" opacity=".8" />
      <circle cx="1390" cy="62" r="62" fill="#fde68a" opacity=".25" />
      <g fill="#ffffff" opacity=".85">
        <ellipse cx="240" cy="58" rx="86" ry="20" />
        <ellipse cx="300" cy="46" rx="56" ry="17" />
        <ellipse cx="820" cy="42" rx="96" ry="19" />
        <ellipse cx="1180" cy="78" rx="70" ry="16" />
      </g>
      {b(30, 92, 150, '#ddd0fb', '#b79df2')}
      {b(150, 76, 205, '#c9b3f7', '#a37fee')}
      {b(255, 104, 128, '#fde3cf', '#f6b98a')}
      {b(390, 82, 232, '#b79df2', '#8b5cf6')}
      {b(500, 110, 160, '#cdeee8', '#7fd1c0')}
      {b(640, 78, 198, '#fbd3e8', '#f08fc0')}
      {b(748, 118, 140, '#d6e4fd', '#93b4f5')}
      {b(896, 84, 244, '#a37fee', '#7c3aed')}
      {b(1010, 106, 168, '#fde3cf', '#f6b98a')}
      {b(1146, 80, 214, '#c9b3f7', '#a37fee')}
      {b(1256, 112, 146, '#cdeee8', '#7fd1c0')}
      {b(1398, 86, 226, '#b79df2', '#8b5cf6')}
      {b(1512, 76, 158, '#fbd3e8', '#f08fc0')}
      <rect x="0" y="298" width="1600" height="22" fill="#e9e1fb" />
      <g fill="#ffffff">
        {Array.from({ length: 26 }).map((_, i) => (
          <rect
            key={i}
            x={18 + i * 62}
            y="307"
            width="30"
            height="4"
            rx="2"
            opacity=".8"
          />
        ))}
      </g>
    </svg>
  );
}

/* ---------- Numbered editorial section header ---------- */
function SectionHead({
  num,
  label,
  children,
  sub,
}: {
  num: string;
  label: string;
  children: React.ReactNode;
  sub?: string;
}) {
  return (
    <div className="v3-head ih-reveal">
      <div className="v3-head-meta">
        <span className="v3-head-line" aria-hidden="true" />
        <span className="v3-head-label">{label}</span>
      </div>
      <h2 className="v3-h2">{children}</h2>
      {sub ? <p className="v3-sub">{sub}</p> : null}
    </div>
  );
}

/* ---------- Orynez mark: separate realistic 3D element ----------
   Photorealistic glossy violet glass render of the real logo mark,
   background removed to transparency (logo3d-data.ts). Composed
   layer by layer with soft studio key light, rim glow, particles, glass
   light sweep - no orbit circles, balls or diamonds, no placed
   image box. Rotates slowly like a loader; a periodic light sweep
   (brightened copy masked to the mark's own pixels) crosses it. */
const OrynezMark = ({ sweep = false }: { sweep?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={ORYNEZ_LOGO_3D}
    alt={sweep ? '' : 'Orynez logo'}
    aria-hidden={sweep || undefined}
    className={sweep ? 'v8-mark-img v8-mark-sweep' : 'v8-mark-img'}
    draggable={false}
  />
);

/* Floating light particles - deterministic positions/sizes/depths.
   Two depth groups drift at different parallax rates; each particle
   twinkles and rises slowly. Pure light, no rings or circles. */
const PARTICLES = [
  { x: 8, y: 18, s: 8.5, d: 0, t: 7 },
  { x: 16, y: 62, s: 6.8, d: 1.4, t: 8.5 },
  { x: 24, y: 30, s: 5.1, d: 2.6, t: 6.5 },
  { x: 31, y: 78, s: 8.5, d: 0.8, t: 9 },
  { x: 42, y: 12, s: 6.0, d: 3.4, t: 7.5 },
  { x: 55, y: 86, s: 6.8, d: 1.9, t: 8 },
  { x: 63, y: 16, s: 8.5, d: 0.4, t: 6.8 },
  { x: 71, y: 70, s: 5.1, d: 2.2, t: 9.4 },
  { x: 79, y: 34, s: 7.6, d: 3, t: 7.2 },
  { x: 87, y: 58, s: 6.0, d: 1.1, t: 8.8 },
  { x: 93, y: 22, s: 8.5, d: 2.9, t: 7.8 },
  { x: 48, y: 44, s: 5.1, d: 4.1, t: 6.2 },
  { x: 12, y: 42, s: 5.1, d: 3.8, t: 9.8 },
  { x: 90, y: 82, s: 6.8, d: 0.6, t: 7.6 },
  { x: 36, y: 52, s: 4.4, d: 4.6, t: 8.2 },
  { x: 67, y: 48, s: 4.8, d: 1.6, t: 6.6 },
];
const Particles = ({ from, to }: { from: number; to: number }) => (
  <>
    {PARTICLES.slice(from, to).map((pt, i) => (
      <span
        key={i}
        className="v8-particle"
        style={{
          left: `${pt.x}%`,
          top: `${pt.y}%`,
          width: pt.s,
          height: pt.s,
          animationDelay: `${pt.d}s`,
          animationDuration: `${pt.t}s`,
        }}
      />
    ))}
  </>
);

/* ---------- (02) Why Orynez - constellation ----------
   Left: all five words of the name - Origin, Reach, Your Network, Empower, Zenith.
   Right: separate elements in the hero's language - the 3D logo
   mark at the centre, product chips drifting slowly around it as
   a constellation (subtle connecting light lines, NO visible
   ring), particles, step-coloured glow.
   Steps auto-cycle: each beat highlights the next step and
   pulses the next product chip. */
const WHY_STEPS = [
  {
    n: '01',
    accent: '#7c3aed',
    title: 'Origin',
    desc: 'We start from your business problem, not a template. Roles, billing, permissions and the daily workflow are mapped before a single screen is designed.',
  },
  {
    n: '02',
    accent: '#ea580c',
    title: 'Reach',
    desc: 'Products, services and learning connect. A restaurant, a paying guest (PG) property, a salon or a student - each gets software shaped to its operation.',
  },
  {
    n: '03',
    accent: '#2563eb',
    title: 'Your Network',
    desc: 'Owners, staff, customers and students work in one system, with role-based access scoped to what each role needs.',
  },
  {
    n: '04',
    accent: '#db2777',
    title: 'Empower',
    desc: 'Training, onboarding and clear dashboards help your team take control from day one.',
  },
  {
    n: '05',
    accent: '#0d9488',
    title: 'Zenith',
    desc: 'Launch is not the finish line. Support, training and improvements continue after go-live.',
  },
];
const ORBIT_NODES = [
  {
    name: 'NahiQ',
    tag: 'Restaurants',
    accent: '#ea580c',
    soft: '#fff1e6',
    Icon: IconQueue,
    angle: -90,
  },
  {
    name: 'Orynez Learn',
    tag: 'Education',
    accent: '#7c3aed',
    soft: '#f1eaff',
    Icon: IconLearn,
    angle: 0,
  },
  {
    name: 'Trivon',
    tag: 'PG Management',
    accent: '#d97706',
    soft: '#fef3e2',
    Icon: IconBuilding,
    angle: 90,
  },
  {
    name: 'Rivaa',
    tag: 'Salons & Beauty',
    accent: '#db2777',
    soft: '#fdeef6',
    Icon: IconSalon,
    angle: 180,
  },
];

function WhyOrynez() {
  const [beat, setBeat] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const activeStep = beat % WHY_STEPS.length;
  const activeNode = beat % ORBIT_NODES.length;
  /* Carousel window: exactly 3 rows visible at the original
     3-step height; the track slides so the active step stays
     centred (clamped at both ends), auto-scrolling 1→5→1. */
  const windowOffset = Math.min(
    Math.max(activeStep - 1, 0),
    WHY_STEPS.length - 3,
  );

  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  /* One beat every 2.8s while on screen; hovering a step resets
     the beat, so step highlight, progress bar and node pulse
     always stay in sync. */
  useEffect(() => {
    if (!visible || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setBeat((b) => b + 1), 2800);
    return () => clearTimeout(timer);
  }, [visible, beat, paused]);

  const onMouseMove = (e: React.MouseEvent) => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = stage.getBoundingClientRect();
    stage.style.setProperty(
      '--wx',
      (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3),
    );
    stage.style.setProperty(
      '--wy',
      (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3),
    );
  };

  return (
    <div className="wo-grid" ref={sectionRef}>
      <div className="wo-copy ih-reveal">
        <h2 className="v3-h2">
          Why <span className="v3-grad">Orynez?</span>
        </h2>
        <p className="wo-intro">
          Our name is the journey - Origin, Reach, Your Network, Empower,
          Zenith. One Chennai team building products, services and learning that
          work as one system.
        </p>
        <div
          className="wo-steps"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}>
          <div
            className="wo-track"
            style={{
              transform: `translateY(calc(var(--wo-row) * ${-windowOffset}))`,
            }}>
            {WHY_STEPS.map(({ n, accent, title, desc }, i) => (
              <button
                key={n}
                type="button"
                className={`wo-step${i === activeStep ? ' wo-step-active' : ''}`}
                style={{ '--ih-accent': accent } as React.CSSProperties}
                aria-pressed={i === activeStep}
                onMouseEnter={() => setBeat(i)}
                onFocus={() => setBeat(i)}
                onClick={() => setBeat(i)}>
                <span className="wo-step-num">{n}</span>
                <span className="wo-step-body">
                  <span className="wo-step-title">{title}</span>
                  <span className="wo-step-desc">{desc}</span>
                  <span className="wo-step-bar" aria-hidden="true">
                    <i
                      key={i === activeStep ? `run-${beat}` : 'idle'}
                      className={i === activeStep ? 'wo-step-bar-run' : ''}
                    />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="wo-visual ih-reveal ih-d2"
        style={
          { '--wo-glow': WHY_STEPS[activeStep].accent } as React.CSSProperties
        }>
        <div
          className="wo-stage"
          ref={stageRef}
          onMouseMove={onMouseMove}
          onMouseLeave={() => {
            stageRef.current?.style.setProperty('--wx', '0');
            stageRef.current?.style.setProperty('--wy', '0');
          }}>
          <div className="wo-glow" aria-hidden="true" />
          <div className="wo-rays" aria-hidden="true">
            <i />
          </div>
          <div className="wo-parallax">
            <div className="wo-orbit" aria-hidden="true">
              {/* Connecting light lines centre → chips, rotating
                  with the constellation; no ring is drawn. */}
              <svg className="wo-links" viewBox="0 0 100 100" fill="none">
                <defs>
                  <linearGradient id="wo-link-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#c4b5fd" stopOpacity=".18" />
                    <stop offset="55%" stopColor="#a78bfa" stopOpacity=".85" />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity=".9" />
                  </linearGradient>
                </defs>
                <line
                  x1="50"
                  y1="50"
                  x2="50"
                  y2="1"
                  stroke="url(#wo-link-grad)"
                  strokeWidth=".45"
                />
                <line
                  x1="50"
                  y1="50"
                  x2="99"
                  y2="50"
                  stroke="url(#wo-link-grad)"
                  strokeWidth=".45"
                />
                <line
                  x1="50"
                  y1="50"
                  x2="50"
                  y2="99"
                  stroke="url(#wo-link-grad)"
                  strokeWidth=".45"
                />
                <line
                  x1="50"
                  y1="50"
                  x2="1"
                  y2="50"
                  stroke="url(#wo-link-grad)"
                  strokeWidth=".45"
                />
              </svg>
              {ORBIT_NODES.map(
                ({ name, tag, accent, soft, Icon, angle }, i) => (
                  <div
                    key={name}
                    className="wo-node"
                    style={
                      {
                        '--wo-angle': `${angle}deg`,
                        '--ih-accent': accent,
                        '--ih-soft': soft,
                      } as React.CSSProperties
                    }>
                    <div className="wo-chip">
                      <div
                        className={`wo-chip-inner${i === activeNode ? ' wo-chip-active' : ''}`}>
                        <span className="wo-chip-icon">
                          <Icon color={accent} size={20} />
                        </span>
                        <span className="wo-chip-text">
                          <strong>{name}</strong>
                          <small>{tag}</small>
                        </span>
                        <i className="wo-chip-dot" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                ),
              )}
            </div>
            <div className="wo-mark-shadow" aria-hidden="true" />
            <div className="wo-mark">
              <div className="v8-mark-sway">
                <div className="v8-mark-spin">
                  <OrynezMark />
                  <OrynezMark sweep />
                </div>
              </div>
            </div>
            <div className="wo-particles" aria-hidden="true">
              <Particles from={0} to={8} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const stripRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, startX: 0, startScroll: 0, moved: 0 });

  useEffect(() => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const plx = Array.from(
      document.querySelectorAll<HTMLElement>('[data-plx]'),
    );
    const imgs = Array.from(
      document.querySelectorAll<HTMLElement>('[data-plx-img]'),
    );
    const stack = Array.from(
      document.querySelectorAll<HTMLElement>('.v3-stack-card'),
    );
    let raf = 0;
    const update = () => {
      const vh = window.innerHeight;
      if (!reduced) {
        plx.forEach((el) => {
          const r = el.getBoundingClientRect();
          const p = (r.top + r.height / 2 - vh / 2) / vh;
          const speed = parseFloat(el.dataset.plx || '40');
          el.style.transform = `translate3d(0, ${(-p * speed).toFixed(1)}px, 0)`;
        });
        imgs.forEach((el) => {
          const r = (el.parentElement as HTMLElement).getBoundingClientRect();
          const p = Math.max(
            -1,
            Math.min(1, (r.top + r.height / 2 - vh / 2) / vh),
          );
          el.style.transform = `scale(1.18) translateY(${(-p * 6).toFixed(2)}%)`;
        });
        stack.forEach((card, i) => {
          const next = stack[i + 1];
          if (!next) {
            card.style.transform = '';
            return;
          }
          const nr = next.getBoundingClientRect();
          const progress = Math.max(0, Math.min(1, (vh - nr.top) / vh));
          card.style.transform = `scale(${(1 - progress * 0.055).toFixed(4)}) translateY(${(-progress * 14).toFixed(1)}px)`;
        });
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('ih-visible');
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    document
      .querySelectorAll('.ih-reveal')
      .forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="ih-wrap v3-wrap">
      {/* ================= HERO v9 - owner reference =================
          Split hero: copy left, 3D glossy Orynez logo mark right
          (the logo IS the visual) in volumetric light with
          particles - no orbit circles, balls or diamonds - floating
          glass cards, violet wave bottom, strong parallax. */}
      <IxMotion />
      <section className="v8-hero" data-hero>
        <div
          className="v8-hero-bg"
          aria-hidden="true"
          data-hplx="190"
          data-hscale="1"
        />
        {/* Living waves: three seamless layers flowing left → right
            from the left edge, different speeds/opacities. Each SVG is
            200% wide with a 1440-unit repeating crest, translated
            -50% → 0 in a linear loop, so the flow never jumps. */}
        <div className="v8-waves" aria-hidden="true" data-hplx="95">
          <svg
            className="v8-wave-layer v8-wave-back"
            viewBox="0 0 2880 220"
            preserveAspectRatio="none">
            <path
              d="M0,128 C240,58 480,198 720,128 C960,58 1200,198 1440,128 C1680,58 1920,198 2160,128 C2400,58 2640,198 2880,128 L2880,220 L0,220 Z"
              fill="rgba(167,139,250,.38)"
            />
          </svg>
          <svg
            className="v8-wave-layer v8-wave-mid"
            viewBox="0 0 2880 220"
            preserveAspectRatio="none">
            <path
              d="M0,162 C260,102 500,214 720,162 C940,110 1180,214 1440,162 C1700,110 1940,214 2160,162 C2380,110 2620,214 2880,162 L2880,220 L0,220 Z"
              fill="rgba(124,58,237,.44)"
            />
          </svg>
          <svg
            className="v8-wave-layer v8-wave-shine"
            viewBox="0 0 2880 220"
            preserveAspectRatio="none">
            <path
              d="M0,150 C240,84 480,206 720,150 C960,94 1200,206 1440,150 C1680,94 1920,206 2160,150 C2400,94 2640,206 2880,150 L2880,166 C2640,222 2400,110 2160,166 C1920,222 1680,110 1440,166 C1200,222 960,110 720,166 C480,222 240,100 0,166 Z"
              fill="rgba(255,255,255,.38)"
            />
          </svg>
          <svg
            className="v8-wave-layer v8-wave-front"
            viewBox="0 0 2880 220"
            preserveAspectRatio="none">
            <path
              d="M0,192 C300,152 540,224 720,192 C900,160 1140,224 1440,192 C1740,160 1980,224 2160,192 C2340,160 2580,224 2880,192 L2880,220 L0,220 Z"
              fill="rgba(109,40,217,.58)"
            />
          </svg>
        </div>

        <div className="ih-container v8-grid">
          <div
            className="v8-copy"
            data-hplx="-300"
            data-hfade="1"
            data-hmouse="14">
            <span
              className="v8-eyebrow v6-rise"
              style={{ animationDelay: '.05s' }}>
              <span className="v8-spark" aria-hidden="true">
                ✦
              </span>
              Origin • Reach • Your Network • Empower • Zenith
            </span>
            <h1 className="v8-h1 v6-rise" style={{ animationDelay: '.16s' }}>
              <span className="v8-line">
                <span>Software that helps</span>
              </span>
              <span className="v8-line">
                <span>
                  businesses <span className="v8-grad">run better</span>
                  <span className="v8-dot">.</span>
                </span>
              </span>
            </h1>
            <p className="v8-sub v6-rise" style={{ animationDelay: '.3s' }}>
              Chennai-based technology team building custom websites,
              business software, industry-specific products and practical
              technology education.
            </p>
            <div
              className="v8-cta-row v6-rise"
              style={{ animationDelay: '.44s' }}>
              <Link href="/products" className="v8-btn v8-btn-primary">
                Explore Products
                <span className="v8-btn-arrow" aria-hidden="true">
                  <IconArrow />
                </span>
              </Link>
              <Link
                href="/contact?type=Custom Software"
                className="v8-btn v8-btn-ghost">
                Hire Us for a Project
              </Link>
              <Link href="/learn" className="v8-btn v8-btn-ghost">
                Explore Orynez Learn
              </Link>
            </div>
          </div>

          <div
            className="v8-visual v6-rise"
            style={{ animationDelay: '.35s' }}
            data-hplx="-165"
            data-hmouse="26">
            {/* Separate elements, layer by layer - no placed image,
                no orbit circles: studio key light + rim glow, drifting
                particles, logo mark with light sweep, each with its own motion +
                parallax depth. */}
            <div className="v8-stage" data-tilt>
              <div
                className="v8-rays"
                aria-hidden="true"
                data-hplx="-60"
                data-hmouse="10">
                <i />
              </div>
              <div
                className="v8-particles v8-particles-back"
                aria-hidden="true"
                data-hplx="-35"
                data-hmouse="16">
                <Particles from={0} to={8} />
              </div>
              <div className="v8-mark-shadow" aria-hidden="true" />
              <div className="v8-mark" data-hplx="-45" data-hmouse="20">
                <div className="v8-mark-sway">
                  <div className="v8-mark-spin">
                    <OrynezMark />
                    <OrynezMark sweep />
                  </div>
                </div>
              </div>
              <div
                className="v8-particles v8-particles-front"
                aria-hidden="true"
                data-hplx="-110"
                data-hmouse="40">
                <Particles from={8} to={16} />
              </div>
            </div>

            <div
              className="v8-glass v8-glass-a"
              data-hplx="-255"
              data-hmouse="52"
              aria-hidden="true">
              <div className="v8-glass-inner v8-float-a">
                <span className="v8-glass-icon">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
                  </svg>
                </span>
                <span>
                  Build
                  <br />
                  Innovative
                  <br />
                  Solutions
                </span>
                <i className="v8-glass-dot" />
              </div>
            </div>
            <div
              className="v8-glass v8-glass-b"
              data-hplx="-320"
              data-hmouse="64"
              aria-hidden="true">
              <div className="v8-glass-inner v8-float-b">
                <span className="v8-glass-icon">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="#7c3aed"
                    aria-hidden="true">
                    <path d="M12 2.5c3 2 4.8 5.6 4.8 9.6l2.7 2.7-3.6.5c-.7 1.6-1.7 3-3 4.1l-.9 2.1-1-2.1c-1.3-1.1-2.3-2.5-3-4.1l-3.6-.5 2.7-2.7C7.2 8.1 9 4.5 12 2.5Zm0 5.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z" />
                  </svg>
                </span>
                <span>
                  Launch
                  <br />
                  Your Ideas
                </span>
                <i className="v8-glass-dot" />
              </div>
            </div>
            <div
              className="v8-glass v8-glass-c"
              data-hplx="-215"
              data-hmouse="42"
              aria-hidden="true">
              <div className="v8-glass-inner v8-float-c">
                <span className="v8-glass-icon">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="#7c3aed"
                    aria-hidden="true">
                    <rect x="4" y="13" width="3.6" height="7" rx="1" />
                    <rect x="10.2" y="9" width="3.6" height="11" rx="1" />
                    <rect x="16.4" y="5" width="3.6" height="15" rx="1" />
                  </svg>
                </span>
                <span>
                  Grow
                  <br />
                  Together
                </span>
                <i className="v8-glass-dot" />
                <span className="v8-glass-arrow" aria-hidden="true">
                  →
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="v8-cue" data-hplx="-110" data-hfade="1">
          <button
            type="button"
            aria-label="Scroll to explore"
            onClick={() =>
              window.scrollBy({
                top: window.innerHeight * 0.92,
                behavior: window.matchMedia(
                  '(prefers-reduced-motion: reduce)',
                ).matches
                  ? 'auto'
                  : 'smooth',
              })
            }>
            <span className="v8-cue-mouse" aria-hidden="true">
              <span className="v8-cue-dot" />
            </span>
            <span>Scroll to explore</span>
            <span className="v8-cue-line" aria-hidden="true" />
          </button>
        </div>
      </section>

      <div className="px-marquee" aria-hidden="true">
        <div className="px-marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="px-marquee-group">
              {PRODUCTS.map((pr) => (
                <span key={pr.name} className="px-marquee-item">
                  {pr.name} <i style={{ background: pr.accent }} />
                </span>
              ))}
              <span className="px-marquee-item">Websites <i /></span>
              <span className="px-marquee-item">Software <i /></span>
              <span className="px-marquee-item">Orynez Learn <i /></span>
            </span>
          ))}
        </div>
      </div>

      {/* ================= (01) WHAT WE BUILD ================= */}
      <section className="v3-section" id="what-we-build">
        <div className="ih-container">
          <SectionHead
            num="01"
            label="What we build"
            sub="One family of products, each solving one industry deeply for Indian small and growing businesses.">
            Software for the businesses
            <br />
            that <span className="v3-grad">run India.</span>
          </SectionHead>
          <div className="v3-build-grid">
          <div className="v3-rows">
            {PRODUCTS.map(
              (
                { name, tag, href, accent, soft, Icon, status },
                i,
              ) => (
                <Link
                  key={name}
                  href={href}
                  className="v3-row ih-reveal"
                  style={
                    {
                      '--ih-accent': accent,
                      '--ih-soft': soft,
                      transitionDelay: `${i * 0.09}s`,
                    } as React.CSSProperties
                  }>
                  <span className="v3-row-num">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="v3-row-icon">
                    <Icon color={accent} size={24} />
                  </span>
                  <span className="v3-row-name">{name}</span>
                  <span className="v3-row-tag">
                    {tag} · {status}
                  </span>
                  <span className="v3-row-arrow">
                    <IconArrowUpRight />
                  </span>
                </Link>
              ),
            )}
          </div>
          </div>
        </div>
      </section>

      {/* ================= (02) WHY ORYNEZ - Orbit Builder ================= */}
      <section className="v3-section v3-why">
        <div className="ih-container">
          <div className="v3-head-meta ih-reveal">
            <span className="v3-head-line" aria-hidden="true" />
            <span className="v3-head-label">Why Orynez</span>
          </div>
          <WhyOrynez />
          <p className="wo-principles-head ih-reveal">
            Built like a product company,{' '}
            <span className="v3-grad">built for small business.</span>
          </p>
          <div className="v3-principles">
            {PRINCIPLES.map(({ n, accent, title, desc }, i) => (
              <article
                key={n}
                className={`v3-principle ih-reveal ih-d${i + 1}`}
                style={{ '--ih-accent': accent } as React.CSSProperties}>
                <div className="v3-principle-num" data-plx="30">
                  {n}
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
          <p className="v3-why-note ih-reveal">
            A Chennai-based team you can actually reach - onboarding, training
            and support from the people who built the product.
          </p>
        </div>
      </section>

      {/* ================= (03) SELECTED PRODUCTS - sticky stack ================= */}
      <section className="v3-section">
        <div className="ih-container">
          <SectionHead
            num="03"
            label="Selected products"
            sub="Keep scrolling - each product takes the stage.">
            The work, <span className="v3-grad">up close.</span>
          </SectionHead>
          <div className="v3-stack">
            {PRODUCTS.slice(0, 5).map(
              (
                {
                  name,
                  tag,
                  href,
                  accent,
                  soft,
                  Icon,
                  img,
                  desc,
                  status,
                  alt,
                  ctas,
                },
                i,
              ) => (
                <article
                  key={name}
                  className="v3-stack-card"
                  style={
                    {
                      '--ih-accent': accent,
                      '--ih-soft': soft,
                      top: `calc(92px + ${i * 16}px)`,
                      zIndex: i + 1,
                    } as React.CSSProperties
                  }>
                  <div className="v3-stack-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={alt}
                      loading="lazy"
                      width={1200}
                      height={750}
                    />
                    <span className="v3-stack-index">
                      {String(i + 1).padStart(2, '0')} / 05
                    </span>
                  </div>
                  <div className="v3-stack-body">
                    <span className="ih-tag">{tag}</span>{' '}
                    <span className="ih-tag">{status}</span>
                    <h3>
                      <span className="v3-row-icon">
                        <Icon color={accent} size={26} />
                      </span>
                      <Link href={href}>{name}</Link>
                    </h3>
                    <p>{desc}</p>
                    <div className="ih-cta-row">
                      {ctas.map((cta) => (
                        <Link
                          key={cta.label}
                          href={cta.href}
                          className="ih-product-link">
                          {cta.label} <IconArrow />
                        </Link>
                      ))}
                    </div>
                  </div>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ================= (04) HOW WE WORK - journey ================= */}
      <section className="v3-section v3-journey-section">
        <div className="ih-container">
          <SectionHead num="04" label="How we work">
            From first conversation
            <br />
            to <span className="v3-grad">launched product.</span>
          </SectionHead>
          <div className="v3-journey">
            {JOURNEY.map(({ n, accent, title, desc }, i) => (
              <div
                key={n}
                className={`v3-journey-step ih-reveal ih-d${(i % 4) + 1}`}
                style={{ '--ih-accent': accent } as React.CSSProperties}>
                <div className="v3-journey-num" data-plx="36">
                  {n}
                </div>
                <div className="v3-journey-body">
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="v3-services ih-reveal">
            <span className="v3-services-label">Also from the studio</span>
            <div className="v3-services-links">
              {SERVICES.map((s) => (
                <Link key={s.label} href={s.href}>
                  {s.label} <IconArrow />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= (05) WE ALSO TEACH ================= */}
      <section className="v3-section ih-learn">
        <div className="ih-container">
          <SectionHead
            num="05"
            label="We also teach"
            sub="Guided video courses with chapters, quizzes and verified certificates - taught the practical way, inside a player built for focus.">
            Learn technology by
            <br />
            <span className="v3-grad">building real software.</span>
          </SectionHead>
          <div className="ih-learn-grid">
            <div className="ih-reveal">
              <ul className="ih-learn-points">
                <li>
                  <IconCheck />
                  <span>
                    <strong>Structured chapters</strong> - every course is a
                    guided path, not a pile of videos.
                  </span>
                </li>
                <li>
                  <IconCheck />
                  <span>
                    <strong>Progress that sticks</strong> - resume playback,
                    named bookmarks and Continue Watching.
                  </span>
                </li>
                <li>
                  <IconCheck />
                  <span>
                    <strong>Verified certificates</strong> - issued on
                    completion and publicly verifiable.
                  </span>
                </li>
              </ul>
              <div className="ih-cta-row">
                <Link href="/learn" className="ih-btn ih-btn-primary">
                  Explore Orynez Learn <IconArrow />
                </Link>
                <Link href="/login" className="ih-btn ih-btn-ghost">
                  Student Login
                </Link>
              </div>
            </div>
            <div className="ih-reveal ih-d1" aria-hidden="false">
              <ThreeCharacter />
              <p style={{ textAlign: 'center', marginTop: -18, fontWeight: 700, color: '#4c1d95' }}>
                He presses his chest logo and transforms while he teaches.
              </p>
            </div>
            <div className="ih-course ih-reveal ih-d2">
              <div className="ih-course-banner">
                <span>Featured Course · Programming</span>
                <h3>Python Programming - Complete Beginner Course</h3>
                <p>
                  From your first line of code to object-oriented programming.
                </p>
              </div>
              <div className="ih-course-body">
                <div className="ih-course-meta">
                  <span>10 chapters</span>
                  <span>69 video lessons</span>
                  <span>Exercises &amp; quizzes</span>
                  <span>Certificate</span>
                </div>
                <ul className="ih-chapters">
                  {CHAPTERS.map((c, i) => (
                    <li key={c.name}>
                      <span className="ih-ch-num">{i + 1}</span>
                      {c.name}
                      <span className="ih-ch-count">{c.count}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className="ih-btn ih-btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}>
                  Login to Start Learning <IconArrow />
                </Link>
              </div>
            </div>
          </div>

          <div className="ih-reveal" style={{ marginTop: 56 }}>
            <Link
              href="/login"
              className="ih-video-frame"
              aria-label="Login to watch Orynez Learn course videos">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/site/learn-video-thumbnail.webp"
                alt="Orynez Learn Python Programming course video thumbnail"
                loading="lazy"
                data-plx-img=""
              />
              <span className="ih-video-shade" aria-hidden="true" />
              <span className="ih-video-play" aria-hidden="true">
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="currentColor">
                  <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                </svg>
              </span>
              <span className="ih-video-caption">
                <strong>Python Programming - Complete Beginner Course</strong>
                <small>Login to watch · 10 chapters · 69 video lessons</small>
              </span>
              <span className="ih-video-chip ih-vchip-a" aria-hidden="true">
                Resume playback
              </span>
              <span className="ih-video-chip ih-vchip-b" aria-hidden="true">
                Bookmarks
              </span>
              <span className="ih-video-chip ih-vchip-c" aria-hidden="true">
                Up next in 5s
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="ih-cta v3-cta">
        <div className="ih-container">
          <div className="ih-cta-card ih-reveal">
            <div>
              <span className="v3-cta-meta">Start here</span>
              <h2>Ready to build, grow or learn with Orynez?</h2>
              <p>
                Tell us about your business or your learning goal - we will
                recommend the right product or service, with clear next steps and
                no pressure.
              </p>
            </div>
            <div className="ih-cta-row">
              <Link
                href="/contact?type=Custom Software"
                className="ih-btn ih-btn-white">
                Hire Us for a Project <IconArrow />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
