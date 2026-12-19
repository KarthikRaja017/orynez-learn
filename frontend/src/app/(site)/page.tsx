'use client';

/* ============================================================
   Orynez homepage — design preview v3 (owner approval).
   Editorial studio style language: oversized typography,
   numbered sections, sticky stacking showcase, parallax
   throughout. Original Orynez implementation and copy.
   Light premium base, violet primary, real pricing only,
   no invented stats or testimonials.
   ============================================================ */

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import '@/site/styles/HomeIndustrial.css';
import { IxHero, IxMotion } from '@/site/components/industrial';

/* ---------- Original SVG icon system (consistent 2px stroke) ---------- */
type IconProps = { color: string; size?: number };
const stroke = (color: string) => ({
  fill: 'none', stroke: color, strokeWidth: 2,
  strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
});
const IconQueue = ({ color, size = 26 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke(color)} aria-hidden="true">
    <path d="M4 21v-2a4 4 0 0 1 4-4h2" /><circle cx="9" cy="7" r="3.2" />
    <path d="M15.5 11.5 18 9l2.5 2.5" /><path d="M18 9v7" /><path d="M13.5 21h7" />
  </svg>
);
const IconLearn = ({ color, size = 26 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke(color)} aria-hidden="true">
    <path d="M12 4 2.5 8.5 12 13l9.5-4.5L12 4Z" /><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /><path d="M21.5 8.5V15" />
  </svg>
);
const IconBuilding = ({ color, size = 26 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke(color)} aria-hidden="true">
    <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" /><path d="M16 9h3a1 1 0 0 1 1 1v11" />
    <path d="M2.5 21h19" /><path d="M8 7h2M8 11h2M8 15h2" />
  </svg>
);
const IconSalon = ({ color, size = 26 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke(color)} aria-hidden="true">
    <circle cx="6" cy="6" r="2.6" /><circle cx="6" cy="18" r="2.6" />
    <path d="M8.2 7.8 20 19.5" /><path d="M8.2 16.2 20 4.5" />
  </svg>
);
const IconBasket = ({ color, size = 26 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke(color)} aria-hidden="true">
    <path d="M4 9h16l-1.6 10.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8L4 9Z" />
    <path d="M8.5 9 12 3.5 15.5 9" /><path d="M9.5 13.5v3M14.5 13.5v3" />
  </svg>
);
const IconTeam = ({ color, size = 26 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke(color)} aria-hidden="true">
    <circle cx="9" cy="8" r="3.2" /><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
    <path d="M16 5.4a3.2 3.2 0 0 1 0 5.9M17.8 15.3c1.7.7 2.9 2.3 3.2 4.7" />
  </svg>
);
const IconCheck = ({ color = '#16a34a', size = 19 }: Partial<IconProps>) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke(color)} aria-hidden="true">
    <circle cx="12" cy="12" r="9.2" fill={`${color}14`} /><path d="m8.2 12.4 2.6 2.6 5-5.4" />
  </svg>
);
const IconArrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" {...stroke('currentColor')} aria-hidden="true">
    <path d="M4 12h15M13.5 6l6 6-6 6" />
  </svg>
);
const IconArrowUpRight = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...stroke('currentColor')} aria-hidden="true">
    <path d="M6 18 18 6M9 6h9v9" />
  </svg>
);

