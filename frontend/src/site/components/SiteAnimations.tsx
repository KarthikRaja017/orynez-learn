"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/* Global Pixelint-style animation layer for every website page.
   Original implementation: masked hero rise is in CSS, this adds
   scroll reveal with stagger and parallax shards. The 3D logo
   mascot stays minimal: opening intro plus one small hero mark. */
export default function SiteAnimations() {
  const pathname = usePathname();
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const legal = ['/privacy', '/terms', '/security'].includes(pathname || '');
    const main = document.querySelector('.orynez-site main');
    if (!main) return;
    const cleanups: Array<() => void> = [];
    const timer = setTimeout(() => {
      const sections = Array.from(main.querySelectorAll<HTMLElement>('section'));
      sections.forEach((sec, si) => {
        if (sec.dataset.animDone) return;
        sec.dataset.animDone = '1';
        sec.classList.add('ory-anim-section');
        if (legal) sec.classList.add('ory-anim-subtle');
        /* parallax shards */
        if (!reduced && si > 0) {
          const shard = document.createElement('span');
          shard.className = `ory-shard ${si % 2 ? 'ory-shard-l' : 'ory-shard-r'}`;
          shard.setAttribute('aria-hidden', 'true');
          shard.dataset.animPlx = String(si % 2 ? -36 : 36);
          sec.appendChild(shard);
          cleanups.push(() => shard.remove());
        }
        /* stagger reveal for cards and blocks */
        const items = sec.querySelectorAll<HTMLElement>(
          ':scope .ix-card, :scope [class*="card"], :scope .ix-faq-item, :scope li',
        );
        const seen = new Set<Element>();
        let idx = 0;
        items.forEach((el) => {
          if (seen.has(el) || el.closest('.ix-marquee')) return;
          seen.add(el);
          if (!el.classList.contains('ix-reveal') && !el.classList.contains('ory-stagger')) {
            el.classList.add('ory-stagger');
            el.style.setProperty('--ory-delay', `${Math.min(idx % 6, 5) * 90}ms`);
            idx += 1;
          }
        });
      });
      /* reveal observer */
      const targets = Array.from(main.querySelectorAll('.ory-stagger'));
      if (reduced) {
        targets.forEach((el) => el.classList.add('ory-in'));
      } else {
        const io = new IntersectionObserver(
          (es) => es.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add('ory-in'); io.unobserve(e.target); }
          }),
          { threshold: 0.12, rootMargin: '0px 0px -30px 0px' },
        );
        targets.forEach((el) => io.observe(el));
        cleanups.push(() => io.disconnect());
      }
      /* parallax */
      if (!reduced) {
        let raf = 0;
        const loop = () => {
          raf = 0;
          main.querySelectorAll<HTMLElement>('[data-anim-plx]').forEach((el) => {
            const r = el.parentElement?.getBoundingClientRect();
            if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
            const p = (window.innerHeight - r.top) / (window.innerHeight + r.height) - 0.5;
            const f = parseFloat(el.dataset.animPlx || '0');
            el.style.translate = `0 ${(p * f).toFixed(1)}px`;
          });
        };
        const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
        kick();
        window.addEventListener('scroll', kick, { passive: true });
        cleanups.push(() => { window.removeEventListener('scroll', kick); if (raf) cancelAnimationFrame(raf); });
      }
    }, 60);
    return () => { clearTimeout(timer); cleanups.forEach((c) => c()); };
  }, [pathname]);
  return null;
}
