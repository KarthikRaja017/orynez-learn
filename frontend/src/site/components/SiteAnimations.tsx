"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/* Global Pixelint-style animation layer for every website page.
   Original implementation: masked hero rise is in CSS, this adds
   scroll reveal with stagger and parallax shards. The 3D logo
   mascot character is visible on screens, not in loading. */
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
        /* depth orb: blurred backdrop mass drifting at a slower,
           opposite rate to the shard, so layers separate in 3D.
           Skipped on legal pages and in sections whose sticky or
           fixed descendants keep them out of the perspective. */
        if (!reduced && !legal && si > 0
          && !sec.querySelector('.v3-stack-card, .legal-sidebar, .mobile-sticky-cta, .legal-modal-overlay')) {
          const orb = document.createElement('span');
          orb.className = `ory-depth-orb ${si % 2 ? 'ory-depth-orb-r' : 'ory-depth-orb-l'}`;
          orb.setAttribute('aria-hidden', 'true');
          orb.dataset.animPlx = String(si % 2 ? 58 : -58);
          sec.prepend(orb);
          cleanups.push(() => orb.remove());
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
      /* pointer tilt on cards and product media, with glare.
         Desktop fine pointers only, off for reduced motion and
         legal pages. Elements already tilted by the industrial
         motion engine ([data-tilt]) and the sticky showcase
         stack keep their own behaviour and are excluded, as are
         nested cards (outermost only) and marquee items. */
      if (!reduced && !legal && window.matchMedia('(pointer: fine)').matches) {
        const TILT = '.ix-card, [class*="card"], .ix-showcase-media, .ix-frame';
        const candidates = Array.from(main.querySelectorAll<HTMLElement>(TILT)).filter((el) => {
          if (el.hasAttribute('data-tilt')) return false;
          if (el.classList.contains('v3-stack-card')) return false;
          if (el.classList.contains('ix-prose-card')) return false;
          if (el.classList.contains('legal-modal-card')) return false;
          if (el.closest('.ix-marquee')) return false;
          const parentCard = el.parentElement?.closest(TILT);
          if (parentCard && main.contains(parentCard)) return false;
          const r = el.getBoundingClientRect();
          return r.width >= 160 && r.height >= 80;
        });
        candidates.forEach((el) => {
          el.classList.add('ory-tilt');
          const glare = document.createElement('span');
          glare.className = 'ory-glare';
          glare.setAttribute('aria-hidden', 'true');
          el.appendChild(glare);
          let raf = 0;
          let lastX = 0;
          let lastY = 0;
          const apply = () => {
            raf = 0;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const x = (lastX - r.left) / r.width - 0.5;
            const y = (lastY - r.top) / r.height - 0.5;
            /* cap the angle by width so wide bands stay subtle
               and nothing pushes past the viewport edge */
            const max = r.width > 900 ? 2.5 : r.width > 600 ? 4 : 6;
            el.style.setProperty('--ory-ry', `${(x * 2 * max).toFixed(2)}deg`);
            el.style.setProperty('--ory-rx', `${(-y * 2 * max).toFixed(2)}deg`);
            el.style.setProperty('--ory-gx', `${((x + 0.5) * 100).toFixed(1)}%`);
            el.style.setProperty('--ory-gy', `${((y + 0.5) * 100).toFixed(1)}%`);
            el.style.setProperty('--ory-go', '1');
          };
          const entered = () => {
            /* wait out the scroll entrance before taking over
               the transform, so the reveal is never cut short */
            if (el.classList.contains('ory-stagger') && !el.classList.contains('ory-in')) return false;
            if (el.classList.contains('ix-reveal') && !el.classList.contains('ix-visible')) return false;
            el.classList.add('ory-tilt-live');
            return true;
          };
          const onMove = (ev: PointerEvent) => {
            if (ev.pointerType === 'touch') return;
            if (!el.classList.contains('ory-tilt-live') && !entered()) return;
            lastX = ev.clientX;
            lastY = ev.clientY;
            if (!raf) raf = requestAnimationFrame(apply);
          };
          const onLeave = () => {
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            el.style.setProperty('--ory-rx', '0deg');
            el.style.setProperty('--ory-ry', '0deg');
            el.style.setProperty('--ory-go', '0');
          };
          el.addEventListener('pointermove', onMove, { passive: true });
          el.addEventListener('pointerleave', onLeave);
          cleanups.push(() => {
            el.removeEventListener('pointermove', onMove);
            el.removeEventListener('pointerleave', onLeave);
            if (raf) cancelAnimationFrame(raf);
            glare.remove();
            el.classList.remove('ory-tilt', 'ory-tilt-live');
            ['--ory-rx', '--ory-ry', '--ory-gx', '--ory-gy', '--ory-go']
              .forEach((v) => el.style.removeProperty(v));
          });
        });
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
