'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LEARN_LOGIN_URL } from '@/site/config';

/**
 * Website header — deliberately quiet: logo, four primary links, then
 * Login + Let's Talk grouped on the right. Home is the logo; Orynez Learn
 * is a plain link like the rest (no pill/glow competing for attention).
 * Industries lives in the footer only (owner decision 2026-12-19).
 */
const NAV_LINKS = [
  { name: 'Products', path: '/products' },
  { name: 'Services', path: '/services' },
  { name: 'Orynez Learn', path: '/learn' },
  { name: 'About', path: '/about' },
];

const SERVICE_SUB_LINKS = [
  {
    name: 'Website Development',
    path: '/services/website-development',
    desc: 'Corporate & landing pages',
  },
  {
    name: 'Web & Software Applications',
    path: '/services/web-applications',
    desc: 'SaaS platforms & ERP systems',
  },
  {
    name: 'Digital Marketing',
    path: '/services/digital-marketing',
    desc: 'SEO, campaigns & online growth',
  },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Transparent while over the page hero; solid white once the hero
  // has scrolled past (under) the header. Fallback threshold if a
  // page has no hero.
  useEffect(() => {
    const update = () => {
      const hero = document.querySelector<HTMLElement>('[data-hero]');
      if (hero) {
        setScrolled(hero.getBoundingClientRect().bottom <= 72);
      } else {
        setScrolled(window.scrollY > 80);
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);

  // Close the drawer on route change and lock body scroll while it is open.
  useEffect(() => setMobileMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);


  const isLinkActive = (path: string) =>
    path === '/about' ? pathname === path : pathname === path || pathname?.startsWith(`${path}/`);

  const headerClass = `navbar ${scrolled || mobileMenuOpen ? 'scrolled' : 'nav-transparent'}`;

  const logo = (className: string) => (
    <span className={className}>
      <img src="/site/logo-header.png" alt="" className="logomark" />
      <span className="wordmark">Orynez</span>
    </span>
  );

  return (
    <>
      <header className={headerClass}>
        <div className="nav-container container">
          <Link href="/" className="logo-link" aria-label="Orynez — home">
            {logo('logo')}
          </Link>

          <nav className="nav-links-desktop" aria-label="Primary">
            {NAV_LINKS.map((link) =>
              link.name === 'Services' ? (
                <div key={link.name} className="nav-item-dropdown">
                  <Link
                    href={link.path}
                    className={`nav-link ${isLinkActive(link.path) ? 'active' : ''}`}>
                    {link.name}
                    <svg
                      className="dropdown-chevron"
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </Link>
                  <div className="dropdown-menu">
                    {SERVICE_SUB_LINKS.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.path}
                        className={`dropdown-item ${pathname === sub.path ? 'active' : ''}`}>
                        <span className="dropdown-item-title">{sub.name}</span>
                        <span className="dropdown-item-desc">{sub.desc}</span>
                      </Link>
                    ))}
                    <Link href="/services" className="dropdown-main-link">
                      All services &rarr;
                    </Link>
                  </div>
                </div>
              ) : (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`nav-link ${isLinkActive(link.path) ? 'active' : ''}`}>
                  {link.name}
                </Link>
              ),
            )}
          </nav>

          <div className="nav-actions">
            <Link href={LEARN_LOGIN_URL} className="nav-login-link">
              Login
            </Link>
            <Link href="/contact?type=Custom Software" className="btn-nav-talk">
              Let&rsquo;s Talk
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </Link>
            <button
              className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}>
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`sidebar-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      <aside className={`nav-sidebar ${mobileMenuOpen ? 'active' : ''}`} aria-hidden={!mobileMenuOpen}>
        <div className="sidebar-header">
          {logo('sidebar-logo')}
          <button
            className="sidebar-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="sidebar-links" aria-label="Mobile">
          <span className="sidebar-label">Menu</span>
          {NAV_LINKS.map((link) => (
            <React.Fragment key={link.name}>
              <Link
                href={link.path}
                className={`sidebar-link ${isLinkActive(link.path) ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}>
                {link.name}
                <span className="sidebar-link-arrow" aria-hidden="true">&rarr;</span>
              </Link>
              {link.name === 'Services' && (
                <div className="mobile-sublinks">
                  {SERVICE_SUB_LINKS.map((sub) => (
                    <Link
                      key={sub.name}
                      href={sub.path}
                      className={`mobile-sublink ${pathname === sub.path ? 'active' : ''}`}
                      onClick={() => setMobileMenuOpen(false)}>
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-actions">
          <Link
            href={LEARN_LOGIN_URL}
            className="sidebar-login"
            onClick={() => setMobileMenuOpen(false)}>
            Login
          </Link>
          <Link
            href="/contact?type=Custom Software"
            className="sidebar-cta"
            onClick={() => setMobileMenuOpen(false)}>
            Let&rsquo;s Talk
          </Link>
        </div>
      </aside>
    </>
  );
}
