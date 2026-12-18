"use client";

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function ScrollObserver() {
  const pathname = usePathname();
  const [scrollProgress, setScrollProgress] = useState(0);

  // Scroll Progress & Floating Gauge computation
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (currentY / docHeight) * 100 : 0;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollProgress(Math.min(Math.max(progress, 0), 100));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  // Bi-directional Scroll Reveal Observer (Animates IN on scroll down, reverses OUT on scroll back up)
  useEffect(() => {
    const observerCallback: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          entry.target.classList.add('visible');
        } else {
          entry.target.classList.remove('is-visible');
          entry.target.classList.remove('visible');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    });

    const selector = '.reveal-up, .reveal-left, .reveal-right, .reveal-scale, .reveal-curtain, .fade-up, .footer-cta, .footer-dark-modern, .card, .page-hero-subtext';
    
    // Brief timeout to allow DOM mounting after route changes
    const timer = setTimeout(() => {
      const elements = document.querySelectorAll(selector);
      elements.forEach((el) => observer.observe(el));
    }, 80);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [pathname]);

  const circleRadius = 22;
  const circumference = 2 * Math.PI * circleRadius; // ~138.2
  const strokeDashoffset = circumference - (scrollProgress / 100) * circumference;
  const isActive = scrollProgress > 8;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Top Reading Progress Bar */}
      <div className="scroll-progress-container" aria-hidden="true">
        <div
          className="scroll-progress-bar"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Floating Back to Top Button with Circular Gauge */}
      <button
        className={`scroll-to-top-btn ${isActive ? 'is-active' : ''}`}
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        title="Back to top">
        <svg className="scroll-gauge-svg" viewBox="0 0 52 52">
          <defs>
            <linearGradient id="scrollGaugeGradGlobal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <circle className="scroll-gauge-circle-bg" cx="26" cy="26" r={circleRadius} />
          <circle
            className="scroll-gauge-circle-fill"
            cx="26"
            cy="26"
            r={circleRadius}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: strokeDashoffset,
              stroke: 'url(#scrollGaugeGradGlobal)',
            }}
          />
        </svg>
        <svg className="arrow-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="19" x2="12" y2="5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
      </button>
    </>
  );
}
