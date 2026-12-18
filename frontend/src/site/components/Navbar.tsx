'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LEARN_LOGIN_URL } from '@/site/config';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setScrolled(currentScrollY > 40);

      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setVisible(false);
      } else {
        setVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  const isTransparentDark = pathname !== '/';

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Products', path: '/products' },
    { name: 'Orynez Learn', path: '/learn', isHighlight: true },
    { name: 'Industries', path: '/industries' },
    { name: 'About', path: '/about' },
  ];

  const serviceSubLinks = [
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

  const isLinkActive = (path: string) => {
    if (path === '/services') {
      return (
        (pathname === '/services' || pathname?.startsWith('/services/')) &&
        pathname !== '/services/orynez-learn'
      );
    }
    if (path === '/learn') {
      return pathname === '/learn' || pathname?.startsWith('/learn/');
    }
    return pathname === path;
  };

  const headerClass = `navbar ${
    scrolled ? 'scrolled' : isTransparentDark ? 'nav-transparent-dark' : ''
  } ${!visible && !mobileMenuOpen ? 'nav-hidden' : ''}`;

  return (
    <>
      <header className={headerClass}>
        <div className="nav-container container">
          <Link href="/" className="logo-link">
            <div className="logo">
              <img
                src="/site/logo-header.png"
                alt="Orynez logo"
                className="logomark"
              />
              <span className="wordmark">Orynez</span>
            </div>
          </Link>

          <nav className="nav-links-desktop">
            {navLinks.map((link) => {
              if (link.name === 'Services') {
                return (
                  <div key={link.name} className="nav-item-dropdown">
                    <Link
                      href={link.path}
                      className={`nav-link ${
                        isLinkActive(link.path) ? 'active' : ''
                      }`}>
                      <span>{link.name}</span>
                      <svg
                        className="dropdown-chevron"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </Link>

                    <div className="dropdown-menu">
                      <div className="dropdown-header">
                        <Link href="/services" className="dropdown-main-link">
                          All Services Overview &rarr;
                        </Link>
                      </div>
                      <div className="dropdown-items">
                        {serviceSubLinks.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.path}
                            className={`dropdown-item ${
                              pathname === sub.path ? 'active' : ''
                            }`}>
                            <div className="dropdown-item-title">
                              {sub.name}
                            </div>
                            <div className="dropdown-item-desc">{sub.desc}</div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }

              if (link.isHighlight) {
                return (
                  <Link
                    key={link.name}
                    href={link.path}
                    className={`nav-link nav-link-highlight ${
                      isLinkActive(link.path) ? 'active' : ''
                    }`}>
                    <span className="glass-ambient-pill">
                      <span className="pill-ambient-glow" />
                      <span className="pill-sheen" />
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="nav-book-icon">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                      </svg>
                      <span className="highlight-text">{link.name}</span>
                    </span>
                  </Link>
                );
              }

              return (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`nav-link ${
                    isLinkActive(link.path) ? 'active' : ''
                  }`}>
                  {link.name}
                </Link>
              );
            })}
          </nav>

          <div className="nav-actions">
            <Link href={LEARN_LOGIN_URL} className="nav-link nav-login-link">
              Login
            </Link>
            <Link href="/contact?type=Custom Software" className="btn-nav-talk">
              <span>Let's Talk</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round">
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </Link>

            <button
              className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu">
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`sidebar-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}></div>

      <div className={`nav-sidebar ${mobileMenuOpen ? 'active' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <img
              src="/site/logo-header.png"
              alt="Orynez logo"
              className="sidebar-logomark"
            />
            <span className="sidebar-wordmark">Orynez</span>
          </div>
          <button
            className="sidebar-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="sidebar-content">
          <div className="sidebar-links">
            {navLinks.map((link) => {
              if (link.name === 'Services') {
                return (
                  <div key={link.name} className="mobile-nav-group">
                    <Link
                      href={link.path}
                      className={`sidebar-link ${
                        isLinkActive(link.path) ? 'active' : ''
                      }`}
                      onClick={() => setMobileMenuOpen(false)}>
                      {link.name}
                    </Link>
                    <div className="mobile-sublinks">
                      {serviceSubLinks.map((sub) => (
                        <Link
                          key={sub.name}
                          href={sub.path}
                          className={`mobile-sublink ${
                            pathname === sub.path ? 'active' : ''
                          }`}
                          onClick={() => setMobileMenuOpen(false)}>
                          <span>•</span> {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }

              if (link.isHighlight) {
                return (
                  <Link
                    key={link.name}
                    href={link.path}
                    className={`sidebar-link sidebar-link-highlight ${
                      isLinkActive(link.path) ? 'active' : ''
                    }`}
                    onClick={() => setMobileMenuOpen(false)}>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="sidebar-book-icon">
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                    <span>{link.name}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`sidebar-link ${
                    isLinkActive(link.path) ? 'active' : ''
                  }`}
                  onClick={() => setMobileMenuOpen(false)}>
                  {link.name}
                </Link>
              );
            })}
            <Link
              href={LEARN_LOGIN_URL}
              className="sidebar-link"
              onClick={() => setMobileMenuOpen(false)}>
              Login
            </Link>
            <Link
              href="/contact?type=Custom Software"
              className="btn btn-primary sidebar-cta"
              onClick={() => setMobileMenuOpen(false)}>
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
