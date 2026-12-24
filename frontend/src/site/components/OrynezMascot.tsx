import React from 'react';
import { ORYNEZ_MASCOT } from '@/site/mascot-data';

/* Orynez character mascot. Used minimally: opening intro, one small
   hero corner, FAQ peek, footer CTA and Learn empty states. */
export default function OrynezMascot({
  variant = 'float',
  size = 88,
  className = '',
}: {
  variant?: 'float';
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`ory-mascot ory-mascot-${variant} ${className}`}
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