/* ---------- Data (real products & pricing only) ---------- */
const PRODUCTS = [
  { name: 'NahiQ', img: '/site/apps.webp', tag: 'Restaurants', href: '/products/nahiq',
    accent: '#ea580c', soft: '#fff1e6', Icon: IconQueue, price: '₹299', priceNote: '/month onwards',
    desc: 'Pickup-first restaurant discovery and advance ordering for India. Cravings On. Queues Gone. — no delivery logistics, no per-order commission at launch.' },
  { name: 'Orynez Learn', img: '/site/workshop.webp', tag: 'Education', href: '/learn',
    accent: '#7c3aed', soft: '#f1eaff', Icon: IconLearn, price: 'Enquiry', priceNote: 'pricing on enquiry',
    desc: 'Practical tech education with guided video chapters, quizzes, progress tracking, bookmarks and verified certificates. Learn by building.' },
  { name: 'Trivon', img: '/site/industries.webp', tag: 'PG Management', href: '/products/trivon',
    accent: '#d97706', soft: '#fef3e2', Icon: IconBuilding, price: '₹1,499', priceNote: '/month onwards',
    desc: 'Smart PG management for India — QR meal tokens, billing and dues, resident experience, staff, inventory and multi-PG operations in one system.' },
  { name: 'Rivaa', img: '/site/service.webp', tag: 'Salons & Beauty', href: '/products/rivaa',
    accent: '#db2777', soft: '#fdeef6', Icon: IconSalon, price: 'Enquiry', priceNote: 'pricing on enquiry',
    desc: 'A dedicated management platform being built for salons and beauty businesses — appointments, billing, staff and customer care in one place.' },
  { name: 'Orynez Daily', img: '/site/webapp.webp', tag: 'Daily Essentials', href: '/products/orynez-daily',
    accent: '#0d9488', soft: '#e6f7f4', Icon: IconBasket, price: 'Enquiry', priceNote: 'pricing on enquiry',
    desc: 'Recurring subscription orders for vegetables and daily essentials, built for households and partner stores with tenant isolation.' },
  { name: 'Unifloq', img: '/site/web.webp', tag: 'Workforce', href: '/products/unifloq',
    accent: '#2563eb', soft: '#e9f0fe', Icon: IconTeam, price: 'Enquiry', priceNote: 'pricing on enquiry',
    desc: 'Employees, payroll, attendance, projects and team communication in one unified workforce platform for growing teams.' },
];

const PRINCIPLES = [
  { n: '01', accent: '#7c3aed', title: 'Products, not projects',
    desc: 'We build and stand behind our own product family. Every platform is designed as a complete workflow — onboarding, roles, permissions, subscriptions, payments and reports — not a pile of screens.' },
  { n: '02', accent: '#ea580c', title: 'Built for real operations',
    desc: 'Tenant isolation, audit trails and role-based access live in the foundation, so business data stays separated and accountable from day one.' },
  { n: '03', accent: '#0d9488', title: 'Honest, simple pricing',
    desc: 'Clear monthly subscriptions in rupees, priced for Indian small business. NahiQ starts at ₹299/month with no per-order commission at launch — no surprise cuts, ever.' },
];

