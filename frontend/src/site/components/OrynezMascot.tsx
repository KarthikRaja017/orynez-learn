import React from 'react';
import { ORYNEZ_LOGO_3D } from '@/site/logo3d-data';

/* Original Orynez mascot: the glossy 3D logo mark as a character.
   Floats, peeks, rotates and assembles from particles. */
export default function OrynezMascot({
  variant = 'peek-right',
  size = 120,
}: {
  variant?: 'peek-right' | 'peek-left' | 'float' | 'assemble';
  size?: number;
}) {
  return (
    <span
      className={`ory-mascot ory-mascot-${variant}`}
      style={{ width: size, height: size }}
      aria-hidden="true">
      <span className="ory-mascot-particles">
        {Array.from({ length: 10 }).map((_, i) => (
          <i key={i} style={{ '--p': i } as React.CSSProperties} />
        ))}
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ORYNEZ_LOGO_3D} alt="" draggable={false} />
      <span className="ory-mascot-shadow" />
    </span>
  );
}
