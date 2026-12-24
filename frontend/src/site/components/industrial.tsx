'use client';

/* ============================================================
   Orynez website - shared INDUSTRIAL design components.
   Homepage v4 language for every website page: editorial
   typography, numbered sections, parallax, 3D tilt, marquee,
   panorama backdrop, CTA band. Original implementation.
   ============================================================ */

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import OrynezMascot from './OrynezMascot';

/* ---------- Motion engine: reveal + parallax + tilt ---------- */
export function IxMotion() {
  useEffect(() => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const revealEls = Array.from(document.querySelectorAll('.ix-reveal'));
    let io: IntersectionObserver | null = null;
    if (reduced) {
      revealEls.forEach((el) => el.classList.add('ix-visible'));
    } else {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('ix-visible');
              io?.unobserve(e.target);
            }
          }),
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
      );
      revealEls.forEach((el) => io?.observe(el));
    }
    if (reduced) return () => io?.disconnect();

    /* Scroll parallax: [data-plx] speed factor, [data-plx-img] inner image.
       Homepage body runs its own engine (.v3-wrap) - skip those elements. */
    const plx = Array.from(
      document.querySelectorAll<HTMLElement>('[data-plx]'),
    ).filter((el) => !el.closest('.v3-wrap'));
    const plxImg = Array.from(
      document.querySelectorAll<HTMLElement>('[data-plx-img]'),
    ).filter((el) => !el.closest('.v3-wrap'));

    /* ---- HERO parallax engine (shared pattern, clearly perceptible) ----
       Layers carry data-hplx = px travelled over the hero's scroll-out.
       Background/panorama/ghost drift DOWN (slow, stay behind), copy and
       visual move UP faster and copy fades - strong depth separation.
       data-hmouse = px of mouse-parallax depth (fine pointers only). */
    const heroes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-hero]'),
    );
    const heroState = heroes.map((hero) => ({
      hero,
      layers: Array.from(hero.querySelectorAll<HTMLElement>('[data-hplx]')),
      mx: 0,
      my: 0,
      tx: 0,
      ty: 0,
    }));
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const heroCleanups: Array<() => void> = [];
    if (finePointer) {
      heroState.forEach((st) => {
        const move = (ev: MouseEvent) => {
          const r = st.hero.getBoundingClientRect();
          st.tx = (ev.clientX - r.left) / r.width - 0.5;
          st.ty = (ev.clientY - r.top) / r.height - 0.5;
        };
        const leave = () => {
          st.tx = 0;
          st.ty = 0;
        };
        st.hero.addEventListener('mousemove', move);
        st.hero.addEventListener('mouseleave', leave);
        heroCleanups.push(() => {
          st.hero.removeEventListener('mousemove', move);
          st.hero.removeEventListener('mouseleave', leave);
        });
      });
    }
    let heroRaf = 0;
    const heroLoop = () => {
      heroRaf = 0;
      let settling = false;
      heroState.forEach((st) => {
        st.mx += (st.tx - st.mx) * 0.08;
        st.my += (st.ty - st.my) * 0.08;
        if (Math.abs(st.tx - st.mx) > 0.001 || Math.abs(st.ty - st.my) > 0.001)
          settling = true;
        const r = st.hero.getBoundingClientRect();
        if (r.bottom < -60 || r.top > window.innerHeight + 60) return;
        const progress = Math.max(
          0,
          Math.min(1, -r.top / Math.max(1, r.height)),
        );
        st.layers.forEach((el) => {
          const factor = parseFloat(el.dataset.hplx || '0');
          const depth = parseFloat(el.dataset.hmouse || '0');
          const x = st.mx * depth * 2;
          const y = progress * factor + st.my * depth * 2;
          const scale = el.dataset.hscale ? 1 + progress * 0.24 : 1;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          if (el.dataset.hfade)
            el.style.opacity = String(Math.max(0, 1 - progress * 1.15));
        });
      });
      if (settling) heroRaf = requestAnimationFrame(heroLoop);
    };
    const heroKick = () => {
      if (!heroRaf) heroRaf = requestAnimationFrame(heroLoop);
    };
    heroKick();
    window.addEventListener('scroll', heroKick, { passive: true });
    window.addEventListener('resize', heroKick);
    if (finePointer)
      window.addEventListener('mousemove', heroKick, { passive: true });
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      plx.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const speed = parseFloat(el.dataset.plx || '0.08');
        const offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = `translateY(${offset.toFixed(1)}px)`;
      });
      plxImg.forEach((wrap) => {
        const img = wrap.querySelector('img');
        if (!img) return;
        const r = wrap.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const progress = (r.top + r.height / 2 - vh / 2) / vh;
        (img as HTMLElement).style.transform =
          `scale(1.24) translateY(${(progress * -52).toFixed(1)}px)`;
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    /* 3D tilt on [data-tilt] (fine pointers only) */
    const cleanups: Array<() => void> = [];
    if (window.matchMedia('(pointer: fine)').matches) {
      document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
        const move = (ev: MouseEvent) => {
          const r = el.getBoundingClientRect();
          const x = (ev.clientX - r.left) / r.width - 0.5;
          const y = (ev.clientY - r.top) / r.height - 0.5;
          el.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) translateY(-4px)`;
        };
        const leave = () => {
          el.style.transform = '';
        };
        el.addEventListener('mousemove', move);
        el.addEventListener('mouseleave', leave);
        cleanups.push(() => {
          el.removeEventListener('mousemove', move);
          el.removeEventListener('mouseleave', leave);
        });
      });
    }
    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', heroKick);
      window.removeEventListener('resize', heroKick);
      window.removeEventListener('mousemove', heroKick);
      cancelAnimationFrame(heroRaf);
      heroCleanups.forEach((fn) => fn());
      cleanups.forEach((fn) => fn());
    };
  }, []);
  return null;
}

/* ---------- Panoramic city backdrop (original SVG) ---------- */
export function IxPanorama({ opacity = 0.8 }: { opacity?: number }) {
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
      className="ix-panorama"
      style={{ opacity }}
      viewBox="0 0 1600 320"
      aria-hidden="true">
      <circle cx="1330" cy="70" r="42" fill="#fde68a" opacity=".8" />
      <ellipse cx="240" cy="66" rx="90" ry="22" fill="#ede9fe" />
      <ellipse cx="760" cy="46" rx="110" ry="24" fill="#e0f2fe" opacity=".8" />
      <ellipse cx="1120" cy="92" rx="76" ry="18" fill="#fce7f3" opacity=".8" />
      {b(30, 92, 150, '#ddd6fe', '#a78bfa')}
      {b(150, 76, 210, '#fed7aa', '#fb923c')}
      {b(258, 104, 128, '#ccfbf1', '#2dd4bf')}
      {b(392, 84, 238, '#e9d5ff', '#c084fc')}
      {b(508, 112, 164, '#fbcfe8', '#f472b6')}
      {b(652, 80, 200, '#dbeafe', '#60a5fa')}
      {b(764, 104, 140, '#fef3c7', '#fbbf24')}
      {b(900, 88, 228, '#ddd6fe', '#8b5cf6')}
      {b(1020, 110, 156, '#ccfbf1', '#14b8a6')}
      {b(1162, 82, 206, '#ffe4e6', '#fb7185')}
      {b(1276, 104, 134, '#e0e7ff', '#818cf8')}
      {b(1412, 88, 190, '#fed7aa', '#f97316')}
      <rect x="0" y="298" width="1600" height="22" fill="#ede9fe" />
      <rect x="0" y="298" width="1600" height="4" fill="#ddd6fe" />
    </svg>
  );
}

/* ---------- Common inner-page hero ----------
   One clean pattern for every non-home website page, following the
   Products hero without its image/buttons/chips: numbered eyebrow,
   headline and sub only, centred, with subtle ghost/background
   parallax. Extra props remain accepted for call-site compatibility
   but are intentionally not rendered. */
export function IxHero({
  eyebrow,
  title,
  sub,
  num,
  ghost,
  accent,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  children?: React.ReactNode;
  visual?: React.ReactNode;
  center?: boolean;
  panorama?: boolean;
  num?: string;
  ghost?: string;
  accent?: string;
  variant?: 'home' | 'inner';
  image?: { src: string; alt: string; label?: string };
  marquee?: { label: string; href?: string; accent?: string }[];
  top?: React.ReactNode;
}) {
  return (
    <section
      className="ix-hero ix-hero2 ix-common-hero"
      data-hero
      style={
        accent ? ({ '--ix-accent': accent } as React.CSSProperties) : undefined
      }>
      <div
        className="ix-hero2-bg"
        aria-hidden="true"
        data-hplx="70"
        data-hscale="1">
        <div className="ix-grid-bg" />
      </div>
      <div
        className="ix-orb"
        aria-hidden="true"
        data-hplx="55"
        data-hmouse="10"
        style={{
          width: 380,
          height: 380,
          right: '-90px',
          top: '40px',
          background: `radial-gradient(circle, ${accent ? `${accent}40` : 'rgba(168,85,247,.24)'}, transparent 70%)`,
        }}
      />
      <div
        className="ix-orb"
        aria-hidden="true"
        data-hplx="95"
        data-hmouse="14"
        style={{
          width: 300,
          height: 300,
          left: '-80px',
          bottom: '30px',
          background:
            'radial-gradient(circle, rgba(249,115,22,.20), transparent 70%)',
        }}
      />
      {ghost && (
        <span
          className="ix-hero2-ghost"
          aria-hidden="true"
          data-hplx="110"
          data-hmouse="8">
          {ghost}
        </span>
      )}
      <OrynezMascot variant="wave" size={150} className="ory-mascot-hero" />
      <div className="ix-container ix-hero2-inner">
        <div className="ix-hero-center">
          <div
            className="ix-hero2-copy"
            data-hplx="-75"
            data-hfade="1"
            data-hmouse="4">
            <span
              className="ix-eyebrow ix-hero2-eyebrow hero2-rise"
              style={{ animationDelay: '.05s' }}>
              {eyebrow}
            </span>
            <h1 className="ix-h1 ix-hero2-title hero2-clip">{title}</h1>
            {sub && (
              <p
                className="ix-sub ix-hero2-sub hero2-rise"
                style={{ animationDelay: '.38s' }}>
                {sub}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Numbered section head ---------- */
export function IxHead({
  num,
  label,
  title,
  sub,
  center = false,
}: {
  num: string;
  label: string;
  title: React.ReactNode;
  sub?: string;
  center?: boolean;
}) {
  const activities = ['jump', 'bounce', 'spin', 'peek', 'wave', 'point'] as const;
  const seed = `${num}${label}`.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const activity = activities[seed % activities.length];
  return (
    <div className={`ix-head ix-head-mascot${center ? ' ix-center' : ''} ix-reveal`}>
      <OrynezMascot variant={activity} size={124} className="ory-mascot-section" />
      <span className="ix-secnum">{label}</span>
      <h2 className="ix-h2">{title}</h2>
      {sub && <p className="ix-sub">{sub}</p>}
    </div>
  );
}

/* ---------- Marquee ---------- */
export function IxMarquee({
  items,
}: {
  items: { label: string; href?: string; accent?: string }[];
}) {
  const row = [...items, ...items];
  return (
    <div className="ix-marquee" aria-hidden="false">
      <div className="ix-marquee-track">
        {row.map((it, i) => {
          const inner = (
            <>
              <span
                className="ix-marquee-star"
                style={{ '--ix-accent': it.accent } as React.CSSProperties}>
                ✦
              </span>
              {it.label}
            </>
          );
          return it.href ? (
            <Link key={i} href={it.href} className="ix-marquee-item">
              {inner}
            </Link>
          ) : (
            <span key={i} className="ix-marquee-item">
              {inner}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- CTA band ---------- */
export function IxCTA({
  title,
  sub,
  primaryLabel = "Let's Talk",
  primaryHref = '/contact',
  secondaryLabel,
  secondaryHref,
}: {
  title: React.ReactNode;
  sub: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}) {
  return (
    <section className="ix-section-sm">
      <div className="ix-container">
        <div className="ix-cta-band ix-reveal">
          <div
            className="ix-cta-ring"
            aria-hidden="true"
            style={{ width: 340, height: 340, right: -110, top: -150 }}
          />
          <div
            className="ix-cta-ring"
            aria-hidden="true"
            style={{ width: 260, height: 260, left: -90, bottom: -140 }}
          />
          <OrynezMascot variant="point" size={150} className="ory-mascot-cta" />
          <h2>{title}</h2>
          <p>{sub}</p>
          <div className="ix-cta-row">
            <Link href={primaryHref} className="ix-btn ix-btn-light">
              {primaryLabel} →
            </Link>
            {secondaryLabel && secondaryHref && (
              <Link
                href={secondaryHref}
                className="ix-btn"
                style={{
                  background: 'rgba(255,255,255,.14)',
                  color: '#fff',
                  border: '1.5px solid rgba(255,255,255,.4)',
                }}>
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
export function IxFaq({ items }: { items: { q: string; a: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const onToggle = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const current = e.currentTarget;
    if (!current.open || !ref.current) return;
    ref.current.querySelectorAll('details[open]').forEach((d) => {
      if (d !== current) (d as HTMLDetailsElement).open = false;
    });
  };
  return (
    <div className="ix-faq ix-reveal" ref={ref}>
      <OrynezMascot variant="peek" size={130} className="ory-mascot-faq" />
      {items.map((f) => (
        <details key={f.q} onToggle={onToggle}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ---------- Browser frame visual ---------- */
export function IxFrame({
  src,
  alt,
  label,
  chips,
}: {
  src: string;
  alt: string;
  label: string;
  chips?: { title: string; sub?: string; style: React.CSSProperties }[];
}) {
  return (
    <div className="ix-hero2-frame-wrap" style={{ position: 'relative' }}>
      <div className="ix-frame" data-tilt>
        <div className="ix-frame-bar" aria-hidden="true">
          <i style={{ background: '#f87171' }} />
          <i style={{ background: '#fbbf24' }} />
          <i style={{ background: '#34d399' }} />
          <span>{label}</span>
        </div>
        <div className="ix-plx-img" data-plx-img>
          <img src={src} alt={alt} loading="eager" />
        </div>
      </div>
      {chips?.map((c) => (
        <div key={c.title} className="ix-float-chip" style={c.style}>
          <span>
            {c.title}
            {c.sub && <small>{c.sub}</small>}
          </span>
        </div>
      ))}
    </div>
  );
}