const JOURNEY = [
  { n: '01', accent: '#7c3aed', title: 'Understand', desc: 'We map your workflow first — roles, billing, and the daily problems actually worth solving.' },
  { n: '02', accent: '#a855f7', title: 'Design', desc: 'Premium, light, easy interfaces your team can use without training manuals.' },
  { n: '03', accent: '#db2777', title: 'Build', desc: 'Complete software with real data flows — not wireframes, not demos.' },
  { n: '04', accent: '#f97316', title: 'Verify', desc: 'Tested end to end — permissions, payments, edge cases — before it reaches your business.' },
  { n: '05', accent: '#0d9488', title: 'Launch & support', desc: 'Onboarding, training and ongoing support from the Chennai team that built it.' },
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
      <polygon points={`${x},${300 - h} ${x + 14},${286 - h} ${x + w + 14},${286 - h} ${x + w},${300 - h}`} fill={roof} />
      <polygon points={`${x + w},${300 - h} ${x + w + 14},${286 - h} ${x + w + 14},${286} ${x + w},300`} fill={roof} opacity=".55" />
      {Array.from({ length: Math.floor(h / 34) }).map((_, r) =>
        Array.from({ length: Math.max(1, Math.floor(w / 26)) }).map((__, col) => (
          <rect key={`${r}-${col}`} x={x + 10 + col * 26} y={312 - h + r * 34} width="13" height="17" rx="3"
            fill={(r + col) % 3 === 0 ? '#fbbf24' : '#ffffff'} opacity={(r + col) % 3 === 0 ? .9 : .75} />
        )))}
    </g>
  );
  return (
    <svg className="ih-pano-svg" viewBox="0 0 1600 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="1390" cy="62" r="40" fill="#fde68a" opacity=".8" />
      <circle cx="1390" cy="62" r="62" fill="#fde68a" opacity=".25" />
      <g fill="#ffffff" opacity=".85">
        <ellipse cx="240" cy="58" rx="86" ry="20" /><ellipse cx="300" cy="46" rx="56" ry="17" />
        <ellipse cx="820" cy="42" rx="96" ry="19" /><ellipse cx="1180" cy="78" rx="70" ry="16" />
      </g>
      {b(30, 92, 150, '#ddd0fb', '#b79df2')}{b(150, 76, 205, '#c9b3f7', '#a37fee')}
      {b(255, 104, 128, '#fde3cf', '#f6b98a')}{b(390, 82, 232, '#b79df2', '#8b5cf6')}
      {b(500, 110, 160, '#cdeee8', '#7fd1c0')}{b(640, 78, 198, '#fbd3e8', '#f08fc0')}
      {b(748, 118, 140, '#d6e4fd', '#93b4f5')}{b(896, 84, 244, '#a37fee', '#7c3aed')}
      {b(1010, 106, 168, '#fde3cf', '#f6b98a')}{b(1146, 80, 214, '#c9b3f7', '#a37fee')}
      {b(1256, 112, 146, '#cdeee8', '#7fd1c0')}{b(1398, 86, 226, '#b79df2', '#8b5cf6')}
      {b(1512, 76, 158, '#fbd3e8', '#f08fc0')}
      <rect x="0" y="298" width="1600" height="22" fill="#e9e1fb" />
      <g fill="#ffffff">{Array.from({ length: 26 }).map((_, i) => (
        <rect key={i} x={18 + i * 62} y="307" width="30" height="4" rx="2" opacity=".8" />))}</g>
    </svg>
  );
}

/* ---------- Numbered editorial section header ---------- */
function SectionHead({ num, label, children, sub }: {
  num: string; label: string; children: React.ReactNode; sub?: string;
}) {
  return (
    <div className="v3-head ih-reveal">
      <div className="v3-head-meta">
        <span className="v3-head-num">({num})</span>
        <span className="v3-head-line" aria-hidden="true" />
        <span className="v3-head-label">{label}</span>
      </div>
      <h2 className="v3-h2">{children}</h2>
      {sub ? <p className="v3-sub">{sub}</p> : null}
    </div>
  );
}

const HERO_AUDIENCES = ['restaurants', 'PG owners', 'salons', 'growing teams', 'learners'];

