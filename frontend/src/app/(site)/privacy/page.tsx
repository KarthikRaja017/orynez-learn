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
  { id: 'your-rights', label: '8. Your Rights under DPDP Act', accent: '#0d9488' },
  { id: 'updates-contact', label: '9. Grievance & Contact', accent: '#db2777' },
];

const LEGAL_BASIS = [
  [
    'Responding to Enquiries',
    'Consent and Legitimate Use',
    'Name, email, company, enquiry and project details you share',
    '#7c3aed',
  ],
  [
    'Delivering Services and Products',
    'Consent, Contract and Legitimate Use',
    'Account, project and support information needed for the service',
    '#f97316',
  ],
  [
    'Invoicing and Legal Compliance',
    'Legal Obligation',
    'Billing details and transaction records required by Indian law',
    '#0d9488',
  ],
  [
    'Security and Fraud Prevention',
    'Legitimate Use',
    'IP address, device and log data needed to protect our systems',
    '#db2777',
  ],
];

const SUB_PROCESSORS = [
  [
    'Vercel',
    'Website and frontend hosting',
    'Provider regions',
    'Hosting provider',
    '#7c3aed',
  ],
  [
    'Render',
    'Backend application hosting where deployed',
    'Provider regions',
    'Hosting provider',
    '#f97316',
  ],
  [
    'Supabase',
    'Database and storage where deployed',
    'Provider regions',
    'Database provider',
    '#0d9488',
  ],
  [
    'Google',
    'Email, forms, sheets and file services where used',
    'Provider regions',
    'Productivity provider',
    '#db2777',
  ],
  [
    'Razorpay',
    'Payment processing where enabled',
    'India and provider regions',
    'Payment gateway',
    '#2563eb',
  ],
];

const COOKIES = [
  [
    'Essential Cookies',
    'Required for session state, security and navigation where you sign in.',
    '#7c3aed',
  ],
  [
    'Preference Storage',
    'Remembers basic choices such as dismissing a notice, where used.',
    '#f97316',
  ],
  [
    'Analytics',
    'We will update this policy and seek consent where required before using non-essential analytics or marketing cookies.',
    '#db2777',
  ],
];

const anchor: React.CSSProperties = { scrollMarginTop: 148 };

