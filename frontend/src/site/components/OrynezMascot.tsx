"use client";
import React, { useEffect, useRef, useState } from 'react';
import { ORYNEZ_MASCOT } from '@/site/mascot-data';

export type MascotActivity =
  | 'run'
  | 'jump'
  | 'wave'
  | 'bounce'
  | 'spin'
  | 'peek'
  | 'point'
  | 'float';

/* Orynez character mascot. Visible on website and Learn screens,
   never in the opening loading intro. Each section gives him a
   different activity, started when he scrolls into view. */
export default function OrynezMascot({
  variant = 'bounce',
  size = 140,
  className = '',
}: {
  variant?: MascotActivity;
  size?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => setInView(e.isIntersecting)),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      className={`ory-mascot ory-mascot-${variant} ${inView ? 'is-in' : ''} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true">
      <span className="ory-mascot-particles">
        {Array.from({ length: 10 }).map((_, i) => (
          <i key={i} style={{ '--p': i } as React.CSSProperties} />
        ))}
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ORYNEZ_MASCOT} alt="" draggable={false} />
      <span className="ory-mascot-shadow" />
    </span>
  );
}