export default function Home() {
  const stripRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, startX: 0, startScroll: 0, moved: 0 });
  const [audience, setAudience] = useState(0);

  /* Rotating audience word in the hero headline */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(
      () => setAudience((a) => (a + 1) % HERO_AUDIENCES.length), 2400,
    );
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const plx = Array.from(document.querySelectorAll<HTMLElement>('[data-plx]'));
    const imgs = Array.from(document.querySelectorAll<HTMLElement>('[data-plx-img]'));
    const stack = Array.from(document.querySelectorAll<HTMLElement>('.v3-stack-card'));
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
          const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
          el.style.transform = `scale(1.18) translateY(${(-p * 6).toFixed(2)}%)`;
        });
        stack.forEach((card, i) => {
          const next = stack[i + 1];
          if (!next) { card.style.transform = ''; return; }
          const nr = next.getBoundingClientRect();
          const progress = Math.max(0, Math.min(1, (vh - nr.top) / vh));
          card.style.transform = `scale(${(1 - progress * 0.055).toFixed(4)}) translateY(${(-progress * 14).toFixed(1)}px)`;
        });
      }
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('ih-visible'); observer.unobserve(e.target); }
      }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    document.querySelectorAll('.ih-reveal').forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="ih-wrap v3-wrap">
      {/* ================= HERO — shared pattern, home variant ================= */}
      <IxMotion />
      <IxHero
        variant="home"
        num="00"
        ghost="Orynez"
        eyebrow="Orynez · Chennai, India — Tech products & education"
        title={
          <>
            Build.
            <br />
            <span className="ix-outline">Grow.</span>
            <br />
            <span className="ix-grad">Learn.</span>
          </>
        }
        sub={
          <>
            Focused software products made for{' '}
            <span className="v4-rotator" aria-live="off">
              <span key={audience} className="v4-rotator-word">{HERO_AUDIENCES[audience]}</span>
            </span>
            {' '}across India — and the learning to master the technology behind them.
          </>
        }
        marquee={PRODUCTS.map((p) => ({ label: p.name, href: p.href, accent: p.accent }))}
        visual={
          <div className="v5-visual" aria-hidden="true">
            <div className="v5-arch">
              <div className="v5-arch-inner">
                <svg className="v5-scene" viewBox="0 0 560 640" preserveAspectRatio="xMidYMid slice" data-plx-img="">
                  <defs>
                    <linearGradient id="v5-bg" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#f3edff" />
                      <stop offset=".55" stopColor="#fdfbff" />
                      <stop offset="1" stopColor="#fff4e8" />
                    </linearGradient>
                    <linearGradient id="v5-violet" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#8b5cf6" /><stop offset="1" stopColor="#6d28d9" />
                    </linearGradient>
                    <linearGradient id="v5-orange" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#fb923c" /><stop offset="1" stopColor="#ea580c" />
                    </linearGradient>
                    <linearGradient id="v5-teal" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#2dd4bf" /><stop offset="1" stopColor="#0d9488" />
                    </linearGradient>
                    <linearGradient id="v5-chart" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#8b5cf6" stopOpacity=".34" />
                      <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
                    </linearGradient>
                    <pattern id="v5-dots" width="26" height="26" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="2" fill="#7c3aed" opacity=".13" />
                    </pattern>
                    <filter id="v5-shadow" x="-30%" y="-30%" width="160%" height="170%">
                      <feDropShadow dx="0" dy="22" stdDeviation="22" floodColor="#4c1d95" floodOpacity=".20" />
                    </filter>
                  </defs>

                  <rect width="560" height="640" fill="url(#v5-bg)" />
                  <rect width="560" height="640" fill="url(#v5-dots)" />
                  <circle cx="478" cy="96" r="148" fill="#8b5cf6" opacity=".11" />
                  <circle cx="478" cy="96" r="104" fill="none" stroke="#8b5cf6" strokeOpacity=".22" strokeWidth="1.5" strokeDasharray="3 8" />
                  <circle cx="58" cy="556" r="118" fill="#fb923c" opacity=".12" />
                  <circle cx="96" cy="104" r="34" fill="#2dd4bf" opacity=".16" />
                  <g stroke="#7c3aed" strokeWidth="3" strokeLinecap="round" opacity=".5">
                    <path d="M492 268v20M482 278h20" />
                    <path d="M64 300v16M56 308h16" stroke="#ea580c" />
                  </g>
                  <circle cx="512" cy="392" r="6" fill="#f97316" />
                  <circle cx="44" cy="428" r="5" fill="#14b8a6" />

                  <g transform="translate(30 34) scale(.893)"><ellipse cx="280" cy="548" rx="196" ry="20" fill="#4c1d95" opacity=".12" />

                  {/* One clean dashboard — the Orynez ecosystem at work */}
                  <g filter="url(#v5-shadow)">
                    <rect x="66" y="116" width="428" height="412" rx="30" fill="#ffffff" />
                  </g>
                  <circle cx="98" cy="150" r="6" fill="#f87171" />
                  <circle cx="120" cy="150" r="6" fill="#fbbf24" />
                  <circle cx="142" cy="150" r="6" fill="#34d399" />
                  <rect x="168" y="137" width="178" height="26" rx="13" fill="#f3efff" />
                  <text x="186" y="154" fontSize="12.5" fontWeight="700" fill="#7a7694">orynez · your business</text>
                  <circle cx="456" cy="150" r="14" fill="url(#v5-violet)" />
                  <circle cx="456" cy="146" r="4.5" fill="#fff" />
                  <path d="M448 159c1.6-4.4 4.6-6.6 8-6.6s6.4 2.2 8 6.6" fill="#fff" />
                  <line x1="66" y1="182" x2="494" y2="182" stroke="#f0eafc" strokeWidth="1.5" />

                  {/* Sidebar */}
                  <rect x="86" y="202" width="38" height="38" rx="12" fill="url(#v5-violet)" />
                  <path d="M97 221l6 6 12-13" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                  {[
                    { y: 262, c: '#fff1e6', d: '#ea580c' },
                    { y: 310, c: '#f1eaff', d: '#7c3aed' },
                    { y: 358, c: '#e6f7f4', d: '#0d9488' },
                    { y: 406, c: '#fdeef6', d: '#db2777' },
                  ].map(({ y, c, d }) => (
                    <g key={y}>
                      <rect x="86" y={y} width="38" height="38" rx="12" fill={c} />
                      <circle cx="105" cy={y + 19} r="6" fill={d} />
                    </g>
                  ))}
                  <rect x="92" y="472" width="26" height="8" rx="4" fill="#e7e0fa" />
                  <rect x="92" y="488" width="18" height="8" rx="4" fill="#f0eafc" />
                  <line x1="142" y1="202" x2="142" y2="508" stroke="#f0eafc" strokeWidth="1.5" />

                  {/* Main panel */}
                  <text x="162" y="222" fontSize="19" fontWeight="800" fill="#262240">Good morning</text>
                  <rect x="162" y="232" width="132" height="9" rx="4.5" fill="#e7e0fa" />
                  <rect x="404" y="204" width="68" height="28" rx="14" fill="url(#v5-orange)" />
                  <text x="420" y="222" fontSize="12" fontWeight="800" fill="#fff">+ New</text>

                  {[
                    { x: 162, fill: '#fff6ee', bar: 'url(#v5-orange)', label: 'Orders' },
                    { x: 272, fill: '#f5f0ff', bar: 'url(#v5-violet)', label: 'Revenue' },
                    { x: 382, fill: '#ecfdf9', bar: 'url(#v5-teal)', label: 'Customers' },
                  ].map(({ x, fill, bar, label }) => (
                    <g key={label}>
                      <rect x={x} y="256" width="98" height="78" rx="16" fill={fill} />
                      <rect x={x + 14} y="270" width="26" height="8" rx="4" fill={bar} />
                      <text x={x + 14} y="302" fontSize="12.5" fontWeight="700" fill="#5b5678">{label}</text>
                      <rect x={x + 14} y="312" width="52" height="9" rx="4.5" fill="#ddd3f5" />
                    </g>
                  ))}

                  {/* Chart */}
                  <rect x="162" y="348" width="318" height="104" rx="16" fill="#faf8ff" stroke="#eee7fd" />
                  <text x="178" y="372" fontSize="12.5" fontWeight="700" fill="#5b5678">Growth</text>
                  <path d="M178 432 C220 424 238 398 272 402 C306 406 322 378 356 380 C392 382 414 362 464 356 L464 438 L178 438 Z" fill="url(#v5-chart)" />
                  <path d="M178 432 C220 424 238 398 272 402 C306 406 322 378 356 380 C392 382 414 362 464 356"
                    fill="none" stroke="#7c3aed" strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="272" cy="402" r="5" fill="#fff" stroke="#7c3aed" strokeWidth="3" />
                  <circle cx="356" cy="380" r="5" fill="#fff" stroke="#f97316" strokeWidth="3" />
                  <circle cx="464" cy="356" r="5" fill="#fff" stroke="#14b8a6" strokeWidth="3" />

                  {/* Bottom widgets: pickup order + learning */}
                  <rect x="162" y="464" width="186" height="46" rx="14" fill="#fff6ee" />
                  <circle cx="184" cy="487" r="10" fill="url(#v5-orange)" />
                  <path d="M179 487l4 4 7-8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  <text x="202" y="484" fontSize="12.5" fontWeight="800" fill="#262240">NahiQ pickup</text>
                  <text x="202" y="500" fontSize="11" fontWeight="600" fill="#8a86a3">Order ready</text>

                  <rect x="360" y="464" width="120" height="46" rx="14" fill="#f5f0ff" />
                  <circle cx="382" cy="487" r="11" fill="url(#v5-violet)" />
                  <path d="M378 481l10 6-10 6z" fill="#fff" />
                  <text x="400" y="484" fontSize="12.5" fontWeight="800" fill="#262240">Python</text>
                  <rect x="400" y="492" width="62" height="6" rx="3" fill="#e7e0fa" />
                  <rect x="400" y="492" width="40" height="6" rx="3" fill="url(#v5-violet)" />
                  </g>
                </svg>
              </div>
            </div>
            <div className="v5-chip v5-chip-a" data-hplx="-92" data-hmouse="26">
              <span className="v5-chip-inner"><IconCheck /> Plans from ₹299/month</span>
            </div>
            <div className="v5-chip v5-chip-b" data-hplx="-78" data-hmouse="20">
              <span className="v5-chip-inner"><IconLearn color="#7c3aed" size={17} /> Python course · 69 lessons</span>
            </div>
          </div>
        }>
        <div className="ix-cta-row ix-reveal ix-d3">
          <Link href="/products" className="ix-btn ix-btn-primary">Explore Products <IconArrow /></Link>
          <Link href="/learn" className="ix-btn ix-btn-ghost">Start Learning</Link>
        </div>
        <div className="v4-proof ix-reveal ix-d4">
          <span><IconCheck /> 6 focused products</span>
          <span><IconCheck /> Plans from ₹299/month</span>
          <span><IconCheck /> Built &amp; supported in Chennai</span>
        </div>
      </IxHero>

      {/* ================= (01) WHAT WE BUILD ================= */}
      <section className="v3-section">
        <div className="ih-container">
          <SectionHead num="01" label="What we build"
            sub="One family of products, each solving one industry deeply — with subscriptions priced for Indian small and growing businesses.">
            Software for the businesses<br />that <span className="v3-grad">run India.</span>
          </SectionHead>
          <div className="v3-rows">
            {PRODUCTS.map(({ name, tag, href, accent, soft, Icon, price, priceNote }, i) => (
              <Link key={name} href={href} className="v3-row ih-reveal"
                style={{ '--ih-accent': accent, '--ih-soft': soft } as React.CSSProperties}>
                <span className="v3-row-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="v3-row-icon"><Icon color={accent} size={24} /></span>
                <span className="v3-row-name">{name}</span>
                <span className="v3-row-tag">{tag}</span>
                <span className="v3-row-price"><strong>{price}</strong><small>{priceNote}</small></span>
                <span className="v3-row-arrow"><IconArrowUpRight /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= (02) WHY ORYNEZ ================= */}
      <section className="v3-section v3-why">
        <div className="ih-container">
          <SectionHead num="02" label="Why Orynez">
            Built like a product company,<br /><span className="v3-grad">priced for small business.</span>
          </SectionHead>
          <div className="v3-principles">
            {PRINCIPLES.map(({ n, accent, title, desc }, i) => (
              <article key={n} className={`v3-principle ih-reveal ih-d${i + 1}`}
                style={{ '--ih-accent': accent } as React.CSSProperties}>
                <div className="v3-principle-num" data-plx="30">{n}</div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
          <p className="v3-why-note ih-reveal">
            A Chennai-based team you can actually reach — onboarding, training and support
            from the people who built the product.
          </p>
        </div>
      </section>

      {/* ================= (03) SELECTED PRODUCTS — sticky stack ================= */}
      <section className="v3-section">
        <div className="ih-container">
          <SectionHead num="03" label="Selected products"
            sub="Keep scrolling — each product takes the stage.">
            The work, <span className="v3-grad">up close.</span>
          </SectionHead>
          <div className="v3-stack">
            {PRODUCTS.slice(0, 4).map(({ name, tag, href, accent, soft, Icon, img, desc, price, priceNote }, i) => (
              <article key={name} className="v3-stack-card"
                style={{ '--ih-accent': accent, '--ih-soft': soft, top: `calc(92px + ${i * 16}px)`, zIndex: i + 1 } as React.CSSProperties}>
                <div className="v3-stack-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={`${name} — ${tag}`} loading="lazy" data-plx-img="" />
                  <span className="v3-stack-index">{String(i + 1).padStart(2, '0')} / 04</span>
                </div>
                <div className="v3-stack-body">
                  <span className="ih-tag">{tag}</span>
                  <h3><span className="v3-row-icon"><Icon color={accent} size={26} /></span>{name}</h3>
                  <p>{desc}</p>
                  <div className="ih-price"><strong>{price}</strong><span>{priceNote}</span></div>
                  <Link href={href} className="ih-product-link">View product <IconArrow /></Link>
                </div>
              </article>
            ))}
          </div>

          {/* Horizontal ecosystem strip */}
          <div className="v3-strip-head ih-reveal">
            <h3>Drag through the full ecosystem</h3>
            <span>← Drag or scroll →</span>
          </div>
        </div>
        <div className="ih-strip v3-strip" ref={stripRef}
          onPointerDown={(e) => { const el = stripRef.current; if (!el) return;
            drag.current = { down: true, startX: e.clientX, startScroll: el.scrollLeft, moved: 0 };
            el.setPointerCapture(e.pointerId); el.classList.add('ih-dragging'); }}
          onPointerMove={(e) => { const el = stripRef.current; if (!el || !drag.current.down) return;
            const dx = e.clientX - drag.current.startX; drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
            el.scrollLeft = drag.current.startScroll - dx; }}
          onPointerUp={() => { drag.current.down = false; stripRef.current?.classList.remove('ih-dragging'); }}
          onPointerCancel={() => { drag.current.down = false; stripRef.current?.classList.remove('ih-dragging'); }}
          onClickCapture={(e) => { if (drag.current.moved > 6) { e.preventDefault(); e.stopPropagation(); } }}>
          {PRODUCTS.map(({ name, tag, href, accent, soft, Icon, img, price, priceNote }, i) => (
            <article key={name} className="ih-strip-card v3-strip-card"
              style={{ '--ih-accent': accent, '--ih-soft': soft, '--ih-i': i } as React.CSSProperties}>
              <div className="ih-strip-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={`${name} — ${tag}`} loading="lazy" draggable={false} />
                <span className="ih-tag ih-strip-tag">{tag}</span>
              </div>
              <div className="ih-strip-body">
                <div className="ih-strip-title"><span className="ih-eco-icon"><Icon color={accent} size={21} /></span><h3>{name}</h3></div>
                <div className="ih-price"><strong>{price}</strong><span>{priceNote}</span></div>
                <Link href={href} className="ih-product-link">View product <IconArrow /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ================= (04) HOW WE WORK — journey ================= */}
      <section className="v3-section v3-journey-section">
        <div className="ih-container">
          <SectionHead num="04" label="How we work">
            From first conversation<br />to <span className="v3-grad">launched product.</span>
          </SectionHead>
          <div className="v3-journey">
            {JOURNEY.map(({ n, accent, title, desc }, i) => (
              <div key={n} className={`v3-journey-step ih-reveal ih-d${(i % 4) + 1}`}
                style={{ '--ih-accent': accent } as React.CSSProperties}>
                <div className="v3-journey-num" data-plx="36">{n}</div>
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
                <Link key={s.label} href={s.href}>{s.label} <IconArrow /></Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= (05) WE ALSO TEACH ================= */}
      <section className="v3-section ih-learn">
        <div className="ih-container">
          <SectionHead num="05" label="We also teach"
            sub="Guided video courses with chapters, quizzes and verified certificates — taught the practical way, inside a player built for focus.">
            Learn technology by<br /><span className="v3-grad">building real software.</span>
          </SectionHead>
          <div className="ih-learn-grid">
            <div className="ih-reveal">
              <ul className="ih-learn-points">
                <li><IconCheck /><span><strong>Structured chapters</strong> — every course is a guided path, not a pile of videos.</span></li>
                <li><IconCheck /><span><strong>Progress that sticks</strong> — resume playback, named bookmarks and Continue Watching.</span></li>
                <li><IconCheck /><span><strong>Verified certificates</strong> — issued on completion and publicly verifiable.</span></li>
              </ul>
              <div className="ih-cta-row">
                <Link href="/learn" className="ih-btn ih-btn-primary">Explore Orynez Learn <IconArrow /></Link>
                <Link href="/login" className="ih-btn ih-btn-ghost">Student Login</Link>
              </div>
            </div>
            <div className="ih-course ih-reveal ih-d2">
              <div className="ih-course-banner">
                <span>Featured Course · Programming</span>
                <h3>Python Programming — Complete Beginner Course</h3>
                <p>From your first line of code to object-oriented programming.</p>
              </div>
              <div className="ih-course-body">
                <div className="ih-course-meta">
                  <span>10 chapters</span><span>69 video lessons</span>
                  <span>Exercises &amp; quizzes</span><span>Certificate</span>
                </div>
                <ul className="ih-chapters">
                  {CHAPTERS.map((c, i) => (
                    <li key={c.name}>
                      <span className="ih-ch-num">{i + 1}</span>{c.name}
                      <span className="ih-ch-count">{c.count}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/login" className="ih-btn ih-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Login to Start Learning <IconArrow />
                </Link>
              </div>
            </div>
          </div>

          <div className="ih-reveal" style={{ marginTop: 56 }}>
            <Link href="/login" className="ih-video-frame" aria-label="Login to watch Orynez Learn course videos">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/site/workshop.webp" alt="Student learning with Orynez Learn" loading="lazy" data-plx-img="" />
              <span className="ih-video-shade" aria-hidden="true" />
              <span className="ih-video-play" aria-hidden="true">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
              </span>
              <span className="ih-video-caption">
                <strong>Python Programming — Complete Beginner Course</strong>
                <small>Login to watch · 10 chapters · 69 video lessons</small>
              </span>
              <span className="ih-video-chip ih-vchip-a" aria-hidden="true">Resume playback</span>
              <span className="ih-video-chip ih-vchip-b" aria-hidden="true">Bookmarks</span>
              <span className="ih-video-chip ih-vchip-c" aria-hidden="true">Up next in 5s</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="ih-cta v3-cta">
        <div className="ih-container">
          <div className="ih-cta-card ih-reveal">
            <div>
              <span className="v3-cta-meta">(06) — Start here</span>
              <h2>Ready to build, grow or learn with Orynez?</h2>
              <p>
                Tell us about your business or your learning goal — we will recommend
                the right product or service, with honest pricing and no pressure.
              </p>
            </div>
            <div className="ih-cta-row">
              <Link href="/contact" className="ih-btn ih-btn-white">Let&apos;s Talk <IconArrow /></Link>
              <Link href="/products" className="ih-btn ih-btn-outline">See Products</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
