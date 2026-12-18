"use client";

import React, { useEffect, useState, useRef } from 'react';

export default function PageLoader() {
  const [stage, setStage] = useState<'loading' | 'animating' | 'complete'>('loading');
  const [logoStyle, setLogoStyle] = useState<React.CSSProperties>({});
  const logoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // Stage 1: Display centered spinning loader on light fog blur background
    const timer = setTimeout(() => {
      // Stage 2: Trigger transition from center to header logo position
      const headerLogo = document.querySelector('.logomark');
      
      if (headerLogo) {
        const rect = headerLogo.getBoundingClientRect();
        setLogoStyle({
          position: 'fixed',
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          transform: 'translate(0, 0) scale(1) rotate(0deg)',
          transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
          filter: 'drop-shadow(0 0 0px transparent)',
        });
      } else {
        // Fallback coordinates matching Navbar.css if headerLogo isn't ready
        setLogoStyle({
          position: 'fixed',
          left: '110px',
          top: '14px',
          width: '80px',
          height: '80px',
          transform: 'translate(0, 0) scale(1) rotate(0deg)',
          transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        });
      }

      setStage('animating');

      // Stage 3: Complete transition and remove loader overlay
      const unmountTimer = setTimeout(() => {
        setStage('complete');
      }, 820);

      return () => clearTimeout(unmountTimer);
    }, 1000); // Duration of initial spinning display

    return () => clearTimeout(timer);
  }, []);

  if (stage === 'complete') return null;

  return (
    <div className={`page-loader-overlay light-mode ${stage === 'animating' ? 'fade-out-bg' : ''}`}>
      {/* Fog Blur Background Layer */}
      <div className="fog-blur-backdrop" />
      <div className="loader-light-ambient-glow" />

      {/* Floating Morphing Logo */}
      <img
        ref={logoRef}
        src="/site/logo-header.png"
        alt="Orynez Loader Logo"
        className={`morphing-logo-img ${stage === 'loading' ? 'is-spinning' : 'is-animating-to-header'}`}
        style={stage === 'animating' ? logoStyle : undefined}
      />
    </div>
  );
}
