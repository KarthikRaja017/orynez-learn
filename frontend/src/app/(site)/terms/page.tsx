'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

export default function TermsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('agreement');
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedServiceTier, setSelectedServiceTier] = useState('web-app');

  useEffect(() => {
    const handleScroll = () => {
      const sectionIds = [
        'agreement',
        'services-scope',
        'intellectual-property',
        'client-responsibilities',
        'payment-milestones',
        'confidentiality',
        'warranties-disclaimers',
        'limitation-liability',
        'termination',
        'governing-law',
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

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const serviceSpecs = {
    'web-app': {
      title: 'Custom Web & Software Applications',
      warranty: 'Warranty period as agreed in your statement of work',
      ipTransfer: '100% Exclusive IP Transfer upon final payment',
      sla: 'Uptime target as agreed in your statement of work',
      response: 'Response times as agreed in your support plan',
    },
    saas: {
      title: 'Proprietary SaaS & Platform Engineering',
      warranty: 'Warranty period as agreed in your statement of work',
      ipTransfer:
        'Custom modules transferred; core platform background IP licensed',
      sla: 'Uptime target as agreed in your statement of work',
      response: 'Response times as agreed in your support plan',
    },
    enterprise: {
      title: 'Enterprise Infrastructure & Cloud Strategy',
      warranty: 'Warranty period as agreed in your statement of work',
      ipTransfer:
        '100% Dedicated Infrastructure code & Terraform scripts transferred',
      sla: 'Uptime target as agreed in your statement of work',
      response: 'Response times as agreed in your support plan',
    },
  };

  const sections = [
    { id: 'agreement', title: '1. Agreement & Acceptance' },
    { id: 'services-scope', title: '2. Scope of Services & SOW' },
    { id: 'intellectual-property', title: '3. Intellectual Property Transfer' },
    { id: 'client-responsibilities', title: '4. Client Obligations & UAT' },
    { id: 'payment-milestones', title: '5. Fees, Invoicing & Net-15' },
    { id: 'confidentiality', title: '6. Confidentiality & NDAs' },
    { id: 'warranties-disclaimers', title: '7. Service SLA & 30-Day Warranty' },
    { id: 'limitation-liability', title: '8. Limitation of Liability' },
    { id: 'termination', title: '9. Contract Termination' },
    { id: 'governing-law', title: '10. Governing Law & Arbitration' },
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

            <span className="eyebrow reveal-up">MASTER SERVICES AGREEMENT</span>
            <h1 className="reveal-up stagger-1">Terms & Conditions</h1>
            <p
              className="page-hero-subtext reveal-up stagger-2"
              style={{ margin: '0 auto' }}>
              The formal legal contract governing technical deliverables,
              intellectual property rights, milestone schedules, and service
              level commitments across Orynez.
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
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                MSA Version 2.4 Active
              </span>
              <span className="legal-badge-pill">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                100% IP Transfer Guarantee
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
                placeholder="Search contract terms (e.g., IP, Invoicing, Warranty, SLA, Termination)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="legal-action-btns">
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
                TABLE OF CONTENTS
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
                  Legal Operations & MSA:
                </p>
                <strong
                  style={{
                    fontSize: '13px',
                    color: '#F8FAFC',
                    display: 'block',
                  }}>
                  Orynez Corporate Counsel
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

            {/* MAIN POLICY CONTENT BODY */}
            <main className="legal-content-body reveal-up stagger-1">
              {/* 1. AGREEMENT */}
              <section id="agreement" style={{ marginBottom: '52px' }}>
                <h2>1. Agreement & Acceptance of Terms</h2>
                <p>
                  These Terms and Conditions ("Terms" or "Agreement") constitute
                  a legally binding contract between you, whether individually
                  or on behalf of an organization ("Client", "User", or "you"),
                  and Orynez ("Company", "we", "us", or "our"), governing access
                  to{' '}
                  <Link href="/" style={{ color: '#C084FC', fontWeight: 600 }}>
                    orynez.com
                  </Link>
                  , custom software development deliverables, SaaS platforms,
                  and advisory services.
                </p>
                <p>
                  Execution of a Statement of Work (SOW), Master Services
                  Agreement (MSA), or digital invoice authorization constitutes
                  binding acceptance of these Terms.
                </p>
              </section>

              {/* INTERACTIVE SOW & SLA SPECIFICATION INSPECTOR */}
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '24px',
                  padding: '32px',
                  marginBottom: '52px',
                  boxShadow: '0 16px 40px rgba(0,0,0,0.4)',
                }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                    marginBottom: '24px',
                    flexWrap: 'wrap',
                  }}>
                  <div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        color: '#C084FC',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                      }}>
                      INTERACTIVE LEGAL MATRIX
                    </span>
                    <h3
                      style={{
                        fontSize: '22px',
                        fontWeight: 800,
                        color: '#FFFFFF',
                        margin: '4px 0 0 0',
                      }}>
                      Select Service Engagement Type
                    </h3>
                  </div>

                  <div
                    style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setSelectedServiceTier('web-app')}
                      className={`legal-action-btn ${selectedServiceTier === 'web-app' ? 'active' : ''}`}
                      style={
                        selectedServiceTier === 'web-app'
                          ? {
                              background:
                                'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
                              color: '#FFF',
                              borderColor: '#C084FC',
                            }
                          : {}
                      }>
                      Web Applications
                    </button>
                    <button
                      onClick={() => setSelectedServiceTier('saas')}
                      className={`legal-action-btn ${selectedServiceTier === 'saas' ? 'active' : ''}`}
                      style={
                        selectedServiceTier === 'saas'
                          ? {
                              background:
                                'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
                              color: '#FFF',
                              borderColor: '#C084FC',
                            }
                          : {}
                      }>
                      Custom SaaS
                    </button>
                    <button
                      onClick={() => setSelectedServiceTier('enterprise')}
                      className={`legal-action-btn ${selectedServiceTier === 'enterprise' ? 'active' : ''}`}
                      style={
                        selectedServiceTier === 'enterprise'
                          ? {
                              background:
                                'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
                              color: '#FFF',
                              borderColor: '#C084FC',
                            }
                          : {}
                      }>
                      Enterprise Cloud
                    </button>
                  </div>
                </div>

                {/* DYNAMIC CARD FOR SELECTED SERVICE TIER */}
                <div
                  style={{
                    background: 'rgba(13, 17, 28, 0.9)',
                    border: '1px solid rgba(192, 132, 252, 0.3)',
                    borderRadius: '20px',
                    padding: '28px',
                    boxShadow: '0 10px 30px rgba(124, 58, 237, 0.15)',
                  }}>
                  <h4
                    style={{
                      fontSize: '19px',
                      fontWeight: 800,
                      color: '#FFFFFF',
                      marginBottom: '20px',
                    }}>
                    {
                      serviceSpecs[
                        selectedServiceTier as keyof typeof serviceSpecs
                      ].title
                    }
                  </h4>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: '16px',
                    }}>
                    <div
                      style={{
                        padding: '16px',
                        borderRadius: '14px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                      }}>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#94A3B8',
                          display: 'block',
                        }}>
                        Warranty Period
                      </span>
                      <strong
                        style={{
                          fontSize: '14.5px',
                          color: '#F8FAFC',
                          marginTop: '6px',
                          display: 'block',
                        }}>
                        {
                          serviceSpecs[
                            selectedServiceTier as keyof typeof serviceSpecs
                          ].warranty
                        }
                      </strong>
                    </div>

                    <div
                      style={{
                        padding: '16px',
                        borderRadius: '14px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                      }}>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#94A3B8',
                          display: 'block',
                        }}>
                        IP Transfer
                      </span>
                      <strong
                        style={{
                          fontSize: '14.5px',
                          color: '#10B981',
                          marginTop: '6px',
                          display: 'block',
                        }}>
                        {
                          serviceSpecs[
                            selectedServiceTier as keyof typeof serviceSpecs
                          ].ipTransfer
                        }
                      </strong>
                    </div>

                    <div
                      style={{
                        padding: '16px',
                        borderRadius: '14px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                      }}>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#94A3B8',
                          display: 'block',
                        }}>
                        Target Availability
                      </span>
                      <strong
                        style={{
                          fontSize: '14.5px',
                          color: '#C084FC',
                          marginTop: '6px',
                          display: 'block',
                        }}>
                        {
                          serviceSpecs[
                            selectedServiceTier as keyof typeof serviceSpecs
                          ].sla
                        }
                      </strong>
                    </div>

                    <div
                      style={{
                        padding: '16px',
                        borderRadius: '14px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                      }}>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#94A3B8',
                          display: 'block',
                        }}>
                        P1 Critical Response
                      </span>
                      <strong
                        style={{
                          fontSize: '14.5px',
                          color: '#60A5FA',
                          marginTop: '6px',
                          display: 'block',
                        }}>
                        {
                          serviceSpecs[
                            selectedServiceTier as keyof typeof serviceSpecs
                          ].response
                        }
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. SERVICES SCOPE */}
              <section
                id="services-scope"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>2. Scope of Services & SOW Mechanics</h2>
                <p style={{ marginBottom: '16px' }}>
                  Orynez delivers full-stack web applications, mobile
                  engineering, cloud devsecops, AI integrations, and UI/UX
                  design. Technical scope is defined through individualized
                  Statements of Work (SOW):
                </p>
                <ul style={{ paddingLeft: '24px' }}>
                  <li>
                    <strong>Milestones & Acceptance Criteria:</strong> SOW
                    documents delineate functional specifications, sprint
                    timelines, acceptance criteria, and project deliverables.
                  </li>
                  <li>
                    <strong>Formal Change Requests (CR):</strong> Any feature
                    request outside agreed SOW scope requires a Change Request
                    detailing impact on budget and delivery timeline.
                  </li>
                </ul>
              </section>

              {/* 3. INTELLECTUAL PROPERTY */}
              <section
                id="intellectual-property"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>3. Intellectual Property Rights & 100% Transfer</h2>
                <p style={{ marginBottom: '16px' }}>
                  We uphold unambiguous, client-first IP ownership terms:
                </p>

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
                    Client Code & Asset Transfer Guarantee
                  </div>
                  <p
                    style={{
                      color: '#E2E8F0',
                      fontSize: '14.5px',
                      lineHeight: 1.7,
                      margin: 0,
                    }}>
                    Upon complete settlement of milestone invoices, 100% of
                    custom application source code, databases, design files, and
                    technical documentation created specifically for the Client
                    transfer fully and exclusively to the Client.
                  </p>
                </div>

                <ul style={{ paddingLeft: '24px' }}>
                  <li>
                    <strong>Custom Deliverables:</strong> All work product
                    engineered for the Client is considered work-for-hire and
                    assigned completely to the Client upon final payment.
                  </li>
                  <li>
                    <strong>Orynez Pre-Existing Background IP:</strong> Orynez
                    retains title to pre-existing internal frameworks, utility
                    modules, and SaaS libraries. The Client receives a
                    perpetual, worldwide, non-exclusive, royalty-free license to
                    use incorporated background IP.
                  </li>
                </ul>
              </section>

              {/* 4. CLIENT OBLIGATIONS */}
              <section
                id="client-responsibilities"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>4. Client Obligations & User Acceptance Testing (UAT)</h2>
                <p style={{ marginBottom: '16px' }}>
                  Timely software execution depends on active client
                  participation:
                </p>
                <ul style={{ paddingLeft: '24px' }}>
                  <li>
                    <strong>Asset & Credential Provision:</strong> Providing
                    necessary API keys, brand guidelines, content assets, and
                    domain DNS access within scheduled timelines.
                  </li>
                  <li>
                    <strong>Designated Product Owner:</strong> Appointing an
                    authorized Product Owner to conduct sprint demos and sign
                    off on milestone acceptances.
                  </li>
                  <li>
                    <strong>UAT Acceptance Window:</strong> Client has 10
                    business days post-milestone handover to complete User
                    Acceptance Testing (UAT) and submit unified feedback.
                  </li>
                </ul>
              </section>

              {/* 5. PAYMENTS & FEES */}
              <section
                id="payment-milestones"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>5. Fees, Invoicing & Net-15 Terms</h2>
                <p style={{ marginBottom: '16px' }}>
                  Financial terms are specified in the applicable Statement of
                  Work or invoice:
                </p>
                <ul style={{ paddingLeft: '24px' }}>
                  <li>
                    <strong>Payment Due Dates:</strong> Invoices are payable Net
                    15 days from issuance date unless otherwise agreed in
                    writing.
                  </li>
                  <li>
                    <strong>Late Payment Charges:</strong> Overdue invoices
                    accrue interest at 1.5% per month or the statutory maximum
                    permissible under applicable law.
                  </li>
                  <li>
                    <strong>Work Suspension Rights:</strong> Orynez reserves the
                    right to pause active sprint development or cloud deployment
                    if invoices remain unpaid past 30 days.
                  </li>
                </ul>
              </section>

              {/* 6. CONFIDENTIALITY */}
              <section
                id="confidentiality"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>6. Confidentiality & Mutual Non-Disclosure</h2>
                <p>
                  Both parties agree to treat technical source code, trade
                  secrets, financial terms, and customer data with strict
                  confidentiality. Confidential information shall not be
                  disclosed to third parties without prior written consent,
                  except as required by law.
                </p>
              </section>

              {/* 7. WARRANTIES & SLA */}
              <section
                id="warranties-disclaimers"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>7. Service SLA & 30-Day Bug Warranty</h2>
                <p style={{ marginBottom: '16px' }}>
                  We stand behind our software engineering craftsmanship:
                </p>
                <ul style={{ paddingLeft: '24px' }}>
                  <li>
                    <strong>30-Day Post-Launch Bug Guarantee:</strong> Orynez
                    provides a 30-day complementary bug-fix warranty post
                    production launch to resolve functional deviations from
                    approved SOW specs.
                  </li>
                  <li>
                    <strong>SLA Commitments:</strong> Maintained systems carry a
                    uptime target agreed in the applicable statement of work, backed by monitoring.
                  </li>
                </ul>
              </section>

              {/* 8. LIMITATION OF LIABILITY */}
              <section
                id="limitation-liability"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>8. Limitation of Liability</h2>
                <p>
                  To the maximum extent permitted by law, neither party shall be
                  liable for indirect, incidental, special, or consequential
                  damages. Orynez's aggregate liability under any contract shall
                  not exceed the total fees paid by the Client to Orynez in the
                  preceding 6 months.
                </p>
              </section>

              {/* 9. TERMINATION */}
              <section
                id="termination"
                style={{ marginBottom: '52px', paddingTop: '16px' }}>
                <h2>9. Contract Termination</h2>
                <p>
                  Either party may terminate an active MSA with 30 days written
                  notice. Upon termination, the Client shall settle payment for
                  all completed milestone deliverables and incurred pro-rated
                  expenses up to the termination date.
                </p>
              </section>

              {/* 10. GOVERNING LAW */}
              <section id="governing-law" style={{ paddingTop: '16px' }}>
                <h2>10. Governing Law & Dispute Resolution</h2>
                <p style={{ marginBottom: '28px' }}>
                  These Terms are governed by and construed under applicable
                  corporate and commercial contract laws. Any disputes shall
                  first undergo good-faith executive negotiation before formal
                  arbitration.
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
                    Need Custom Enterprise MSA Terms?
                  </h3>
                  <p
                    style={{
                      color: '#CBD5E1',
                      fontSize: '15px',
                      maxWidth: '560px',
                      margin: '0 auto 28px',
                      lineHeight: 1.6,
                    }}>
                    Our legal counsel is available to negotiate tailored Master
                    Services Agreements, custom SLAs, and enterprise vendor
                    terms.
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
                      Contact Corporate Legal (contact@orynez.com)
                    </a>
                    <Link
                      href="/contact"
                      className="btn btn-secondary"
                      style={{
                        color: '#FFFFFF',
                        borderColor: 'rgba(255,255,255,0.2)',
                      }}>
                      Book Strategic Legal Review
                    </Link>
                  </div>
                </div>
              </section>
            </main>
          </div>
        </div>
      </section>
    </>
  );
}
