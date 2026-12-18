'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { LEARN_LOGIN_URL } from '@/site/config';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSubscribeError('Please enter a valid email address.');
      return;
    }
    setSubscribeError('');

    setIsSubmitting(true);

    const GOOGLE_SHEET_URL =
      'https://script.google.com/macros/s/AKfycbykJmM6qBKLJG5CeAgROh48pbLj_Gl2-UQZ8jp3NDB7Dn9KSnIl1KTwif7f2oKSWIF_/exec';

    const newLead = {
      id: Date.now().toString(),
      name: 'Newsletter Subscriber',
      email: email.trim(),
      type: 'Newsletter Subscription',
      detail: 'Stay Connected Footer Form',
      message:
        'Subscribed to Orynez insights on technology, product growth, and design innovation.',
      date: new Date().toLocaleString(),
    };

    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead),
      });


      setIsSubmitting(false);
      setSubscribed(true);
      setTimeout(() => {
        setEmail('');
        setSubscribed(false);
      }, 5000);
    } catch (err) {
      console.error('Failed to submit subscription:', err);
      setIsSubmitting(false);
      setSubscribeError(
        'Could not subscribe right now. Please email contact@orynez.com instead.',
      );
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="footer-container-wrapper">
      {/* Background Grid & Glow FX */}
      <div className="footer-bg-grid" />
      <div className="footer-glow-top" />
      <div className="footer-glow-bottom" />

      {/* TOP CTA BANNER SECTION */}
      <section className="footer-cta">
        <div className="cta-ambient-glow" />
        <div className="cta-watermark reveal-scale">ORYNEZ</div>

        <div className="container cta-content">
          <div className="cta-badge-wrapper reveal-up stagger-1">
            <span className="cta-badge">
              LET'S BUILD SOMETHING EXTRAORDINARY
            </span>
          </div>

          <h2 className="cta-title reveal-up stagger-2">
            Have a bold idea?
            <br />
            <span className="gradient-text-purple">
              Let's bring it to life.
            </span>
          </h2>

          <p className="cta-subtitle reveal-up stagger-3">
            From web applications and digital products to technology learning,
            Orynez helps transform visions into high-impact digital experiences.
          </p>

          <div className="cta-button-group reveal-up stagger-4">
            <Link
              href="/contact?type=Custom Software"
              className="btn-cta-primary">
              <span>Start a Project</span>
              <svg
                className="btn-arrow-svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </Link>

            <Link href="/services" className="btn-cta-secondary">
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      {/* MAIN DARK FOOTER SECTION */}
      <footer className="footer-dark-modern">
        <div className="container">
          {/* Top Big Statement & CTA Row */}
          <div className="footer-cta-main reveal-up stagger-1">
            <div className="footer-headline-group">
              <h2 className="footer-title-white">We build what moves</h2>
              <h2 className="footer-title-gradient">businesses forward.</h2>
            </div>

            <Link
              href="/contact?type=Custom Software"
              className="footer-contact-pill">
              <span>Let's Talk</span>
              <div className="pill-arrow-circle">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <line x1="7" y1="17" x2="17" y2="7"></line>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </div>
            </Link>
          </div>

          <div className="footer-divider-glow" />

          {/* Main Grid Columns */}
          <div className="footer-grid-layout reveal-up stagger-2">
            {/* Column 1: Brand & Status */}
            <div className="footer-col brand-col">
              <Link href="/" className="footer-logo-link">
                <img
                  src="/site/logo-header.png"
                  alt="Orynez Logo"
                  className="footer-logomark"
                />
                <span className="footer-wordmark">Orynez</span>
              </Link>

              <p className="footer-brand-desc">
                Architecting modern web solutions, scalable digital products,
                and high-impact technology experiences for forward-thinking
                brands.
              </p>

              <div className="footer-status-indicator">
                <span className="status-ping">
                  <span className="ping-dot"></span>
                  <span className="ping-wave"></span>
                </span>
                <span className="status-text">Available for new projects</span>
              </div>

              <div className="footer-contact-quick">
                <a
                  href="mailto:contact@orynez.com"
                  className="quick-contact-item">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                  <span>contact@orynez.com</span>
                </a>
              </div>
            </div>

            {/* Column 2: Navigation */}
            <div className="footer-col links-col">
              <h4 className="footer-col-heading">Navigation</h4>
              <ul className="footer-links-list">
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/about">About Us</Link>
                </li>
                <li>
                  <Link href="/services">Services</Link>
                </li>
                <li>
                  <Link href="/products">Products</Link>
                </li>
                <li>
                  <Link href="/industries">Industries</Link>
                </li>
                <li>
                  <Link href="/learn">Orynez Learn</Link>
                </li>
                <li>
                  <Link href="/contact?type=Custom Software">Contact Us</Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Services */}
            <div className="footer-col links-col">
              <h4 className="footer-col-heading">Services</h4>
              <ul className="footer-links-list">
                <li>
                  <Link href="/services/website-development">
                    Website Development
                  </Link>
                </li>
                <li>
                  <Link href="/services/web-applications">
                    Web & Software Applications
                  </Link>
                </li>
                <li>
                  <Link href="/services/digital-marketing">
                    Digital Marketing
                  </Link>
                </li>
                {/* <li>
                  <Link href="/learn">Orynez Learn</Link>
                </li> */}
              </ul>
            </div>

            {/* Column 4: Newsletter & Socials */}
            <div className="footer-col newsletter-col">
              <h4 className="footer-col-heading">Stay Connected</h4>
              <p className="newsletter-desc">
                Subscribe to receive insights on modern technology, product
                growth, and design innovation.
              </p>

              <form onSubmit={handleSubscribe} className="newsletter-form">
                <div
                  className={`newsletter-input-wrapper ${subscribed ? 'success' : ''}`}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for newsletter"
                    required
                    disabled={isSubmitting || subscribed}
                    className="newsletter-input"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting || subscribed}
                    className={`newsletter-submit-btn ${subscribed ? 'subscribed' : ''}`}
                    aria-label="Subscribe">
                    {isSubmitting ? (
                      <span className="newsletter-spinner"></span>
                    ) : subscribed ? (
                      <span className="subscribed-check">✓</span>
                    ) : (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    )}
                  </button>
                </div>
                {subscribeError && (
                  <p className="newsletter-success-msg" role="alert">
                    {subscribeError}
                  </p>
                )}
                {subscribed && (
                  <p className="newsletter-success-msg">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ marginRight: '6px' }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Thank you! You're subscribed to Orynez insights.
                  </p>
                )}
              </form>

              <div className="footer-social-wrapper">
                <span className="social-label">Learn with us:</span>
                <div className="footer-social-icons">
                  <Link
                    href="/learn"
                    aria-label="Orynez Learn"
                    className="social-icon-btn">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                  </Link>
                  <Link
                    href={LEARN_LOGIN_URL}
                    aria-label="Login to Orynez Learn"
                    className="social-icon-btn">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                      <polyline points="10 17 15 12 10 7" />
                      <line x1="15" y1="12" x2="3" y2="12" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Copyright Row */}
          <div className="footer-bottom-row reveal-up stagger-3">
            <div className="footer-bottom-left">
              <p className="copyright-text">
                © {new Date().getFullYear()} Orynez. All rights reserved.
                Crafted with precision & passion.
              </p>
            </div>

            <div className="footer-bottom-right">
              <div className="footer-legal-links">
                <Link href="/privacy">Privacy Policy</Link>
                <span className="dot-separator">•</span>
                <Link href="/terms">Terms & Conditions</Link>
                <span className="dot-separator">•</span>
                <Link href="/security">Security</Link>
              </div>

              <button
                onClick={scrollToTop}
                className="footer-back-to-top"
                aria-label="Scroll back to top">
                <span>Back to top</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <line x1="12" y1="19" x2="12" y2="5"></line>
                  <polyline points="5 12 12 5 19 12"></polyline>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
