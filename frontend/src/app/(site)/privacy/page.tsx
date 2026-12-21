import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  IxCTA,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Orynez collects, uses, retains and protects personal and client data across orynez.com, client portals, APIs and subdomains.',
};

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const SECTIONS = [
  { id: 'introduction', label: '1. Introduction & Scope', accent: '#7c3aed' },
  { id: 'collection', label: '2. Information We Collect', accent: '#f97316' },
  { id: 'use-cases', label: '3. How We Use Data', accent: '#0d9488' },
  {
    id: 'sub-processors',
    label: '4. Hosting & Sub-Processors',
    accent: '#db2777',
  },
  { id: 'retention', label: '5. Data Retention', accent: '#2563eb' },
  {
    id: 'security-measures',
    label: '6. Security & Encryption',
    accent: '#7c3aed',
  },
  { id: 'cookies-prefs', label: '7. Cookies & Preferences', accent: '#f97316' },
  { id: 'your-rights', label: '8. Your Rights', accent: '#0d9488' },
  { id: 'updates-contact', label: '9. Updates & Contact', accent: '#db2777' },
];

const LEGAL_BASIS = [
  [
    'Custom Software Delivery',
    'Performance of Contract (SOW / MSA)',
    'Project specs, client contact details, repository code',
    '#7c3aed',
  ],
  [
    'Invoicing & Milestone Accounting',
    'Legal Obligation & Contractual Duty',
    'Billing address, tax ID, transaction logs',
    '#f97316',
  ],
  [
    'Infrastructure Defense & WAF Security',
    'Legitimate Interest (Cybersecurity)',
    'IP address, request logs, firewall telemetry',
    '#0d9488',
  ],
  [
    'Tech Insights & Newsletters',
    'Explicit User Consent (Opt-in)',
    'Email address, subscriber preferences',
    '#db2777',
  ],
];

const SUB_PROCESSORS = [
  [
    'Amazon Web Services (AWS)',
    'Cloud Computing, Encrypted DB Storage',
    'US-East / EU-West',
    'SOC 1/2/3, ISO 27001',
    '#f97316',
  ],
  [
    'Google Cloud Platform (GCP)',
    'AI Infrastructure & Enterprise Analytics',
    'Global Regions',
    'SOC 2, ISO 27017',
    '#2563eb',
  ],
  [
    'Vercel Inc.',
    'Edge Application Hosting & Serverless CDN',
    'Global Edge Network',
    'SOC 2 Type II',
    '#7c3aed',
  ],
  [
    'Stripe Inc.',
    'Payment Gateway & Invoicing Processing',
    'United States / EU',
    'PCI-DSS Level 1',
    '#0d9488',
  ],
];

const COOKIES = [
  [
    'Essential Cookies',
    'Required for session state, SSL security, and navigation. Cannot be disabled.',
    '#7c3aed',
  ],
  [
    'Performance & Vitals Analytics',
    'Helps us measure site speed, page performance, and error stack traces.',
    '#f97316',
  ],
  [
    'Marketing & Advisory Communication',
    'Allows us to present relevant tech insights and workshop invitations.',
    '#db2777',
  ],
];

const anchor: React.CSSProperties = { scrollMarginTop: 168 };

function Contents() {
  return (
    <nav
      aria-label="Privacy policy contents"
      style={{
        position: 'sticky',
        top: 84,
        zIndex: 5,
        display: 'flex',
        gap: 10,
        overflowX: 'auto',
        padding: '12px 4px',
        marginBottom: 28,
        background: 'rgba(251,251,254,.88)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderRadius: 18,
        scrollbarWidth: 'none',
      }}>
      {SECTIONS.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className="ix-chip"
          style={{
            ...accentVars(s.accent),
            whiteSpace: 'nowrap',
            flex: 'none',
          }}>
          <span className="ix-dot" />
          {s.label}
        </a>
      ))}
    </nav>
  );
}

