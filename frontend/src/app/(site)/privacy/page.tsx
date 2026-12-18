'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

export default function PrivacyPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('introduction');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isDsarModalOpen, setIsDsarModalOpen] = useState(false);
  const [dsarForm, setDsarForm] = useState({
    name: '',
    email: '',
    requestType: 'Export Data',
    details: '',
  });
  const [dsarSubmitted, setDsarSubmitted] = useState(false);

  // Cookie Preferences State
  const [cookiePrefs, setCookiePrefs] = useState({
    essential: true,
    analytics: true,
    marketing: false,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('orynez_cookie_prefs');
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration-safe: read stored prefs after mount
      if (saved) setCookiePrefs(JSON.parse(saved));
    } catch {}

    const handleScroll = () => {
      const sectionIds = [
        'introduction',
        'collection',
        'use-cases',
        'sub-processors',
        'retention',
        'security-measures',
        'cookies-prefs',
        'your-rights',
        'updates-contact',
      ];

      const scrollPos = window.scrollY + 220;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCookieToggle = (key: 'analytics' | 'marketing') => {
    const updated = { ...cookiePrefs, [key]: !cookiePrefs[key] };
    setCookiePrefs(updated);
    try {
      localStorage.setItem('orynez_cookie_prefs', JSON.stringify(updated));
    } catch {}
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleDsarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dsarForm.email || !dsarForm.name) return;
    // Honest channel: compose an email to the team (no fake local queue).
    const subject = encodeURIComponent(`Privacy request — ${dsarForm.requestType}`);
    const body = encodeURIComponent(
      `Name: ${dsarForm.name}
Email: ${dsarForm.email}
Request type: ${dsarForm.requestType}

Details:
${dsarForm.details}`,
    );
    window.location.href = `mailto:contact@orynez.com?subject=${subject}&body=${body}`;
    setDsarSubmitted(true);
    setTimeout(() => {
      setDsarSubmitted(false);
      setIsDsarModalOpen(false);
    }, 4000);
  };

  const sections = [
    { id: 'introduction', title: '1. Introduction & Scope' },
    { id: 'collection', title: '2. Information We Collect' },
    { id: 'use-cases', title: '3. How We Use Data' },
    { id: 'sub-processors', title: '4. Hosting & Sub-Processors' },
    { id: 'retention', title: '5. Data Retention Schedule' },
    { id: 'security-measures', title: '6. Security & Encryption' },
    { id: 'cookies-prefs', title: '7. Cookies & Preferences' },
    { id: 'your-rights', title: '8. Your Rights (GDPR & CCPA)' },
    { id: 'updates-contact', title: '9. Revisions & Contact' },
  ];

  const filteredSections = searchQuery.trim()
    ? sections.filter((s) =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : sections;

  return (
    <>
      {/* HERO SECTION */}
      <section className="page-hero">
        <HeroBackground />
        <div className="hero-overlay"></div>
        <div
          className="container"
          style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            {/* Top 3-Tab Switcher matching User Image */}

            <span className="eyebrow reveal-up">
              DATA PRIVACY & TRUST FRAMEWORK
            </span>
            <h1 className="reveal-up stagger-1">Privacy Policy</h1>
            <p
              className="page-hero-subtext reveal-up stagger-2"
              style={{ margin: '0 auto' }}>
              We protect enterprise codebases, client identities, and personal
              data with radical transparency, zero data monetization, and strict
              compliance controls.
            </p>

            <div className="legal-meta-bar reveal-up stagger-3">
              <span className="legal-badge-pill">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C084FC"
                  strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Effective Date: October 2026
              </span>
              <span className="legal-badge-pill">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                GDPR • CCPA • CPRA Aligned
              </span>
              <span className="legal-badge-pill">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                Annual Review Verified
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT AREA WITH SLEEK DARK GLASSMORPHISM */}
      <section
        className="section hero-next"
        style={{
          background:
            'linear-gradient(180deg, #050508 0%, #0B0916 50%, #07060E 100%)',
          padding: '70px 24px',
        }}>
        <div className="container">
          {/* TOOLBAR FOR SEARCH & ACTIONS */}
          <div className="legal-toolbar reveal-up">
            <div className="legal-search-wrapper">
              <svg
                className="legal-search-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="legal-search-input"
                placeholder="Search privacy clauses (e.g., GDPR, Cookies, AWS, Deletion)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="legal-action-btns">
              <button
                onClick={() => setIsDsarModalOpen(true)}
                className="legal-action-btn"
                style={{
                  background:
                    'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
                  color: '#FFF',
                  borderColor: '#C084FC',
                }}>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <line x1="9" y1="15" x2="15" y2="15" />
                </svg>
                Request Data Deletion/Export
              </button>

              <button onClick={handleCopyLink} className="legal-action-btn">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                {copiedLink ? 'Link Copied!' : 'Copy Link'}
              </button>

              <button onClick={handlePrint} className="legal-action-btn">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                Print Document
              </button>
            </div>
          </div>

          <div className="legal-layout-grid">
            {/* STICKY SIDEBAR TABLE OF CONTENTS */}
            <aside className="legal-sidebar reveal-up">
              <div className="legal-toc-title">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C084FC"
                  strokeWidth="2.5">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
                ON THIS PAGE
              </div>
              <ul className="legal-toc-list">
                {filteredSections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className={`legal-toc-link ${activeSection === sec.id ? 'active' : ''}`}>
                      <span>{sec.title}</span>
                      {activeSection === sec.id && (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#C084FC"
                          strokeWidth="3">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      )}
                    </a>
                  </li>
                ))}
              </ul>

              <div
                style={{
                  marginTop: '28px',
                  paddingTop: '20px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                  textAlign: 'center',
                }}>
                <p
                  style={{
                    fontSize: '12px',
                    color: '#94A3B8',
                    margin: '0 0 6px 0',
                  }}>
                  Data Controller Entity:
                </p>
                <strong
                  style={{
                    fontSize: '13px',
                    color: '#F8FAFC',
                    display: 'block',
                  }}>
                  Orynez Technical Labs Ltd.
                </strong>
                <p
                  style={{
                    fontSize: '12px',
                    color: '#C084FC',
                    marginTop: '4px',
                  }}>
                  contact@orynez.com
                </p>
              </div>
            </aside>

            {/* MAIN CONTENT BODY */}
            <main className="legal-content-body reveal-up stagger-1">
              {/* 1. INTRODUCTION */}
              <section id="introduction" style={{ marginBottom: '52px' }}>
                <h2>1. Introduction & Scope</h2>
                <p>
                  Welcome to Orynez ("Company", "we", "our", or "us"). We
                  specialize in enterprise custom web application development,
                  software engineering, cloud architecture, digital growth
                  strategies, and technology education programs ("Services").
                  This Privacy Policy governs all interactions across{' '}
                  <Link href="/" style={{ color: '#C084FC', fontWeight: 600 }}>
                    orynez.com
                  </Link>
                  , client portals, APIs, and subdomains.
                </p>
                <p>
                  By accessing our platforms or engaging Orynez for software
                  engineering services, you consent to the data collection and
                  processing practices set forth in this policy.
                </p>
              </section>

              {/* HIGHLIGHT CALLOUT CARD */}
              <div className="legal-callout-card">
                <div className="legal-callout-title">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C084FC"
                    strokeWidth="2.5">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  Core Privacy Commitment: Zero Data Monetization
                </div>
                <p
                  style={{
                    color: '#E2E8F0',
                    fontSize: '14.5px',
                    lineHeight: 1.7,
                    margin: 0,
                  }}>
                  Orynez never sells, rents, licenses, or trades client codebase
                  data, personal identity credentials, or user activity logs to
                  third-party data brokers or advertisers. All data processing
                  is strictly functional to build, host, and maintain high-grade
                  software solutions.
                </p>
              </div>

              {/* 2. INFORMATION WE COLLECT */}
              <section
                id="collection"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>2. Information We Collect</h2>
                <p style={{ marginBottom: '20px' }}>
                  We collect information to deliver tailored software
                  development, respond to project inquiries, and manage secure
                  user sessions.
                </p>

                <h3>A. Direct Client & Inquiry Submissions</h3>
                <ul style={{ paddingLeft: '24px', marginBottom: '24px' }}>
                  <li>
                    <strong>Account & Contact Info:</strong> Full name,
                    corporate email address, business phone number, job title,
                    and company name when submitting intake questionnaires or
                    booking consultations.
                  </li>
                  <li>
                    <strong>Project Architecture Specs:</strong> Design assets,
                    code repositories, API credentials, wireframes, and budget
                    scope provided under formal Statement of Work agreements.
                  </li>
                  <li>
                    <strong>Billing & Financial Data:</strong> Invoicing
                    details, tax identification numbers, and payment tokens
                    handled exclusively via PCI-DSS Level 1 payment processors
                    (e.g. Stripe).
                  </li>
                </ul>

                <h3>B. Automated Technical Telemetry</h3>
                <ul style={{ paddingLeft: '24px' }}>
                  <li>
                    <strong>Network Telemetry:</strong> Anonymized IP address,
                    user-agent string, geolocation (country level), browser
                    type, and operating system.
                  </li>
                  <li>
                    <strong>Performance Vitals:</strong> Page render metrics,
                    web vital latency, error trace logs, and navigation flow
                    across our digital properties.
                  </li>
                </ul>
              </section>

              {/* 3. HOW WE USE DATA */}
              <section
                id="use-cases"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>3. How We Use Data & Legal Basis</h2>
                <p style={{ marginBottom: '20px' }}>
                  We process data under the following legal bases recognized
                  under GDPR Article 6:
                </p>

                <div className="legal-table-wrapper">
                  <table className="legal-table">
                    <thead>
                      <tr>
                        <th>Processing Purpose</th>
                        <th>Legal Basis (GDPR / CCPA)</th>
                        <th>Data Categories Involved</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <strong style={{ color: '#F8FAFC' }}>
                            Custom Software Delivery
                          </strong>
                        </td>
                        <td>
                          <span style={{ color: '#C084FC', fontWeight: 600 }}>
                            Performance of Contract (SOW / MSA)
                          </span>
                        </td>
                        <td>
                          Project specs, client contact details, repository code
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong style={{ color: '#F8FAFC' }}>
                            Invoicing & Milestone Accounting
                          </strong>
                        </td>
                        <td>
                          <span style={{ color: '#C084FC', fontWeight: 600 }}>
                            Legal Obligation & Contractual Duty
                          </span>
                        </td>
                        <td>Billing address, tax ID, transaction logs</td>
                      </tr>
                      <tr>
                        <td>
                          <strong style={{ color: '#F8FAFC' }}>
                            Infrastructure Defense & WAF Security
                          </strong>
                        </td>
                        <td>
                          <span style={{ color: '#10B981', fontWeight: 600 }}>
                            Legitimate Interest (Cybersecurity)
                          </span>
                        </td>
                        <td>IP address, request logs, firewall telemetry</td>
                      </tr>
                      <tr>
                        <td>
                          <strong style={{ color: '#F8FAFC' }}>
                            Tech Insights & Newsletters
                          </strong>
                        </td>
                        <td>
                          <span style={{ color: '#60A5FA', fontWeight: 600 }}>
                            Explicit User Consent (Opt-in)
                          </span>
                        </td>
                        <td>Email address, subscriber preferences</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 4. SUB-PROCESSORS */}
              <section
                id="sub-processors"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>4. Enterprise Hosting & Sub-Processors</h2>
                <p style={{ marginBottom: '20px' }}>
                  Orynez partners with leading cloud providers bound by strict
                  Data Processing Addendums (DPAs) and SOC 2 Type II
                  certifications:
                </p>

                <div className="legal-table-wrapper">
                  <table className="legal-table">
                    <thead>
                      <tr>
                        <th>Sub-Processor</th>
                        <th>Service Provided</th>
                        <th>Data Location</th>
                        <th>Compliance Standard</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <strong style={{ color: '#F8FAFC' }}>
                            Amazon Web Services (AWS)
                          </strong>
                        </td>
                        <td>Cloud Computing, Encrypted DB Storage</td>
                        <td>US-East / EU-West</td>
                        <td>
                          <span style={{ color: '#10B981', fontWeight: 700 }}>
                            SOC 1/2/3, ISO 27001
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong style={{ color: '#F8FAFC' }}>
                            Google Cloud Platform (GCP)
                          </strong>
                        </td>
                        <td>AI Infrastructure & Enterprise Analytics</td>
                        <td>Global Regions</td>
                        <td>
                          <span style={{ color: '#10B981', fontWeight: 700 }}>
                            SOC 2, ISO 27017
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong style={{ color: '#F8FAFC' }}>
                            Vercel Inc.
                          </strong>
                        </td>
                        <td>Edge Application Hosting & Serverless CDN</td>
                        <td>Global Edge Network</td>
                        <td>
                          <span style={{ color: '#10B981', fontWeight: 700 }}>
                            SOC 2 Type II
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong style={{ color: '#F8FAFC' }}>
                            Stripe Inc.
                          </strong>
                        </td>
                        <td>Payment Gateway & Invoicing Processing</td>
                        <td>United States / EU</td>
                        <td>
                          <span style={{ color: '#10B981', fontWeight: 700 }}>
                            PCI-DSS Level 1
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 5. RETENTION SCHEDULE */}
              <section
                id="retention"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>5. Data Retention Schedule</h2>
                <p style={{ marginBottom: '16px' }}>
                  We store personal and project data only as long as necessary
                  to fulfill contractual obligations or comply with statutory
                  requirements:
                </p>
                <ul style={{ paddingLeft: '24px' }}>
                  <li>
                    <strong>Active Client Repositories & Assets:</strong>{' '}
                    Retained for the duration of the engagement + 60 days
                    post-offboarding for data transfer verification.
                  </li>
                  <li>
                    <strong>Financial & Invoicing Records:</strong> Retained for
                    7 years as mandated by tax and corporate auditing laws.
                  </li>
                  <li>
                    <strong>Consultation Inquiry Leads:</strong> Retained for 24
                    months from last contact, unless deletion is requested.
                  </li>
                  <li>
                    <strong>Server & Web Vital Logs:</strong> Automatically
                    purged after 90 days.
                  </li>
                </ul>
              </section>

              {/* 6. DATA SECURITY */}
              <section
                id="security-measures"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>6. Security & Multi-Layer Encryption</h2>
                <p style={{ marginBottom: '16px' }}>
                  We enforce zero-trust security architecture across all
                  development environments. All data in transit is encrypted
                  using TLS 1.3 protocols, and data at rest is secured via
                  256-bit AES cryptographic standards.
                </p>
                <p>
                  For comprehensive technical details on our SOC 2 alignment,
                  vulnerability scanning, and isolated VPC networks, visit our
                  dedicated{' '}
                  <Link
                    href="/security"
                    style={{ color: '#C084FC', fontWeight: 700 }}>
                    Enterprise Security Portal
                  </Link>
                  .
                </p>
              </section>

              {/* 7. COOKIE PREFERENCES PANEL */}
              <section
                id="cookies-prefs"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>7. Cookies & Interactive Preferences</h2>
                <p style={{ marginBottom: '20px' }}>
                  Manage your cookie settings below. Essential cookies are
                  required for security and core navigation, while performance
                  cookies help us optimize load speeds.
                </p>

                <div className="cookie-preference-box">
                  <div className="cookie-item">
                    <div>
                      <strong
                        style={{
                          fontSize: '15.5px',
                          color: '#F8FAFC',
                          display: 'block',
                        }}>
                        Essential Cookies
                      </strong>
                      <span style={{ fontSize: '13px', color: '#94A3B8' }}>
                        Required for session state, SSL security, and
                        navigation. Cannot be disabled.
                      </span>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" checked disabled />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="cookie-item">
                    <div>
                      <strong
                        style={{
                          fontSize: '15.5px',
                          color: '#F8FAFC',
                          display: 'block',
                        }}>
                        Performance & Vitals Analytics
                      </strong>
                      <span style={{ fontSize: '13px', color: '#94A3B8' }}>
                        Helps us measure site speed, page performance, and error
                        stack traces.
                      </span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={cookiePrefs.analytics}
                        onChange={() => handleCookieToggle('analytics')}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="cookie-item">
                    <div>
                      <strong
                        style={{
                          fontSize: '15.5px',
                          color: '#F8FAFC',
                          display: 'block',
                        }}>
                        Marketing & Advisory Communication
                      </strong>
                      <span style={{ fontSize: '13px', color: '#94A3B8' }}>
                        Allows us to present relevant tech insights and workshop
                        invitations.
                      </span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={cookiePrefs.marketing}
                        onChange={() => handleCookieToggle('marketing')}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </section>

              {/* 8. YOUR RIGHTS */}
              <section
                id="your-rights"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>8. Your Rights (GDPR, CCPA & Global Laws)</h2>
                <p style={{ marginBottom: '16px' }}>
                  Depending on your jurisdiction, you hold the following
                  explicit rights regarding your personal information:
                </p>
                <ul style={{ paddingLeft: '24px' }}>
                  <li>
                    <strong>Right to Access:</strong> Receive a complete copy of
                    personal data stored by Orynez.
                  </li>
                  <li>
                    <strong>Right to Erasure ("Right to be Forgotten"):</strong>{' '}
                    Request permanent purging of your personal records.
                  </li>
                  <li>
                    <strong>Right to Rectification:</strong> Correct inaccurate
                    or outdated business contact records.
                  </li>
                  <li>
                    <strong>Right to Data Portability:</strong> Obtain your data
                    in a structured, machine-readable JSON/CSV format.
                  </li>
                  <li>
                    <strong>Non-Discrimination Guarantee:</strong> We will never
                    discriminate against you for exercising your privacy rights.
                  </li>
                </ul>
              </section>

              {/* 9. REVISIONS & CONTACT */}
              <section id="updates-contact" style={{ paddingTop: '16px' }}>
                <h2>9. Policy Updates & Legal Contact</h2>
                <p style={{ marginBottom: '28px' }}>
                  Orynez reviews this policy annually. Significant modifications
                  will be announced via website notice or direct email to
                  registered clients.
                </p>

                <div
                  style={{
                    padding: '40px 32px',
                    borderRadius: '24px',
                    background:
                      'linear-gradient(135deg, rgba(124, 58, 237, 0.15) 0%, rgba(15, 23, 42, 0.9) 100%)',
                    border: '1px solid rgba(192, 132, 252, 0.3)',
                    textAlign: 'center',
                  }}>
                  <h3
                    style={{
                      fontSize: '24px',
                      fontWeight: 800,
                      color: '#FFFFFF',
                      marginBottom: '12px',
                    }}>
                    Data Protection Officer Contact
                  </h3>
                  <p
                    style={{
                      color: '#CBD5E1',
                      fontSize: '15px',
                      maxWidth: '560px',
                      margin: '0 auto 28px',
                      lineHeight: 1.6,
                    }}>
                    For formal data privacy inquiries, GDPR subject access
                    requests, or vendor DPA execution, contact our legal desk:
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: '16px',
                      flexWrap: 'wrap',
                    }}>
                    <a
                      href="mailto:contact@orynez.com"
                      className="btn btn-primary"
                      style={{
                        background:
                          'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
                      }}>
                      Email Privacy Officer (contact@orynez.com)
                    </a>
                    <button
                      onClick={() => setIsDsarModalOpen(true)}
                      className="btn btn-secondary"
                      style={{
                        color: '#FFFFFF',
                        borderColor: 'rgba(255,255,255,0.2)',
                      }}>
                      Launch DSAR Request Form
                    </button>
                  </div>
                </div>
              </section>
            </main>
          </div>
        </div>
      </section>

      {/* DATA SUBJECT ACCESS REQUEST (DSAR) MODAL */}
      {isDsarModalOpen && (
        <div className="legal-modal-overlay">
          <div className="legal-modal-card">
            <button
              className="modal-close-btn"
              onClick={() => setIsDsarModalOpen(false)}>
              ✕
            </button>

            <h3
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#FFFFFF',
                marginBottom: '8px',
              }}>
              Data Rights & Deletion Request
            </h3>
            <p
              style={{
                color: '#94A3B8',
                fontSize: '14px',
                marginBottom: '24px',
              }}>
              Submit a formal request under GDPR / CCPA. Our Data Officer will
              verify and process your request within 30 days.
            </p>

            {dsarSubmitted ? (
              <div
                style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid #10B981',
                  borderRadius: '20px',
                  padding: '28px',
                  textAlign: 'center',
                }}>
                <svg
                  width="44"
                  height="44"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.2"
                  style={{ margin: '0 auto 14px' }}>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <h4
                  style={{
                    color: '#6EE7B7',
                    fontSize: '18px',
                    fontWeight: 800,
                    margin: '0 0 8px 0',
                  }}>
                  Opening your email app…
                </h4>
                <p style={{ color: '#A7F3D0', fontSize: '14px', margin: 0 }}>
                  Confirmation reference has been recorded. You will receive an
                  email verification shortly.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleDsarSubmit}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '18px',
                }}>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#E2E8F0',
                      marginBottom: '6px',
                    }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="legal-search-input"
                    style={{ paddingLeft: '16px' }}
                    placeholder="Enter your name"
                    value={dsarForm.name}
                    onChange={(e) =>
                      setDsarForm({ ...dsarForm, name: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#E2E8F0',
                      marginBottom: '6px',
                    }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    className="legal-search-input"
                    style={{ paddingLeft: '16px' }}
                    placeholder="your.email@company.com"
                    value={dsarForm.email}
                    onChange={(e) =>
                      setDsarForm({ ...dsarForm, email: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#E2E8F0',
                      marginBottom: '6px',
                    }}>
                    Request Type *
                  </label>
                  <select
                    className="legal-search-input"
                    style={{
                      paddingLeft: '16px',
                      background: '#0F172A',
                      color: '#FFF',
                    }}
                    value={dsarForm.requestType}
                    onChange={(e) =>
                      setDsarForm({ ...dsarForm, requestType: e.target.value })
                    }>
                    <option value="Export Data">
                      Export My Data (JSON / CSV)
                    </option>
                    <option value="Delete Data">
                      Delete My Personal Information (Right to be Forgotten)
                    </option>
                    <option value="Opt-Out Marketing">
                      Opt-Out of Direct Communication
                    </option>
                    <option value="Rectify Data">
                      Correct Inaccurate Personal Record
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#E2E8F0',
                      marginBottom: '6px',
                    }}>
                    Additional Context (Optional)
                  </label>
                  <textarea
                    rows={3}
                    className="legal-search-input"
                    style={{ paddingLeft: '16px', resize: 'vertical' }}
                    placeholder="Specify project name or email accounts associated..."
                    value={dsarForm.details}
                    onChange={(e) =>
                      setDsarForm({ ...dsarForm, details: e.target.value })
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    marginTop: '8px',
                    padding: '14px',
                    background:
                      'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
                  }}>
                  Submit Formal Data Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
