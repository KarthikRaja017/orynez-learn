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

export default function WebsiteDevelopmentPage() {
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
      title: 'Corporate & Business Websites',
      badge: 'Brand Presence',
      description:
        'Professional, polished corporate websites designed to build instant credibility, showcase services, and engage your target audience effectively.',
      features: [
        'Custom UI/UX Design System',
        'Responsive Mobile-First Layout',
        'SEO-Optimized Codebase',
        'Speed & Performance Tuned',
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
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      ),
    },
    {
      title: 'High-Converting Landing Pages',
      badge: 'Growth & Leads',
      description:
        'Targeted landing pages crafted for high conversion rates, fast load times, and seamless user interaction during ad campaigns.',
      features: [
        'Clear Call-To-Action Flow',
        'A/B Test Ready Architecture',
        'Form & CRM Integrations',
        'Ultra-Fast Loading Times',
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
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
    },
    {
      title: 'E-Commerce Storefronts',
      badge: 'Online Commerce',
      description:
        'Scalable digital store experiences with seamless product showcases, fast search, cart management, and secure checkout workflows.',
      features: [
        'Product Catalog & Filters',
        'Secure Payment Gateways',
        'Inventory & Order Sync',
        'Customer Account Portal',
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
    {
      title: 'Custom Web Design & Redesign',
      badge: 'Modern UI/UX',
      description:
        'Transform outdated websites into modern, sleek digital experiences with custom animations, glassmorphic UI, and smooth navigation.',
      features: [
        'Complete UI/UX Refresh',
        'Interactive Motion Effects',
        'Content & Asset Migration',
        'Accessibility (WCAG) Standard',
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
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="M2 2l7.586 7.586" />
          <circle cx="11" cy="11" r="2" />
        </svg>
      ),
    },
  ];

  const processSteps: ProcessStep[] = [
    {
      number: '01',
      title: 'Discovery & Requirement Analysis',
      description:
        'We explore your brand identity, business objectives, target audience, and feature requirements to build a clear project roadmap.',
    },
    {
      number: '02',
      title: 'Wireframing & Visual Design',
      description:
        'Our designers create intuitive wireframes and interactive UI mockups with custom typography, cohesive colors, and responsive layouts.',
    },
    {
      number: '03',
      title: 'Modern Development (Next.js/React)',
      description:
        'We engineer clean, modular, and maintainable code using Next.js, React, and TypeScript, ensuring ultra-fast load times and SEO performance.',
    },
    {
      number: '04',
      title: 'Quality Testing & Optimization',
      description:
        'Rigorous testing across screen resolutions, mobile browsers, speed benchmarks, and security protocols before going live.',
    },
    {
      number: '05',
      title: 'Deployment & Continuous Support',
      description:
        'We launch your website on high-performance cloud infrastructure and provide ongoing maintenance, security updates, and analytics support.',
    },
  ];

  const faqs: FAQItem[] = [
    {
      question: 'How long does it take to build a custom website?',
      answer:
        'Project timelines vary based on scope. Standard corporate websites usually take 2 to 4 weeks, while custom e-commerce or large multi-page projects typically take 4 to 8 weeks.',
    },
    {
      question: 'Will my website be mobile-responsive and fast?',
      answer:
        'Yes, absolutely! Every website we build is crafted mobile-first and optimized for speed, passing Google Lighthouse benchmarks with high performance scores.',
    },
    {
      question: 'Do you implement SEO best practices?',
      answer:
        'Yes. All our websites include semantic HTML5 structure, automated meta tags, OpenGraph data, fast page rendering, and XML sitemaps built directly into the codebase.',
    },
    {
      question: 'Can I update content on my website after launch?',
      answer:
        'Yes! We can integrate user-friendly headless CMS solutions or custom admin controls so you can update text, images, and blog posts effortlessly.',
    },
  ];

  const techStack = [
    { name: 'Next.js', src: '/site/nextjs.webp' },
    { name: 'React', src: '/site/react.webp' },
    { name: 'TypeScript', src: '/site/typescript.webp' },
    { name: 'HTML5', src: '/site/html.webp' },
    { name: 'CSS3', src: '/site/css.webp' },
  ];

  return (
    <>
      {/* Hero Header */}
      <section className="services-page-header">
        <HeroBackground />
        <div className="services-header-container container">
          <div className="services-header-content reveal-up">
            <span className="services-eyebrow-badge">CORE SERVICE</span>
            <h1 className="services-main-title">Website Development</h1>
            <p className="services-main-desc">
              We design and engineer high-performance, modern websites that
              communicate your brand values, captivate visitors, and drive
              business growth online.
            </p>
          </div>
        </div>
      </section>

      {/* Overview Grid Section */}
      <section className="services-overview-section">
        <div className="container hero-services-grid">
          <div className="hero-right">
            <span className="hero-category">WEBSITE EXCELLENCE</span>
            <h2 className="hero-title">
              Your website is your{' '}
              <span className="highlight-purple">
                digital first impression.
              </span>
            </h2>
            <p className="hero-description">
              In today's digital landscape, a website must do more than look
              good-it needs to load instantly, work flawlessly on mobile
              screens, and convert visitors into long-term clients. At Orynez,
              we combine visual craftsmanship with modern web technology.
            </p>
            <div className="hero-action-row">
              <Link href="/contact?type=Website Development" className="btn-primary">
                Get a Quote
              </Link>
            </div>
          </div>
          <div className="hero-services-right">
            <div className="hero-img-box">
              <img
                src="/site/web.webp"
                alt="Website Development Showcase"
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
            <span className="services-eyebrow">WHAT WE DELIVER</span>
            <h2 className="services-section-title">
              Comprehensive Website Capabilities
            </h2>
            <p className="services-section-desc">
              Tailored web development solutions crafted for high performance,
              aesthetics, and usability.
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
                <Link href="/contact?type=Website Development" className="service-card-link">
                  <span>Inquire Now</span>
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
              Our 5-Step Website Building Process
            </h2>
            <p className="services-section-desc">
              A precise, transparent engineering process ensuring quality from
              strategy to deployment.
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

      {/* Technologies Used */}
      <section className="technology-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">TECH STACK</span>
            <h2 className="services-section-title">
              Powered by Modern Web Technologies
            </h2>
            <p className="services-section-desc">
              We leverage industry-leading frontend frameworks to build
              lightning-fast web experiences.
            </p>
          </div>

          <div
            className="tech-logos-grid reveal-up stagger-1"
            style={{
              maxWidth: '800px',
              margin: '0 auto',
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '20px',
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

      {/* Bottom CTA Banner */}
    </>
  );
}
