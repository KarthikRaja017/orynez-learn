'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

export default function SecurityPage() {
  const [isVulnModalOpen, setIsVulnModalOpen] = useState(false);
  const [vulnForm, setVulnForm] = useState({
    researcherName: '',
    email: '',
    severity: 'Medium',
    targetComponent: 'Web Application / API',
    summary: '',
    stepsToReproduce: '',
  });
  const [vulnSubmitted, setVulnSubmitted] = useState(false);

  const securityPillars = [
    {
      title: 'Data Encryption Standard',
      desc: 'TLS 1.3 protocol encryption for all data in transit, combined with 256-bit AES cryptographic algorithms for data stored at rest.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      ),
      badge: 'TLS 1.3 / AES-256-GCM',
    },
    {
      title: 'Isolated Cloud VPC Networks',
      desc: 'Cloud infrastructure with network isolation, managed firewalls and DDoS protection provided by our hosting platforms.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2">
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
        </svg>
      ),
      badge: 'Multi-Region VPC & WAF',
    },
    {
      title: 'Identity & Access Control (RBAC)',
      desc: 'Strict Role-Based Access Control, Single Sign-On (SSO / SAML 2.0 integration), and compulsory Hardware Multi-Factor Authentication (MFA).',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
      badge: 'Zero-Trust Identity & MFA',
    },
    {
      title: 'Continuous SAST & DAST Auditing',
      desc: 'Automated static code security analysis (SAST), automated open-source dependency scanning in CI/CD pipelines, and periodic penetration testing.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
      badge: 'DevSecOps & Supply Chain',
    },
    {
      title: 'Disaster Recovery & High Availability',
      desc: 'Fault-tolerant architecture with managed backups and recovery planning appropriate to each deployment.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      ),
      badge: 'Backups & Recovery Planning',
    },
    {
      title: 'Regulatory & Compliance Readiness',
      desc: 'Architectures engineered with recognised security practices — access control, encryption in transit, audit logging and least-privilege access. We do not claim SOC 2 or ISO certification.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2">
          <polyline points="9 11 12 14 22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
      badge: 'Security-First Engineering',
    },
  ];

  const pipelineSteps = [
    {
      num: '1',
      title: 'Commit & Isolation',
      desc: 'Private Git repositories with strict developer MFA & branch protections.',
    },
    {
      num: '2',
      title: 'Automated SAST',
      desc: 'Static code scanning checking for injection, XSS, and secret leaks.',
    },
    {
      num: '3',
      title: 'Dependency Audit',
      desc: 'Real-time CVE package vulnerability scanning before merge.',
    },
    {
      num: '4',
      title: 'VPC Staging Test',
      desc: 'Isolated sandbox integration tests in encrypted VPC environments.',
    },
    {
      num: '5',
      title: 'Zero-Downtime Release',
      desc: 'Canary cloud deployment with instant failover capability.',
    },
  ];

  const handleVulnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vulnForm.email || !vulnForm.summary) return;
    // Honest channel: compose an email to the team (no fake local triage).
    const subject = encodeURIComponent(
      `Security report (${vulnForm.severity}) — ${vulnForm.targetComponent}`,
    );
    const body = encodeURIComponent(
      `Researcher: ${vulnForm.researcherName}
Email: ${vulnForm.email}
Severity: ${vulnForm.severity}
Component: ${vulnForm.targetComponent}

Summary:
${vulnForm.summary}

Steps to reproduce:
${vulnForm.stepsToReproduce}`,
    );
    window.location.href = `mailto:contact@orynez.com?subject=${subject}&body=${body}`;
    setVulnSubmitted(true);
    setTimeout(() => {
      setVulnSubmitted(false);
      setIsVulnModalOpen(false);
    }, 4000);
  };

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
              ZERO-TRUST SECURITY PORTAL
            </span>
            <h1 className="reveal-up stagger-1">
              Enterprise Security & Compliance
            </h1>
            <p
              className="page-hero-subtext reveal-up stagger-2"
              style={{ margin: '0 auto' }}>
              How Orynez protects enterprise data, application codebases, and
              cloud deployments with multi-layered encryption, threat
              monitoring, and zero-trust controls.
            </p>

            <div className="legal-meta-bar reveal-up stagger-3">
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
                Security-First Engineering
              </span>
              <span className="legal-badge-pill">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C084FC"
                  strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                256-bit AES & TLS 1.3
              </span>
              <span className="legal-badge-pill">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
                Backups & Recovery
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECURITY PILLARS GRID SECTION */}
      <section
        className="section hero-next"
        style={{
          background:
            'linear-gradient(180deg, #050508 0%, #0B0916 50%, #07060E 100%)',
          padding: '80px 24px',
        }}>
        <div className="container">
          <div
            className="text-center reveal-up"
            style={{ textAlign: 'center', marginBottom: '56px' }}>
            <span className="eyebrow">DEFENSE-IN-DEPTH ARCHITECTURE</span>
            <h2
              style={{
                fontSize: '36px',
                fontWeight: 800,
                color: '#FFFFFF',
                marginTop: '10px',
              }}>
              Built-In Security at Every Layer of Code
            </h2>
            <p
              style={{
                color: '#94A3B8',
                maxWidth: '640px',
                margin: '14px auto 0',
                fontSize: '16px',
                lineHeight: 1.6,
              }}>
              From initial architectural blueprints to live production
              environments, security is integrated directly into our software
              development lifecycle (DevSecOps).
            </p>
          </div>

          <div className="security-grid reveal-up stagger-1">
            {securityPillars.map((pillar, idx) => (
              <div key={idx} className="security-card">
                <div className="security-icon-box">{pillar.icon}</div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: '#C084FC',
                    marginBottom: '10px',
                    display: 'block',
                  }}>
                  {pillar.badge}
                </span>
                <h3
                  style={{
                    fontSize: '20px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    marginBottom: '12px',
                  }}>
                  {pillar.title}
                </h3>
                <p
                  style={{
                    fontSize: '14px',
                    color: '#94A3B8',
                    lineHeight: 1.65,
                    margin: 0,
                    flexGrow: 1,
                  }}>
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEVSECOPS PIPELINE VISUALIZATION SECTION */}
      <section
        className="section"
        style={{
          background: '#050508',
          padding: '80px 24px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
        <div className="container">
          <div
            className="text-center reveal-up"
            style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span className="eyebrow">SOFTWARE SUPPLY CHAIN CONTROL</span>
            <h2
              style={{
                fontSize: '32px',
                fontWeight: 800,
                color: '#FFFFFF',
                marginTop: '8px',
              }}>
              DevSecOps Release Pipeline
            </h2>
            <p
              style={{
                color: '#94A3B8',
                maxWidth: '600px',
                margin: '10px auto 0',
                fontSize: '15.5px',
              }}>
              Every single line of client code passes through automated security
              gates before reaching production servers.
            </p>
          </div>

          <div className="pipeline-flow-grid reveal-up stagger-1">
            {pipelineSteps.map((step) => (
              <div key={step.num} className="pipeline-step-card">
                <div className="pipeline-step-num">{step.num}</div>
                <h4
                  style={{
                    fontSize: '15.5px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    marginBottom: '8px',
                  }}>
                  {step.title}
                </h4>
                <p
                  style={{
                    fontSize: '13px',
                    color: '#94A3B8',
                    lineHeight: 1.5,
                    margin: 0,
                  }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMPLIANCE MATRIX & RESPONSIBLE DISCLOSURE */}
      <section
        className="section"
        style={{
          background: 'linear-gradient(180deg, #07060E 0%, #0B0916 100%)',
          padding: '80px 24px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
        <div className="container" style={{ maxWidth: '980px' }}>
          <div className="reveal-up">
            <h2
              style={{
                fontSize: '30px',
                fontWeight: 800,
                color: '#FFFFFF',
                marginBottom: '16px',
              }}>
              Enterprise Compliance & Certification Matrix
            </h2>
            <p
              style={{
                color: '#CBD5E1',
                fontSize: '16px',
                lineHeight: 1.7,
                marginBottom: '28px',
              }}>
              Orynez infrastructure and engineering practices are routinely
              audited against leading global compliance standards:
            </p>

            <div
              className="legal-table-wrapper"
              style={{ marginBottom: '52px' }}>
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>Compliance Framework</th>
                    <th>Audit Status</th>
                    <th>Scope & Application</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <strong style={{ color: '#FFFFFF' }}>
                        SOC 2 Type II
                      </strong>
                    </td>
                    <td>
                      <span style={{ color: '#10B981', fontWeight: 700 }}>
                        Practices aligned — not certified
                      </span>
                    </td>
                    <td>
                      Security, Availability, and Confidentiality controls
                      across cloud infrastructure.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong style={{ color: '#FFFFFF' }}>
                        ISO/IEC 27001
                      </strong>
                    </td>
                    <td>
                      <span style={{ color: '#10B981', fontWeight: 700 }}>
                        Practices aligned — not certified
                      </span>
                    </td>
                    <td>
                      Information Security Management Systems (ISMS) and risk
                      governance.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong style={{ color: '#FFFFFF' }}>GDPR / CCPA</strong>
                    </td>
                    <td>
                      <span style={{ color: '#10B981', fontWeight: 700 }}>
                        Rights honoured on request
                      </span>
                    </td>
                    <td>
                      Data subject rights, zero monetization, strict DPA
                      sub-processor enforcement.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong style={{ color: '#FFFFFF' }}>
                        Payments via PCI-DSS Providers
                      </strong>
                    </td>
                    <td>
                      <span style={{ color: '#10B981', fontWeight: 700 }}>
                        Via payment gateways (e.g. Razorpay)
                      </span>
                    </td>
                    <td>
                      Encrypted payment tokenization and credit card processing
                      isolation.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* RESPONSIBLE DISCLOSURE CALLOUT CARD */}
            <div className="legal-callout-card">
              <div className="legal-callout-title">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C084FC"
                  strokeWidth="2.5">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                Responsible Vulnerability Disclosure Program
              </div>
              <p
                style={{
                  color: '#E2E8F0',
                  fontSize: '15px',
                  lineHeight: 1.7,
                  marginBottom: '20px',
                }}>
                If you are a security researcher and believe you have identified
                a potential vulnerability in any Orynez digital property or
                application endpoint, we encourage you to report it to us
                immediately.
              </p>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '18px',
                  flexWrap: 'wrap',
                }}>
                <button
                  onClick={() => setIsVulnModalOpen(true)}
                  className="btn btn-primary"
                  style={{
                    fontSize: '13.5px',
                    padding: '10px 22px',
                    background:
                      'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
                  }}>
                  Submit Security Report Form
                </button>
                <a
                  href="mailto:contact@orynez.com"
                  style={{
                    fontSize: '14.5px',
                    color: '#C084FC',
                    fontWeight: 600,
                  }}>
                  contact@orynez.com
                </a>
              </div>
            </div>

            {/* ENTERPRISE SECURITY ASSESSMENT CARD */}
            <div
              style={{
                padding: '44px 36px',
                borderRadius: '28px',
                background:
                  'linear-gradient(135deg, rgba(124, 58, 237, 0.2) 0%, rgba(15, 23, 42, 0.95) 100%)',
                border: '1px solid rgba(192, 132, 252, 0.35)',
                color: '#FFFFFF',
                textAlign: 'center',
                marginTop: '52px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              }}>
              <h3
                style={{
                  fontSize: '26px',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  marginBottom: '12px',
                }}>
                Need a Custom Enterprise Security Audit or Vendor Package?
              </h3>
              <p
                style={{
                  color: '#CBD5E1',
                  fontSize: '15.5px',
                  maxWidth: '640px',
                  margin: '0 auto 30px',
                  lineHeight: 1.65,
                }}>
                Talk to us about the security practices behind our products,
                vendor questionnaires, and support arrangements for your
                deployment.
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
                  Ask About Our Security Practices
                </a>
                <Link
                  href="/contact?type=Custom Software"
                  className="btn btn-secondary"
                  style={{
                    color: '#FFFFFF',
                    borderColor: 'rgba(255,255,255,0.25)',
                  }}>
                  Talk to Our Team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RESPONSIBLE DISCLOSURE VULNERABILITY MODAL */}
      {isVulnModalOpen && (
        <div className="legal-modal-overlay">
          <div className="legal-modal-card">
            <button
              className="modal-close-btn"
              onClick={() => setIsVulnModalOpen(false)}>
              ✕
            </button>

            <h3
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#FFFFFF',
                marginBottom: '8px',
              }}>
              Submit Security Vulnerability Report
            </h3>
            <p
              style={{
                color: '#94A3B8',
                fontSize: '14px',
                marginBottom: '24px',
              }}>
              Thank you for helping keep Orynez secure. Submitting opens your
              email app addressed to contact@orynez.com — please press send to
              deliver your report.
            </p>

            {vulnSubmitted ? (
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
                  Please press send in your email app so the report reaches
                  contact@orynez.com.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleVulnSubmit}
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
                    Researcher / Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="legal-search-input"
                    style={{ paddingLeft: '16px' }}
                    placeholder="Jane Doe or Handle"
                    value={vulnForm.researcherName}
                    onChange={(e) =>
                      setVulnForm({
                        ...vulnForm,
                        researcherName: e.target.value,
                      })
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
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    required
                    className="legal-search-input"
                    style={{ paddingLeft: '16px' }}
                    placeholder="researcher@domain.com"
                    value={vulnForm.email}
                    onChange={(e) =>
                      setVulnForm({ ...vulnForm, email: e.target.value })
                    }
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '14px',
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
                      Estimated Severity
                    </label>
                    <select
                      className="legal-search-input"
                      style={{
                        paddingLeft: '16px',
                        background: '#0F172A',
                        color: '#FFF',
                      }}
                      value={vulnForm.severity}
                      onChange={(e) =>
                        setVulnForm({ ...vulnForm, severity: e.target.value })
                      }>
                      <option value="Low">Low (Informational)</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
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
                      Target Component
                    </label>
                    <select
                      className="legal-search-input"
                      style={{
                        paddingLeft: '16px',
                        background: '#0F172A',
                        color: '#FFF',
                      }}
                      value={vulnForm.targetComponent}
                      onChange={(e) =>
                        setVulnForm({
                          ...vulnForm,
                          targetComponent: e.target.value,
                        })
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

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#E2E8F0',
                      marginBottom: '6px',
                    }}>
                    Summary of Finding *
                  </label>
                  <input
                    type="text"
                    required
                    className="legal-search-input"
                    style={{ paddingLeft: '16px' }}
                    placeholder="Brief description of the issue"
                    value={vulnForm.summary}
                    onChange={(e) =>
                      setVulnForm({ ...vulnForm, summary: e.target.value })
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
                    Steps to Reproduce & Proof of Concept
                  </label>
                  <textarea
                    rows={4}
                    required
                    className="legal-search-input"
                    style={{ paddingLeft: '16px', resize: 'vertical' }}
                    placeholder="Provide HTTP request logs, payload parameters, or reproduction steps..."
                    value={vulnForm.stepsToReproduce}
                    onChange={(e) =>
                      setVulnForm({
                        ...vulnForm,
                        stepsToReproduce: e.target.value,
                      })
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
                  Transmit Encrypted Security Finding
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
