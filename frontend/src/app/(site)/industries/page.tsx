'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

interface IndustrySector {
  id: string;
  name: string;
  badge: string;
  description: string;
  useCases: string[];
  icon: React.ReactNode;
}

interface SectorCard {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

interface FAQItem {
  question: string;
  answer: string;
}

export default function IndustriesPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);


  // Intersection Observer for Scroll Animations
  useEffect(() => {
    const observerCallback: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          entry.target.classList.add('visible');
        } else {
          entry.target.classList.remove('is-visible');
          entry.target.classList.remove('visible');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    });

    const selector =
      '.reveal-up, .reveal-left, .reveal-right, .reveal-scale, .fade-up';
    const elements = document.querySelectorAll(selector);
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const featuredSectors: IndustrySector[] = [
    {
      id: 'healthcare',
      name: 'Healthcare & MedTech',
      badge: 'HIPAA & Scalable',
      description:
        'Secure digital health infrastructure, patient management portals, and compliant data integrations built to streamline clinical workflows.',
      useCases: [
        'Patient Management Systems',
        'Telemedicine Platforms',
        'EHR & Clinical Data Sync',
        'Health Data Analytics',
      ],
      icon: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      ),
    },
    {
      id: 'finance',
      name: 'Finance & Fintech',
      badge: 'Secure & Real-Time',
      description:
        'Resilient financial software, secure payment processing, and real-time transaction pipelines built with high-throughput security standards.',
      useCases: [
        'Secure Payment Gateways',
        'Investment & Wealth Portals',
        'Fraud Detection Pipelines',
        'Core Banking API Integrations',
      ],
      icon: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
    {
      id: 'logistics',
      name: 'Logistics & Supply Chain',
      badge: 'Real-Time Tracking',
      description:
        'Intelligent fleet tracking, warehouse automation, and end-to-end supply chain platforms engineered to optimize global operations.',
      useCases: [
        'Real-Time Fleet & GPS Tracking',
        'Automated Warehouse Ops',
        'Last-Mile Delivery Tech',
        'Inventory & Stock Sync',
      ],
      icon: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <rect x="1" y="3" width="15" height="13" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      ),
    },
    {
      id: 'retail',
      name: 'Retail & E-Commerce',
      badge: 'Omnichannel Growth',
      description:
        'Modern headless e-commerce storefronts, inventory management systems, and personalized shopping experiences designed for high conversion.',
      useCases: [
        'Headless E-Commerce Engines',
        'Multi-Storefront Inventory',
        'Personalized Recommendation',
        'POS & Checkout Integrations',
      ],
      icon: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      ),
    },
  ];

  const additionalSectors: SectorCard[] = [
    {
      id: 'proptech',
      name: 'Real Estate & PropTech',
      description: 'Property management dashboards, Virtual tours & CRM sync.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      id: 'edtech',
      name: 'Education & EdTech',
      description:
        'Interactive learning portals, LMS platforms & student analytics.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      ),
    },
    {
      id: 'manufacturing',
      name: 'Manufacturing & Industry 4.0',
      description:
        'IoT sensor monitoring, maintenance tracking & plant automation.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      ),
    },
    {
      id: 'energy',
      name: 'Energy & Utilities',
      description:
        'Smart grid data pipelines, usage dashboards & sustainability metrics.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      ),
    },
    {
      id: 'legal',
      name: 'Legal & Professional Services',
      description:
        'Secure document management, contract workflows & portal security.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      ),
    },
    {
      id: 'agtech',
      name: 'Smart Agriculture & AgTech',
      description:
        'Crop health tracking, weather data sync & yield forecasting.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
  ];

  const whyOrynezCards = [
    {
      num: '01',
      title: 'Domain-Specific Engineering',
      text: "We don't build generic templates. We analyze your sector's regulations, workflows, and users to deliver targeted software.",
    },
    {
      num: '02',
      title: 'Enterprise Security & Compliance',
      text: 'Built from the ground up with data encryption, access control (RBAC), and compliance readiness for sensitive industries.',
    },
    {
      num: '03',
      title: 'Built for High Throughput',
      text: 'Architected with modern microservices to scale seamlessly with your transaction volume and user base.',
    },
  ];

  const faqs: FAQItem[] = [
    {
      question: 'Do you build custom software for specialized industries?',
      answer:
        'Yes! We tailor our engineering process around the specific operational rules, compliance standards, and user personas of your industry.',
    },
    {
      question: 'How do you ensure data security and compliance?',
      answer:
        'We adhere to rigorous security standards including end-to-end encryption, role-based permissions, OAuth2 authentication, and regular code audits.',
    },
    {
      question: 'Can you integrate with our existing legacy systems?',
      answer:
        'Absolutely. We build custom API connectors and data middleware to seamlessly link your legacy databases with modern web portals.',
    },
    {
      question: 'How do we get started with a domain-specific project?',
      answer:
        'Contact our team to schedule a discovery workshop. We will review your workflow requirements, technical specs, and project timeline.',
    },
  ];

  return (
    <>
      {/* Hero Header */}
      <section className="services-page-header">
        <HeroBackground />
        <div className="services-header-container container">
          <div className="services-header-content reveal-up">
            <span className="services-eyebrow-badge">DOMAINS & SECTORS</span>
            <h1 className="services-main-title">Industries We Serve</h1>
            <p className="services-main-desc">
              We combine deep domain understanding with modern full-stack
              engineering to build mission-critical software across specialized
              global industries.
            </p>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section className="services-overview-section">
        <div className="container hero-services-grid">
          <div className="hero-right">
            <span className="hero-category">DOMAIN EXCELLENCE</span>
            <h2 className="hero-title">
              Software engineered for{' '}
              <span className="highlight-purple">every sector.</span>
            </h2>
            <p className="hero-description">
              Every industry operates under distinct workflows, user
              expectations, and regulatory requirements. At Orynez, we build
              software solutions designed specifically around your sector's
              operational logic.
            </p>
            <div className="hero-action-row">
              <Link href="/contact?type=Custom Software" className="btn-primary">
                Start a Project
              </Link>
            </div>
          </div>
          <div className="hero-services-right">
            <div className="hero-img-box">
              <img
                src="/site/industries.webp"
                alt="Industries Digital Solutions Showcase"
                className="services-hero-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Strategic Sectors */}
      <section id="sectors" className="services-4grid-section section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">MISSION CRITICAL SECTORS</span>
            <h2 className="services-section-title">
              Strategic Industry Solutions
            </h2>
            <p className="services-section-desc">
              Core sector software engineered for high reliability, performance,
              and seamless user experiences.
            </p>
          </div>

          <div className="services-4grid reveal-up stagger-1">
            {featuredSectors.map((sector) => (
              <div key={sector.id} className="core-service-card">
                <div>
                  <div className="service-card-icon">{sector.icon}</div>
                  <span className="service-card-num">{sector.badge}</span>
                  <h3 className="service-card-title">{sector.name}</h3>
                  <p className="service-card-desc">{sector.description}</p>
                  <ul className="service-capabilities-list">
                    {sector.useCases.map((usecase, uIdx) => (
                      <li key={uIdx} className="service-capability-item">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>{usecase}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '24px', flexWrap: 'wrap', gap: '12px' }}>
                  <Link href={`/industries/${sector.id}`} style={{ fontSize: '14px', fontWeight: 700, color: '#7C3AED' }}>
                    View Sector Details →
                  </Link>
                  <Link href={`/contact?type=Custom Software&industry=${encodeURIComponent(sector.name)}`} className="service-card-link" style={{ marginTop: 0 }}>
                    <span>Enquire for {sector.name.split(' ')[0]}</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Sectors Grid */}
      <section className="technology-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">GLOBAL REACH</span>
            <h2 className="services-section-title">Diverse Domain Coverage</h2>
            <p className="services-section-desc">
              Extensive engineering capabilities powering digital transformation
              across diverse global markets.
            </p>
          </div>

          <div className="industries-sectors-grid reveal-up stagger-1">
            {additionalSectors.map((card) => (
              <div key={card.id} className="build-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ marginBottom: '14px' }}>{card.icon}</div>
                  <h3 className="build-card-type" style={{ fontSize: '18px' }}>
                    {card.name}
                  </h3>
                  <p className="build-card-text">{card.description}</p>
                </div>
                <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Link href={`/industries/${card.id}`} style={{ fontSize: '13px', fontWeight: 700, color: '#7C3AED' }}>
                    View Sector →
                  </Link>
                  <Link href={`/contact?type=Custom Software&industry=${encodeURIComponent(card.name)}`} style={{ fontSize: '13px', fontWeight: 600, color: '#64748B' }}>
                    Enquire
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Orynez for Industries */}
      <section className="why-orynez-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">WHY ORYNEZ</span>
            <h2 className="services-section-title">
              Built for Real Industry Demand
            </h2>
          </div>

          <div className="why-3grid reveal-up stagger-1">
            {whyOrynezCards.map((card) => (
              <div key={card.num} className="why-card">
                <div className="why-card-num">{card.num}</div>
                <h3 className="why-card-title">{card.title}</h3>
                <p className="why-card-text">{card.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="faq-section-clean">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">FAQS</span>
            <h2 className="services-section-title">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="faq-accordion-container reveal-up stagger-1">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className={`faq-card ${openFaqIndex === idx ? 'open' : ''}`}>
                <button
                  className="faq-question-button"
                  onClick={() =>
                    setOpenFaqIndex(openFaqIndex === idx ? null : idx)
                  }>
                  <span>{faq.question}</span>
                  <span className="faq-toggle-plus">
                    {openFaqIndex === idx ? '−' : '+'}
                  </span>
                </button>
                {openFaqIndex === idx && (
                  <div className="faq-answer-body">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
