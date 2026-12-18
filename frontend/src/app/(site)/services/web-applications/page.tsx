'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

interface CapabilityCard {
  title: string;
  badge: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
}

interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

interface FAQItem {
  question: string;
  answer: string;
}

export default function WebApplicationsPage() {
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

  const capabilities: CapabilityCard[] = [
    {
      title: 'Custom Business Software',
      badge: 'Tailored Workflows',
      description:
        'Software applications built specifically around your internal business logic, operational workflows, and employee requirements.',
      features: [
        'Custom Workflow Automation',
        'Role-Based Access Control',
        'Real-Time Data Dashboard',
        'Third-Party API Integrations',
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
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      ),
    },
    {
      title: 'Enterprise ERP & Management Systems',
      badge: 'Unified Operations',
      description:
        'Centralized ERP solutions connecting finance, inventory, HR, sales, and reporting into a single intuitive digital platform.',
      features: [
        'Centralized Master Database',
        'Inventory & Supply Management',
        'Automated Reporting & Analytics',
        'High Scalability Architecture',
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
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      ),
    },
    {
      title: 'SaaS Platform Development',
      badge: 'Cloud Products',
      description:
        'Multi-tenant Software-as-a-Service platforms engineered for high throughput, recurring subscriptions, and seamless user onboarding.',
      features: [
        'Multi-Tenant Data Isolation',
        'Subscription & Billing Engine',
        'Automated User Provisioning',
        'Cloud Auto-Scaling Setup',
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
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
        </svg>
      ),
    },
    {
      title: 'API & Microservice Architectures',
      badge: 'Backend Power',
      description:
        'High-speed REST and GraphQL APIs developed using Python (FastAPI/Flask) and Node.js for robust data processing and service connectivity.',
      features: [
        'High Throughput Execution',
        'Secure OAuth2 / JWT Auth',
        'PostgreSQL / Supabase Integration',
        'Comprehensive API Docs',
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
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <line x1="9" y1="1" x2="9" y2="4" />
          <line x1="15" y1="1" x2="15" y2="4" />
          <line x1="9" y1="20" x2="9" y2="23" />
          <line x1="15" y1="20" x2="15" y2="23" />
          <line x1="20" y1="9" x2="23" y2="9" />
          <line x1="20" y1="15" x2="23" y2="15" />
          <line x1="1" y1="9" x2="4" y2="9" />
          <line x1="1" y1="15" x2="4" y2="15" />
        </svg>
      ),
    },
  ];

  const processSteps: ProcessStep[] = [
    {
      number: '01',
      title: 'Workflow & System Architecture',
      description:
        'We map out your business logic, database schemas, user permissions, and technical stack specifications before writing code.',
    },
    {
      number: '02',
      title: 'Prototyping & UX Flow',
      description:
        'Interactive Figma prototypes designed to test complex user workflows, ensure clarity, and eliminate friction points early.',
    },
    {
      number: '03',
      title: 'Agile Full-Stack Engineering',
      description:
        'Modular, clean development utilizing React/Next.js for frontend and Python/Node.js with PostgreSQL for secure backend services.',
    },
    {
      number: '04',
      title: 'Security & Stress Testing',
      description:
        'Comprehensive unit tests, endpoint validation, load testing, and security audits to guarantee zero downtime reliability.',
    },
    {
      number: '05',
      title: 'Deployment & Continuous Evolution',
      description:
        'CI/CD pipeline deployment to cloud environments (Vercel, AWS) with ongoing monitoring, feature updates, and scaling.',
    },
  ];

  const faqs: FAQItem[] = [
    {
      question: 'What technologies do you use for web applications?',
      answer:
        'We specialize in Next.js, React, and TypeScript for responsive frontends, coupled with Python (FastAPI, Flask) or Node.js for backend services, and PostgreSQL, Supabase, or MongoDB for data management.',
    },
    {
      question:
        'Can you migrate legacy software to modern cloud infrastructure?',
      answer:
        'Yes! We help businesses modernize legacy desktop or monolith systems by upgrading them into cloud-native, secure web applications.',
    },
    {
      question: 'How do you handle security and data protection?',
      answer:
        'We adhere to industry-standard security protocols including encrypted data storage, role-based access control, secure token authentication, and regular vulnerability audits.',
    },
    {
      question: 'Do you offer ongoing maintenance for web applications?',
      answer:
        'Yes, we provide dedicated support contracts including server monitoring, security patches, database backups, and feature enhancements.',
    },
  ];

  const techStack = [
    { name: 'Next.js', src: '/site/nextjs.webp' },
    { name: 'React', src: '/site/react.webp' },
    { name: 'TypeScript', src: '/site/typescript.webp' },
    { name: 'Python', src: '/site/python.webp' },
    { name: 'FastAPI', src: '/site/fastapi.webp' },
    { name: 'Flask', src: '/site/flask.webp' },
    { name: 'Node.js', src: '/site/nodejs.webp' },
    { name: 'PostgreSQL', src: '/site/postgre.webp' },
    { name: 'Supabase', src: '/site/supbase.webp' },
    { name: 'MongoDB', src: '/site/mongo-db.webp' },
  ];

  return (
    <>
      {/* Hero Header */}
      <section className="services-page-header">
        <HeroBackground />
        <div className="services-header-container container">
          <div className="services-header-content reveal-up">
            <span className="services-eyebrow-badge">CORE SERVICE</span>
            <h1 className="services-main-title">Web & Software Applications</h1>
            <p className="services-main-desc">
              We design and build enterprise-grade web applications, SaaS
              platforms, and custom software systems designed around the way
              your business actually operates.
            </p>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section className="services-overview-section">
        <div className="container hero-services-grid">
          <div className="hero-right">
            <span className="hero-category">APPLICATION EXCELLENCE</span>
            <h2 className="hero-title">
              Software built around{' '}
              <span className="highlight-purple">your business workflows.</span>
            </h2>
            <p className="hero-description">
              Off-the-shelf software often forces you to compromise your
              processes. We craft custom web applications engineered
              specifically for your operational logic, enabling team automation,
              data intelligence, and frictionless scaling.
            </p>
            <div className="hero-action-row">
              <Link href="/contact?type=Custom Software" className="btn-primary">
                Start Building
              </Link>
            </div>
          </div>
          <div className="hero-services-right">
            <div className="hero-img-box">
              <img
                src="/site/webapp.webp"
                alt="Web & Software Applications Showcase"
                className="services-hero-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section id="capabilities" className="services-4grid-section section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">WHAT WE BUILD</span>
            <h2 className="services-section-title">
              Custom Software Capabilities
            </h2>
            <p className="services-section-desc">
              From internal portals to high-traffic SaaS products, we turn
              complex operations into simple digital tools.
            </p>
          </div>

          <div className="services-4grid reveal-up stagger-1">
            {capabilities.map((cap, idx) => (
              <div key={idx} className="core-service-card">
                <div>
                  <div className="service-card-icon">{cap.icon}</div>
                  <span className="service-card-num">{cap.badge}</span>
                  <h3 className="service-card-title">{cap.title}</h3>
                  <p className="service-card-desc">{cap.description}</p>
                  <ul className="service-capabilities-list">
                    {cap.features.map((feat, fIdx) => (
                      <li key={fIdx} className="service-capability-item">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#7C3AED"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/contact?type=Custom Software" className="service-card-link">
                  <span>Start Application Project</span>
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
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="how-we-work-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">DEVELOPMENT WORKFLOW</span>
            <h2 className="services-section-title">
              Our Software Engineering Process
            </h2>
            <p className="services-section-desc">
              A disciplined agile framework ensuring data integrity, high
              performance, and rapid deployment.
            </p>
          </div>

          <div className="connected-process-wrapper reveal-up stagger-1">
            <div className="process-track-line">
              <div className="process-track-glow"></div>
            </div>

            <div className="process-5grid">
              {processSteps.map((step) => (
                <div key={step.number} className="process-step-card">
                  <div className="step-node-header">
                    <div className="process-step-num">
                      <span>{step.number}</span>
                      <div className="node-pulse-ring"></div>
                    </div>
                  </div>
                  <h3 className="process-step-title">{step.title}</h3>
                  <p className="process-step-text">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack Grid */}
      <section className="technology-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">TECH STACK</span>
            <h2 className="services-section-title">
              Battle-Tested Stack for Enterprise Apps
            </h2>
            <p className="services-section-desc">
              We select modern frameworks and resilient databases engineered for
              reliability and performance.
            </p>
          </div>

          <div
            className="tech-logos-grid reveal-up stagger-1"
            style={{
              maxWidth: '900px',
              margin: '0 auto',
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '18px',
            }}>
            {techStack.map((tech) => (
              <div
                key={tech.name}
                className="tech-logo-card"
                style={{ padding: '16px 24px', borderRadius: '16px' }}>
                <img
                  src={tech.src}
                  alt={`${tech.name} logo`}
                  style={{
                    width: '36px',
                    height: '36px',
                    objectFit: 'contain',
                  }}
                />
                <span
                  className="tech-logo-name"
                  style={{ fontSize: '15px', fontWeight: '700' }}>
                  {tech.name}
                </span>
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
