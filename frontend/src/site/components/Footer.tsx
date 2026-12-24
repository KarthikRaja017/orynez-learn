'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  LogIn,
  Mail,
} from 'lucide-react';
import { LEARN_LOGIN_URL } from '@/site/config';

const NAV_LINKS = [
  ['Home', '/'],
  ['About Us', '/about'],
  ['Our Leadership', '/about#leadership'],
  ['Products', '/products'],
  ['Industries', '/industries'],
  ['Orynez Learn', '/learn'],
  ['Contact Us', '/contact?type=Custom Software'],
] as const;

const SERVICE_LINKS = [
  ['Website Development', '/services/website-development'],
  ['Web & Software Applications', '/services/web-applications'],
  ['Digital Marketing', '/services/digital-marketing'],
] as const;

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
        'Could not subscribe right now. Please email orynez.team@gmail.com instead.',
      );
    }
  };

  const scrollToTop = () => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="ix-footer-wrap">
      {/* CTA band - industrial language, same offers/routes as before */}
      <section className="ix-section-sm" style={{ paddingBottom: 0 }}>
        <div className="ix-container">
          <div className="ix-cta-band">
            <div
              className="ix-cta-ring"
              aria-hidden="true"
              style={{ width: 340, height: 340, right: -110, top: -150 }}
            />
            <div
              className="ix-cta-ring"
              aria-hidden="true"
              style={{ width: 260, height: 260, left: -90, bottom: -140 }}
            />
            <span className="ix-footer-cta-eyebrow">
              Let&apos;s build something extraordinary
            </span>
            <h2>
              Have a bold idea?
              <br />
              Let&apos;s bring it to life.
            </h2>
            <p>
              From web applications and digital products to technology learning,
              Orynez helps transform visions into high-impact digital
              experiences.
            </p>
            <div className="ix-cta-row">
              <Link
                href="/contact?type=Custom Software"
                className="ix-btn ix-btn-light">
                Start a Project <ArrowRight size={18} />
              </Link>
              <Link
                href="/products"
                className="ix-btn"
                style={{
                  background: 'rgba(255,255,255,.14)',
                  color: '#fff',
                  border: '1.5px solid rgba(255,255,255,.4)',
                }}>
                Explore Products
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="ix-footer">
        <div className="ix-container">
          <div className="ix-footer-headline">
            <h2>
              We build what moves
              <br />
              <span className="ix-grad">businesses forward.</span>
            </h2>
            <Link
              href="/contact?type=Custom Software"
              className="ix-btn ix-btn-primary">
              Let&apos;s Talk <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="ix-footer-grid">
            <div>
              <Link
                href="/"
                className="ix-footer-logo"
                aria-label="Orynez home">
                <img
                  src="/site/logo-header.png"
                  alt=""
                  className="ix-footer-logomark"
                />
                <span className="ix-footer-wordmark">Orynez</span>
              </Link>
              <p className="ix-footer-desc">
                Architecting modern web solutions, scalable digital products,
                and high-impact technology experiences for forward-thinking
                brands.
              </p>
              <span
                className="ix-chip"
                style={{ '--ix-accent': '#059669' } as React.CSSProperties}>
                <span className="ix-dot" />
                Available for new projects
              </span>
              <p style={{ margin: '18px 0 0' }}>
                <a href="mailto:orynez.team@gmail.com" className="ix-footer-mail">
                  <Mail size={16} /> orynez.team@gmail.com
                </a>
              </p>
            </div>

            <nav aria-label="Footer navigation">
              <h3 className="ix-footer-heading">Navigation</h3>
              <ul className="ix-footer-links">
                {NAV_LINKS.map(([label, href]) => (
                  <li key={href + label}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Footer services">
              <h3 className="ix-footer-heading">Services</h3>
              <ul className="ix-footer-links">
                {SERVICE_LINKS.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h3 className="ix-footer-heading">Stay Connected</h3>
              <p className="ix-footer-desc" style={{ marginBottom: 16 }}>
                Subscribe to receive insights on modern technology, product
                growth, and design innovation.
              </p>
              <form onSubmit={handleSubscribe} className="ix-footer-newsletter">
                <div
                  className={`ix-footer-input-wrap${subscribed ? ' is-success' : ''}`}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for newsletter"
                    required
                    disabled={isSubmitting || subscribed}
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting || subscribed}
                    aria-label="Subscribe">
                    {isSubmitting ? (
                      <span className="ix-footer-spinner" />
                    ) : subscribed ? (
                      <span aria-hidden="true">✓</span>
                    ) : (
                      <ArrowRight size={18} />
                    )}
                  </button>
                </div>
                {subscribeError && (
                  <p className="ix-footer-msg is-error" role="alert">
                    {subscribeError}
                  </p>
                )}
                {subscribed && (
                  <p className="ix-footer-msg" role="status">
                    Thank you! You&apos;re subscribed to Orynez insights.
                  </p>
                )}
              </form>

              <span className="ix-footer-learn-label">Learn with us:</span>
              <div className="ix-footer-learn">
                <Link
                  href="/learn"
                  aria-label="Orynez Learn"
                  className="ix-footer-icon-btn">
                  <BookOpen size={17} />
                </Link>
                <Link
                  href={LEARN_LOGIN_URL}
                  aria-label="Login to Orynez Learn"
                  className="ix-footer-icon-btn">
                  <LogIn size={17} />
                </Link>
              </div>
            </div>
          </div>

          <div className="ix-footer-bottom">
            <p>
              © {new Date().getFullYear()} Orynez. All rights reserved. Crafted
              with precision &amp; passion.
            </p>
            <div className="ix-footer-legal">
              <Link href="/privacy">Privacy Policy</Link>
              <span aria-hidden="true">•</span>
              <Link href="/terms">Terms &amp; Conditions</Link>
              <span aria-hidden="true">•</span>
              <Link href="/security">Security</Link>
              <button
                type="button"
                onClick={scrollToTop}
                className="ix-footer-top"
                aria-label="Scroll back to top">
                Back to top <ArrowUp size={14} />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
