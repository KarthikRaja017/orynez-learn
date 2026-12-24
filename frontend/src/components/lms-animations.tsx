"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ORYNEZ_MASCOT } from '@/site/mascot-data';

const SITE = ['/', '/about', '/products', '/contact', '/industries', '/careers', '/privacy', '/terms', '/security', '/services', '/learn/workshops'];
/* Animation layer for ORYNEZ LEARN app only: entrance stagger,
   scroll reveal, hover lift via CSS, mascot character visible
   on login, dashboard and every Learn app screen. */
export default function LmsAnimations() {
  const pathname = usePathname() || '';
  useEffect(() => {
    if (SITE.some((p) => pathname === p || (p !== '/' && pathname.startsWith(p + '/')))) return;
    if (pathname === '/learn') return; /* website Learn page */
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cleanups: Array<() => void> = [];
    const timer = setTimeout(() => {
      document.body.classList.add('lms-anim');
      /* masked headline rise */
      document.querySelectorAll('h1').forEach((h) => h.classList.add('lms-mask-rise'));
      /* stagger cards */
      const cards = document.querySelectorAll<HTMLElement>(
        '.card-hover, main [class*="rounded-2xl"][class*="border"], main li',
      );
      let i = 0;
      cards.forEach((el) => {
        if (el.closest('header, nav, aside')) return;
        el.classList.add('lms-stagger');
        el.style.setProperty('--lms-delay', `${Math.min(i % 8, 7) * 70}ms`);
        i += 1;
      });
      const targets = Array.from(document.querySelectorAll('.lms-stagger'));
      if (reduced) targets.forEach((el) => el.classList.add('lms-in'));
      else {
        const io = new IntersectionObserver((es) => es.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('lms-in'); io.unobserve(e.target); }
        }), { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
        targets.forEach((el) => io.observe(el));
        cleanups.push(() => io.disconnect());
      }
      /* mascot: clearly visible on every Learn screen */
      const host = document.querySelector('main') || document.querySelector('section') || document.body;
      if (host && !document.querySelector('.lms-mascot')) {
        const m = document.createElement('span');
        m.className = 'lms-mascot';
        m.setAttribute('aria-hidden', 'true');
        m.innerHTML = '<span class="lms-mascot-particles">' +
          Array.from({ length: 8 }, (_, k) => `<i style="--p:${k}"></i>`).join('') +
          `</span><img src="${ORYNEZ_MASCOT}" alt="" draggable="false" />`;
        host.appendChild(m);
        cleanups.push(() => m.remove());
      }
    }, 50);
    return () => { clearTimeout(timer); cleanups.forEach((c) => c()); document.body.classList.remove('lms-anim'); };
  }, [pathname]);
  return null;
}
