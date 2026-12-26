"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const SITE = ['/', '/about', '/products', '/contact', '/industries', '/careers', '/privacy', '/terms', '/security', '/services', '/learn/workshops', '/login', '/verify'];
/* Lightweight CSS enhancement hook for Orynez Learn app pages only.
   Intentionally avoids hiding/blurring cards on mount so navigation is instant. */
export default function LmsAnimations() {
  const pathname = usePathname() || '';
  useEffect(() => {
    const isSite =
      pathname === '/learn' ||
      SITE.some((p) => pathname === p || (p !== '/' && pathname.startsWith(p + '/')));
    if (isSite) {
      document.body.classList.remove('lms-anim');
      return;
    }
    document.body.classList.add('lms-anim');
    return () => {
      document.body.classList.remove('lms-anim');
    };
  }, [pathname]);
  return null;
}
