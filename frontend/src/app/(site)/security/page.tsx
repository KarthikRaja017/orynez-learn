'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ClipboardCheck,
  DatabaseBackup,
  KeyRound,
  Lock,
  Scale,
  ServerCog,
} from 'lucide-react';
import {
  IxCTA,
  IxFaq,
  IxHead,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const PRACTICES = [
  {
    icon: Lock,
    badge: 'Encryption in Transit',
    title: 'Data Encryption',
    desc: 'HTTPS/TLS encryption for data in transit, with encryption at rest provided by our hosting and database platforms where enabled for a deployment.',
    accent: '#7c3aed',
  },
  {
    icon: ServerCog,
    badge: 'Hosting Platform Protections',
    title: 'Cloud Hosting Isolation',
    desc: 'Cloud infrastructure with the network isolation, managed firewall and DDoS protections provided by our hosting platforms, configured per deployment.',
    accent: '#f97316',
  },
  {
    icon: KeyRound,
    badge: 'RBAC & Least Privilege',
    title: 'Identity & Access Control',
    desc: 'Role-based access control in the products we build, least-privilege access to systems and data, and multi-factor authentication where the platform supports it.',
    accent: '#0d9488',
  },
  {
    icon: ClipboardCheck,
    badge: 'Secure Development',
    title: 'Code & Dependency Checks',
    desc: 'Code review before release, keeping dependencies up to date, and automated checks for common issues and exposed secrets where configured in a project pipeline.',
    accent: '#db2777',
  },
  {
    icon: DatabaseBackup,
    badge: 'Backups & Recovery Planning',
    title: 'Disaster Recovery & Availability',
    desc: 'Managed backups and recovery planning appropriate to each deployment, agreed with the client for their system.',
    accent: '#2563eb',
  },
  {
    icon: Scale,
    badge: 'Security-First Engineering',
    title: 'Regulatory & Compliance Readiness',
    desc: 'Architectures engineered with recognised security practices - access control, encryption in transit, audit logging and least-privilege access. We do not claim SOC 2 or ISO certification.',
    accent: '#7c3aed',
  },
];

const PIPELINE = [
  [
    'Commit & Isolation',
    'Private Git repositories, with developer MFA and branch protections where configured.',
  ],
  [
    'Code Review & Checks',
    'Review and automated checks for common issues such as injection, XSS, and secret leaks where configured.',
  ],
  [
    'Dependency Review',
    'Reviewing and updating open-source dependencies, including known-vulnerability checks where tooling is configured.',
  ],
  [
    'Staging Test',
    'Testing in a staging environment separate from production before release.',
  ],
  [
    'Release & Rollback',
    'Planned deployments with a rollback path if a release needs to be reverted.',
  ],
];

const DATA_HANDLING = [
  {
    name: 'SOC 2 Type II',
    status: 'Practices aligned - not certified',
    scope:
      'Security, availability, and confidentiality practices inform how we build and run systems; Orynez itself is not SOC 2 certified.',
    accent: '#7c3aed',
  },
  {
    name: 'ISO/IEC 27001',
    status: 'Practices aligned - not certified',
    scope:
      'Information-security management and risk-governance practices inform our work; Orynez itself is not ISO/IEC 27001 certified.',
    accent: '#f97316',
  },
  {
    name: 'DPDP Act, 2023 & IT Act',
    status: 'Indian law framework',
    scope:
      'Personal data handling, Data Principal rights, grievance redressal and reasonable security practices as described in our Privacy Policy.',
    accent: '#0d9488',
  },
  {
    name: 'Payments via PCI-DSS Providers',
    status: 'Via payment gateways (e.g. Razorpay)',
    scope:
      'Card payments are processed by the payment gateway; card details are handled by the gateway, not stored by Orynez.',
    accent: '#db2777',
  },
];

const FAQ = [
  {
    q: 'Is Orynez SOC 2 or ISO 27001 certified?',
    a: 'No. We do not claim SOC 2 or ISO certification. Our engineering practices are informed by recognised security practices - access control, encryption in transit, least-privilege access and audit logging - and we are happy to describe the practices behind a specific deployment.',
  },
  {
    q: 'How do I report a security vulnerability?',
    a: 'Email orynez.team@gmail.com, or use the report form on this page, which opens your email app addressed to us. Please include the affected component, a summary of the finding, and steps to reproduce it.',
  },
  {
    q: 'How are card payments handled?',
    a: 'Payments run through payment gateways such as Razorpay. Card details are handled by the gateway provider; Orynez does not store card numbers.',
  },
  {
    q: 'What happens if there is a data breach?',
    a: 'We will contain and investigate the incident and notify the Data Protection Board of India, affected individuals, CERT-In and other authorities in the manner and timelines required by applicable Indian law.',
  },
  {
    q: 'Can you answer a vendor security questionnaire?',
    a: 'Yes - talk to us about the security practices behind our products, vendor questionnaires, and support arrangements for your deployment. Answers are based on the actual deployment, not generic certification claims.',
  },
];

export default function SecurityPage() {
  const [form, setForm] = useState({
    researcherName: '',
    email: '',
    severity: 'Medium',
    targetComponent: 'Web Application / API',
    summary: '',
    stepsToReproduce: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.summary) return;
    // Honest channel: compose an email to the team (no fake local triage).
    const subject = encodeURIComponent(
      `Security report (${form.severity}) - ${form.targetComponent}`,
    );
    const body = encodeURIComponent(
      `Researcher: ${form.researcherName}\nEmail: ${form.email}\nSeverity: ${form.severity}\nComponent: ${form.targetComponent}\n\nSummary:\n${form.summary}\n\nSteps to reproduce:\n${form.stepsToReproduce}`,
    );
    window.location.href = `mailto:orynez.team@gmail.com?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <div className="ix-wrap">
      <IxMotion />
      <IxHero
        center
        num="08"
        ghost="Security"
        image={{
          src: '/site/webapp.webp',
          alt: 'Orynez security practices',
          label: 'Security-first engineering',
        }}
        eyebrow="Security at Orynez"
        title={
          <>
            Security &amp; <span className="ix-grad">Compliance</span>
          </>
        }
        sub="How Orynez protects client data, application codebases, and cloud deployments - with access control, encryption in transit, and security-first engineering practices.">
        <div className="ix-chips ix-reveal ix-d3">
          <span className="ix-chip" style={accentVars('#7c3aed')}>
            <span className="ix-dot" />
            Security-First Engineering
          </span>
          <span className="ix-chip" style={accentVars('#f97316')}>
            <span className="ix-dot" />
            Encryption in transit
          </span>
          <span className="ix-chip" style={accentVars('#0d9488')}>
            <span className="ix-dot" />
            Backups &amp; Recovery
          </span>
          <a
            className="ix-chip"
            style={accentVars('#db2777')}
            href="mailto:orynez.team@gmail.com">
            <span className="ix-dot" />
            orynez.team@gmail.com
          </a>
        </div>
      </IxHero>

      <IxMarquee
        items={[
          { label: 'Access Control', accent: '#7c3aed' },
          { label: 'Encryption in Transit', accent: '#f97316' },
          { label: 'Least-Privilege Access', accent: '#0d9488' },
          { label: 'Code Review', accent: '#db2777' },
          { label: 'Dependency Updates', accent: '#2563eb' },
          { label: 'Backups & Recovery', accent: '#7c3aed' },
          { label: 'Responsible Disclosure', accent: '#f97316' },
        ]}
      />

      {/* (01) Practices */}
      <section className="ix-section">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Our Practices"
            center
            title={
              <>
                Built-in security at{' '}
                <span className="ix-grad">every layer</span> of code
              </>
            }
            sub="From initial architectural blueprints to live production environments, security is integrated directly into our software development lifecycle."
          />
          <div className="ix-grid-3">
            {PRACTICES.map((p, i) => (
              <div
                key={p.title}
                className={`ix-card ix-reveal ix-d${(i % 3) + 1}`}
                data-tilt
                style={accentVars(p.accent)}>
                <div className="ix-icon">
                  <p.icon size={26} strokeWidth={2} />
                </div>
                <span className="ix-tag" style={{ alignSelf: 'flex-start' }}>
                  {p.badge}
                </span>
                <h3 className="ix-h3" style={{ marginTop: 14 }}>
                  {p.title}
                </h3>
                <p style={{ margin: 0 }}>{p.desc}</p>
              </div>
            ))}
          </div>

          <div
            className="ix-steps ix-steps-5 ix-reveal"
            style={{ marginTop: 72 }}>
            {PIPELINE.map(([title, desc], i) => (
              <div key={title} className="ix-step">
                <span className="ix-step-ghost">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
          <p
            className="ix-sub ix-reveal"
            style={{
              margin: '36px auto 0',
              textAlign: 'center',
              fontSize: 15,
            }}>
            Our release pipeline: client code is reviewed and checked before it
            reaches production, with the exact tooling configured per project.
          </p>
        </div>
      </section>

      {/* (02) Data handling */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="02"
            label="Data Handling"
            center
            title={
              <>
                Compliance, stated <span className="ix-grad">honestly</span>
              </>
            }
            sub="Where our practices align with recognised frameworks, where they do not amount to certification, and how payments and privacy rights are handled."
          />
          <div className="ix-grid-2">
            {DATA_HANDLING.map((row, i) => (
              <div
                key={row.name}
                className={`ix-card ix-reveal ix-d${(i % 2) + 1}`}
                data-tilt
                style={accentVars(row.accent)}>
                <span className="ix-tag" style={{ alignSelf: 'flex-start' }}>
                  {row.status}
                </span>
                <h3 className="ix-h3" style={{ marginTop: 14 }}>
                  {row.name}
                </h3>
                <p style={{ margin: 0 }}>{row.scope}</p>
              </div>
            ))}
          </div>
          <p
            className="ix-reveal"
            style={{
              textAlign: 'center',
              marginTop: 32,
              color: '#57536e',
              fontSize: 15.5,
            }}>
            How personal data is collected, retained and deleted is described in
            our{' '}
            <Link href="/privacy" className="ix-link">
              Privacy Policy
            </Link>
            .
          </p>

          {/* Responsible disclosure + report form */}
          <div className="ix-prose" style={{ marginTop: 64 }}>
            <div className="ix-prose-card ix-reveal">
              <span className="ix-secnum">Responsible Disclosure</span>
              <h2 style={{ marginTop: 16 }}>Report a vulnerability</h2>
              <p>
                If you are a security researcher and believe you have identified
                a potential vulnerability in any Orynez digital property or
                application endpoint, we encourage you to report it to us.
                Submitting this form opens your email app addressed to
                orynez.team@gmail.com - please press send to deliver your report.
                You can also email us directly at{' '}
                <a href="mailto:orynez.team@gmail.com">orynez.team@gmail.com</a>.
              </p>

              {submitted && (
                <p
                  role="status"
                  style={{
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    color: '#065f46',
                    borderRadius: 14,
                    padding: '14px 18px',
                    fontWeight: 600,
                  }}>
                  Opening your email app… please press send so the report
                  reaches orynez.team@gmail.com.
                </p>
              )}

              <form
                className="ix-form"
                onSubmit={handleSubmit}
                style={{ marginTop: 24 }}>
                <div className="ix-form-2">
                  <div className="ix-field">
                    <label htmlFor="sec-name">
                      Researcher / Contact Name *
                    </label>
                    <input
                      id="sec-name"
                      type="text"
                      required
                      placeholder="Your name or handle"
                      value={form.researcherName}
                      onChange={(e) =>
                        setForm({ ...form, researcherName: e.target.value })
                      }
                    />
                  </div>
                  <div className="ix-field">
                    <label htmlFor="sec-email">Contact Email *</label>
                    <input
                      id="sec-email"
                      type="email"
                      required
                      placeholder="researcher@domain.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="ix-form-2">
                  <div className="ix-field">
                    <label htmlFor="sec-severity">Estimated Severity</label>
                    <select
                      id="sec-severity"
                      value={form.severity}
                      onChange={(e) =>
                        setForm({ ...form, severity: e.target.value })
                      }>
                      <option value="Low">Low (Informational)</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                  <div className="ix-field">
                    <label htmlFor="sec-component">Target Component</label>
                    <select
                      id="sec-component"
                      value={form.targetComponent}
                      onChange={(e) =>
                        setForm({ ...form, targetComponent: e.target.value })
                      }>
                      <option value="Web Application / API">
                        Web Application / API
                      </option>
                      <option value="Cloud Infrastructure">
                        Cloud Infrastructure
                      </option>
                      <option value="Authentication Subsystem">
                        Authentication Subsystem
                      </option>
                      <option value="Other Property">
                        Other Digital Property
                      </option>
                    </select>
                  </div>
                </div>
                <div className="ix-field">
                  <label htmlFor="sec-summary">Summary of Finding *</label>
                  <input
                    id="sec-summary"
                    type="text"
                    required
                    placeholder="Brief description of the issue"
                    value={form.summary}
                    onChange={(e) =>
                      setForm({ ...form, summary: e.target.value })
                    }
                  />
                </div>
                <div className="ix-field">
                  <label htmlFor="sec-steps">
                    Steps to Reproduce &amp; Proof of Concept
                  </label>
                  <textarea
                    id="sec-steps"
                    rows={4}
                    required
                    placeholder="Provide request details or reproduction steps..."
                    value={form.stepsToReproduce}
                    onChange={(e) =>
                      setForm({ ...form, stepsToReproduce: e.target.value })
                    }
                  />
                </div>
                <div>
                  <button type="submit" className="ix-btn ix-btn-primary">
                    Send Security Report →
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead
            num="04"
            label="Questions"
            center
            title={
              <>
                Security <span className="ix-grad">FAQ</span>
              </>
            }
          />
          <IxFaq items={FAQ} />
        </div>
      </section>

      <IxCTA
        title={
          <>
            Questions about our{' '}
            <span className="ix-grad">security practices?</span>
          </>
        }
        sub="Talk to us about the security practices behind our products, vendor questionnaires, and support arrangements for your deployment."
        primaryLabel="Ask About Our Security Practices"
        primaryHref="mailto:orynez.team@gmail.com"
        secondaryLabel="Talk to Our Team"
        secondaryHref="/contact?type=Custom Software"
      />
    </div>
  );
}