function Contents() {
  return (
    <nav
      aria-label="Privacy policy contents"
      style={{
        position: 'sticky',
        top: 72,
        zIndex: 5,
        display: 'flex',
        gap: 10,
        maxWidth: '100%',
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
        sub="How Orynez, based in Chennai, India, collects, uses, shares and protects personal data under the Digital Personal Data Protection Act, 2023 and applicable Indian law.">
        <div className="ix-chips ix-reveal ix-d3">
          <span className="ix-chip" style={accentVars('#7c3aed')}>
            <span className="ix-dot" />
            Last Updated: 23 December 2026
          </span>
          <span className="ix-chip" style={accentVars('#f97316')}>
            <span className="ix-dot" />
            Zero data monetization
          </span>
          <a
            className="ix-chip"
            style={accentVars('#0d9488')}
            href="mailto:orynez.team@gmail.com">
            <span className="ix-dot" />
            orynez.team@gmail.com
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
                  Orynez (&quot;Orynez&quot;, &quot;we&quot;, &quot;us&quot;) is a
                  technology services and products business based in Chennai,
                  Tamil Nadu, India. For personal data covered by this policy,
                  Orynez acts as the Data Fiduciary under the Digital Personal
                  Data Protection Act, 2023 (&quot;DPDP Act&quot;). This policy
                  also reflects the Information Technology Act, 2000 and the
                  SPDI Rules, 2011 where they apply.
                </p>
                <p>
                  This policy covers <Link href="/">orynez.com</Link>, our
                  enquiry and contact forms, and Orynez products and services
                  where this policy is linked. A product or client engagement
                  may have its own privacy notice or contract terms, which will
                  apply in addition to, or instead of, this policy for that
                  service.
                </p>
                <p>
                  We process personal data only for the purposes described
                  here, with your consent or for a legitimate use permitted by
                  the DPDP Act. Our services are not directed at children
                  under 18. Where a service is offered to a child, we will
                  obtain verifiable consent of a parent or lawful guardian as
                  required by law.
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
                <h3>A. Information you give us</h3>
                <ul>
                  <li><strong>Contact and enquiry details:</strong> name, email address, phone number if shared, company name and the message or project details you submit.</li>
                  <li><strong>Account and service details:</strong> login identifiers, role, course, order or project information needed to provide a product or service you use.</li>
                  <li><strong>Billing details:</strong> invoice name, address and tax details where required. Card and bank credentials are entered with the payment gateway, not stored by Orynez.</li>
                </ul>
                <p>
                  Please do not send passwords, API keys or other secrets
                  through website forms or ordinary email. Where access is
                  needed for a project, we will agree a secure method.
                </p>
                <h3>B. Information collected automatically</h3>
                <ul>
                  <li><strong>Technical logs:</strong> IP address, browser and device type, pages visited, timestamps and error logs, used for security, debugging and service operation.</li>
                  <li><strong>Cookies and similar storage:</strong> as described in Section 7.</li>
                </ul>
              </section>

              <section id="use-cases" style={anchor}>
                <h2>3. How We Use Data</h2>
                <p>
                  We use personal data to respond to enquiries, provide and
                  support our products and services, manage accounts and
                  billing, secure our systems, and meet legal obligations.
                  Where processing is based on consent, you may withdraw that
                  consent at any time by writing to us; withdrawal does not
                  affect processing already carried out lawfully.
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
                <h2>4. Service Providers &amp; Sharing</h2>
                <p>
                  We share personal data only with service providers who help
                  us run our website, products and business operations, under
                  contractual confidentiality and security obligations, and
                  where disclosure is required by law or a lawful authority.
                  Providers we may use include:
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
                <p>
                  Some providers may process data outside India. Where that
                  happens, we take reasonable steps to ensure the transfer is
                  permitted under the DPDP Act and applicable Indian law.
                </p>
              </section>

              <section id="retention" style={anchor}>
                <h2>5. Data Retention</h2>
                <p>
                  We retain personal data only for as long as needed for the
                  purpose for which it was collected, to provide the service,
                  or to meet a legal obligation. When the purpose is served
                  and retention is no longer required by law, we erase or
                  anonymise the data within a reasonable period.
                </p>
                <ul>
                  <li><strong>Enquiries:</strong> retained while we respond and follow up, then erased or archived as business records where needed.</li>
                  <li><strong>Accounts and projects:</strong> retained for the duration of the account or engagement and a reasonable period after closure for support, disputes and records.</li>
                  <li><strong>Billing and tax records:</strong> retained for the period required under Indian tax and accounting law.</li>
                  <li><strong>Security logs:</strong> retained for a limited period for security and debugging, then deleted or anonymised.</li>
                </ul>
              </section>

              <section id="security-measures" style={anchor}>
                <h2>6. Security &amp; Breach Notification</h2>
                <p>
                  We apply reasonable security practices and procedures,
                  including access control, least-privilege access, encryption
                  in transit using TLS, and the security features of our
                  hosting and database providers where enabled.
                </p>
                <p>
                  If a personal data breach occurs, we will notify the Data
                  Protection Board of India and affected Data Principals, and
                  report to CERT-In or other authorities, in the manner and
                  timelines required by applicable Indian law.
                </p>
                <p>
                  For more detail, visit our <Link href="/security">Security page</Link>.
                </p>
              </section>

              <section id="cookies-prefs" style={anchor}>
                <h2>7. Cookies &amp; Preferences</h2>
                <p>
                  You can control cookies through your browser settings.
                  Blocking essential cookies may affect sign-in and core
                  features. The categories relevant to this website are:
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
                <h2>8. Your Rights under the DPDP Act</h2>
                <p>As a Data Principal, you have the right to:</p>
                <ul>
                  <li><strong>Access:</strong> obtain a summary of your personal data being processed and the processing activities.</li>
                  <li><strong>Correction and erasure:</strong> request correction, completion, updating or erasure of your personal data, subject to legal retention duties.</li>
                  <li><strong>Withdraw consent:</strong> withdraw consent for processing based on consent, with the consequences explained at the time.</li>
                  <li><strong>Grievance redressal:</strong> raise a grievance with us first, and approach the Data Protection Board of India if it is not resolved.</li>
                  <li><strong>Nominate:</strong> nominate another individual to exercise your rights in the event of death or incapacity, as provided by the DPDP Act.</li>
                </ul>
                <p>
                  To exercise a right, email{' '}
                  <a href="mailto:orynez.team@gmail.com?subject=Privacy%20request">orynez.team@gmail.com</a>{' '}
                  from your registered email where possible, with enough detail
                  for us to verify your identity and locate your data. We will
                  respond within the timelines required by applicable law.
                </p>
              </section>

              <section id="updates-contact" style={anchor}>
                <h2>9. Grievance, Updates &amp; Contact</h2>
                <p>
                  For privacy questions or grievances, contact our Grievance
                  Officer at{' '}
                  <a href="mailto:orynez.team@gmail.com?subject=Privacy%20grievance">orynez.team@gmail.com</a>.
                  Orynez, Chennai, Tamil Nadu, India. We aim to acknowledge a
                  grievance within 48 hours and resolve it within 30 days,
                  or sooner where law requires.
                </p>
                <p>
                  We may update this policy when our services or the law
                  change. The updated version will be posted on this page with
                  a revised date, and material changes will be communicated
                  where required.
                </p>
                <p>
                  Note for final publication: our registered office address,
                  GST and CIN details, if applicable, are to be confirmed and
                  added after review by Indian legal counsel. This policy
                  should receive final legal review before being relied on as
                  a complete compliance statement.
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
        sub="For privacy inquiries, data export or deletion requests, or vendor DPA questions, write to orynez.team@gmail.com and our team will respond."
        primaryLabel="Email orynez.team@gmail.com"
        primaryHref="mailto:orynez.team@gmail.com?subject=Privacy%20request"
        secondaryLabel="Read our Security page"
        secondaryHref="/security"
      />
    </div>
  );
}