export default function PrivacyPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />
      <IxHero
        center
        num="08"
        ghost="Privacy"
        image={{
          src: '/site/web.webp',
          alt: 'Orynez privacy and trust',
          label: 'Zero data monetization',
        }}
        eyebrow="Data Privacy & Trust Framework"
        title={
          <>
            Privacy <span className="ix-grad">Policy</span>
          </>
        }
        sub="We protect enterprise codebases, client identities, and personal data with radical transparency, zero data monetization, and strict compliance controls.">
        <div className="ix-chips ix-reveal ix-d3">
          <span className="ix-chip" style={accentVars('#7c3aed')}>
            <span className="ix-dot" />
            Effective Date: October 2026
          </span>
          <span className="ix-chip" style={accentVars('#f97316')}>
            <span className="ix-dot" />
            Zero data monetization
          </span>
          <a
            className="ix-chip"
            style={accentVars('#0d9488')}
            href="mailto:contact@orynez.com">
            <span className="ix-dot" />
            contact@orynez.com
          </a>
        </div>
      </IxHero>

      <IxMarquee
        items={SECTIONS.map((s) => ({
          label: s.label,
          href: `#${s.id}`,
          accent: s.accent,
        }))}
      />

      <section className="ix-section">
        <div className="ix-container">
          <Contents />
          <div className="ix-prose">
            <div className="ix-prose-card ix-reveal">
              <section id="introduction" style={anchor}>
                <h2 style={{ marginTop: 0 }}>1. Introduction &amp; Scope</h2>
                <p>
                  Welcome to Orynez (&quot;Company&quot;, &quot;we&quot;,
                  &quot;our&quot;, or &quot;us&quot;). We specialize in
                  enterprise custom web application development, software
                  engineering, cloud architecture, digital growth strategies,
                  and technology education programs (&quot;Services&quot;). This
                  Privacy Policy governs all interactions across{' '}
                  <Link href="/">orynez.com</Link>, client portals, APIs, and
                  subdomains.
                </p>
                <p>
                  By accessing our platforms or engaging Orynez for software
                  engineering services, you consent to the data collection and
                  processing practices set forth in this policy.
                </p>
              </section>

              <div
                style={{
                  background: 'linear-gradient(135deg,#f7f3ff,#fff7ed)',
                  border: '1px solid #e9defc',
                  borderLeft: '4px solid #7c3aed',
                  borderRadius: 18,
                  padding: '24px 26px',
                  margin: '36px 0 8px',
                }}>
                <h3 style={{ marginTop: 0 }}>
                  Core Privacy Commitment: Zero Data Monetization
                </h3>
                <p style={{ margin: 0 }}>
                  Orynez never sells, rents, licenses, or trades client codebase
                  data, personal identity credentials, or user activity logs to
                  third-party data brokers or advertisers. All data processing
                  is strictly functional to build, host, and maintain high-grade
                  software solutions.
                </p>
              </div>

              <section id="collection" style={anchor}>
                <h2>2. Information We Collect</h2>
                <p>
                  We collect information to deliver tailored software
                  development, respond to project inquiries, and manage secure
                  user sessions.
                </p>
                <h3>A. Direct Client &amp; Inquiry Submissions</h3>
                <ul>
                  <li>
                    <strong>Account &amp; Contact Info:</strong> Full name,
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
                    <strong>Billing &amp; Financial Data:</strong> Invoicing
                    details, tax identification numbers, and payment tokens
                    handled exclusively via PCI-DSS Level 1 payment processors
                    (e.g. Stripe).
                  </li>
                </ul>
                <h3>B. Automated Technical Telemetry</h3>
                <ul>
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

              <section id="use-cases" style={anchor}>
                <h2>3. How We Use Data &amp; Legal Basis</h2>
                <p>
                  We process data under the following legal bases recognized
                  under GDPR Article 6:
                </p>
                <div className="ix-grid-2" style={{ marginTop: 22 }}>
                  {LEGAL_BASIS.map(([purpose, basis, data, accent]) => (
                    <div
                      key={purpose}
                      className="ix-card"
                      style={{ ...accentVars(accent), padding: 24 }}>
                      <span
                        className="ix-tag"
                        style={{ alignSelf: 'flex-start' }}>
                        {basis}
                      </span>
                      <h3
                        className="ix-h3"
                        style={{ marginTop: 14, fontSize: 19 }}>
                        {purpose}
                      </h3>
                      <p style={{ margin: 0 }}>
                        <strong>Data categories:</strong> {data}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section id="sub-processors" style={anchor}>
                <h2>4. Enterprise Hosting &amp; Sub-Processors</h2>
                <p>
                  Orynez partners with leading cloud providers bound by strict
                  Data Processing Addendums (DPAs) and SOC 2 Type II
                  certifications:
                </p>
                <div className="ix-grid-2" style={{ marginTop: 22 }}>
                  {SUB_PROCESSORS.map(
                    ([name, service, location, standard, accent]) => (
                      <div
                        key={name}
                        className="ix-card"
                        style={{ ...accentVars(accent), padding: 24 }}>
                        <span
                          className="ix-tag"
                          style={{ alignSelf: 'flex-start' }}>
                          {standard}
                        </span>
                        <h3
                          className="ix-h3"
                          style={{ marginTop: 14, fontSize: 19 }}>
                          {name}
                        </h3>
                        <p style={{ margin: 0 }}>
                          {service}
                          <br />
                          <strong>Data location:</strong> {location}
                        </p>
                      </div>
                    ),
                  )}
                </div>
              </section>

              <section id="retention" style={anchor}>
                <h2>5. Data Retention Schedule</h2>
                <p>
                  We store personal and project data only as long as necessary
                  to fulfill contractual obligations or comply with statutory
                  requirements:
                </p>
                <ul>
                  <li>
                    <strong>Active Client Repositories &amp; Assets:</strong>{' '}
                    Retained for the duration of the engagement + 60 days
                    post-offboarding for data transfer verification.
                  </li>
                  <li>
                    <strong>Financial &amp; Invoicing Records:</strong> Retained
                    for 7 years as mandated by tax and corporate auditing laws.
                  </li>
                  <li>
                    <strong>Consultation Inquiry Leads:</strong> Retained for 24
                    months from last contact, unless deletion is requested.
                  </li>
                  <li>
                    <strong>Server &amp; Web Vital Logs:</strong> Automatically
                    purged after 90 days.
                  </li>
                </ul>
              </section>

              <section id="security-measures" style={anchor}>
                <h2>6. Security &amp; Multi-Layer Encryption</h2>
                <p>
                  We apply access controls and least-privilege practices across
                  our development environments. Data in transit is encrypted
                  using TLS, and data at rest is protected by the encryption
                  provided by our hosting and database platforms where enabled.
                </p>
                <p>
                  For more detail on our security practices, vulnerability
                  reporting, and hosting protections, visit our dedicated{' '}
                  <Link href="/security">Security page</Link>.
                </p>
              </section>

              <section id="cookies-prefs" style={anchor}>
                <h2>7. Cookies &amp; Interactive Preferences</h2>
                <p>
                  Essential cookies are required for security and core
                  navigation, while performance cookies help us optimize load
                  speeds. The cookie categories we use are:
                </p>
                <div style={{ display: 'grid', gap: 14, marginTop: 20 }}>
                  {COOKIES.map(([name, desc, accent]) => (
                    <div
                      key={name}
                      className="ix-card"
                      style={{ ...accentVars(accent), padding: '20px 24px' }}>
                      <h3
                        className="ix-h3"
                        style={{ fontSize: 18, marginBottom: 6 }}>
                        {name}
                      </h3>
                      <p style={{ margin: 0 }}>{desc}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section id="your-rights" style={anchor}>
                <h2>8. Your Rights (GDPR, CCPA &amp; Global Laws)</h2>
                <p>
                  Depending on your jurisdiction, you hold the following
                  explicit rights regarding your personal information:
                </p>
                <ul>
                  <li>
                    <strong>Right to Access:</strong> Receive a complete copy of
                    personal data stored by Orynez.
                  </li>
                  <li>
                    <strong>
                      Right to Erasure (&quot;Right to be Forgotten&quot;):
                    </strong>{' '}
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
                <p>
                  To exercise these rights - export, deletion, opt-out of direct
                  communication, or correction of an inaccurate record - email
                  us at{' '}
                  <a href="mailto:contact@orynez.com?subject=Privacy%20request">
                    contact@orynez.com
                  </a>{' '}
                  with your name, email address, request type, and any project
                  name or email accounts associated with your data.
                </p>
              </section>

              <section id="updates-contact" style={anchor}>
                <h2>9. Policy Updates &amp; Legal Contact</h2>
                <p>
                  Orynez reviews this policy annually. Significant modifications
                  will be announced via website notice or direct email to
                  registered clients.
                </p>
                <p>
                  Data controller: <strong>Orynez</strong> -{' '}
                  <a href="mailto:contact@orynez.com">contact@orynez.com</a>.
                  For formal data privacy inquiries, GDPR subject access
                  requests, or vendor DPA execution, contact our team at that
                  address.
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>

      <IxCTA
        title={
          <>
            Questions about your <span className="ix-grad">data?</span>
          </>
        }
        sub="For privacy inquiries, data export or deletion requests, or vendor DPA questions, write to contact@orynez.com and our team will respond."
        primaryLabel="Email contact@orynez.com"
        primaryHref="mailto:contact@orynez.com?subject=Privacy%20request"
        secondaryLabel="Read our Security page"
        secondaryHref="/security"
      />
    </div>
  );
}
