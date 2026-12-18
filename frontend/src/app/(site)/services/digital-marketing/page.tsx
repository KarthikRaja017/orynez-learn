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

export default function DigitalMarketingPage() {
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
      title: 'Search Engine Optimization (SEO)',
      badge: 'Organic Search',
      description:
        'Technical, on-page, and keyword strategies designed to rank your website at the top of Google search results and drive high-intent traffic.',
      features: [
        'Technical Site & Core Web Vitals Audit',
        'Keyword Intent & Competitor Mapping',
        'On-Page & Schema Markup Optimization',
        'High-Authority Backlink Strategy',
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
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      ),
    },
    {
      title: 'Social Media Management',
      badge: 'Brand Engagement',
      description:
        'Strategic content creation, community management, and profile optimization across LinkedIn, Instagram, X (Twitter), and Facebook.',
      features: [
        'Content Calendar & Visual Branding',
        'Audience Targeting & Growth',
        'Short-Form Video & Visual Posts',
        'Community & Message Management',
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
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
    },
    {
      title: 'Digital Campaign Management',
      badge: 'Targeted Growth',
      description:
        'High-converting Google Ads, Meta Ads, and LinkedIn campaign management designed for maximum return on ad spend (ROAS).',
      features: [
        'Precise Audience Demographic Tuning',
        'Ad Copywriting & Creative Design',
        'Conversion Tracking & Attribution',
        'Continuous Bid & CAC Optimization',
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
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
    },
    {
      title: 'Content Strategy & Copywriting',
      badge: 'Brand Authority',
      description:
        'Compelling, SEO-aligned content including technical articles, case studies, newsletter campaigns, and brand messaging.',
      features: [
        'Industry Technical Article Writing',
        'Thought Leadership Publications',
        'Email Newsletter Campaigns',
        'Conversion-Focused Copywriting',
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
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      ),
    },
  ];

  const processSteps: ProcessStep[] = [
    {
      number: '01',
      title: 'Brand & Market Audit',
      description:
        'We analyze your current search rankings, social footprint, target customer persona, and competitor market share.',
    },
    {
      number: '02',
      title: 'Strategic Growth Blueprint',
      description:
        'Developing a tailored multi-channel strategy covering SEO keywords, ad budgets, content theme pillars, and KPI metrics.',
    },
    {
      number: '03',
      title: 'Creative Execution & Campaign Launch',
      description:
        'Crafting ad creatives, publishing SEO content, setting up conversion pixels, and launching targeted campaigns.',
    },
    {
      number: '04',
      title: 'Analytics & Conversion Optimization',
      description:
        'Tracking metrics in real-time to refine ad targeting, optimize landing page copy, and boost customer conversion rates.',
    },
    {
      number: '05',
      title: 'Monthly Reporting & Scaling',
      description:
        'Providing clear performance reports detailing traffic growth, lead volume, customer acquisition costs, and next-stage scaling.',
    },
  ];

  const faqs: FAQItem[] = [
    {
      question: 'How fast can I see results from SEO and digital marketing?',
      answer:
        'Paid campaigns (Google/Meta Ads) generate immediate traffic and leads within days. Organic SEO typically starts showing measurable traffic growth within 2 to 4 months as search engines index content.',
    },
    {
      question: 'Do you manage social media accounts end-to-end?',
      answer:
        'Yes! We handle strategy, graphic creation, video editing, caption writing, hashtag research, posting schedules, and community interaction.',
    },
    {
      question: 'How do you measure marketing campaign success?',
      answer:
        'We focus on tangible business metrics: organic search rankings, qualified lead count, cost-per-acquisition (CPA), return on ad spend (ROAS), and website conversion rates.',
    },
    {
      question: 'Can you work with our existing internal team?',
      answer:
        'Absolutely! We can operate as your full-service digital marketing agency or collaborate seamlessly as an extension of your internal team.',
    },
  ];

  return (
    <>
      {/* Hero Header */}
      <section className="services-page-header">
        <HeroBackground />
        <div className="services-header-container container">
          <div className="services-header-content reveal-up">
            <span className="services-eyebrow-badge">CORE SERVICE</span>
            <h1 className="services-main-title">Digital Marketing & Growth</h1>
            <p className="services-main-desc">
              We engineer data-driven digital marketing strategies that build
              brand authority, rank on search engines, and drive measurable
              business growth online.
            </p>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section className="services-overview-section">
        <div className="container hero-services-grid">
          <div className="hero-right">
            <span className="hero-category">DIGITAL GROWTH ENGINE</span>
            <h2 className="hero-title">
              Reach the right audience at{' '}
              <span className="highlight-purple">the right time.</span>
            </h2>
            <p className="hero-description">
              Digital marketing isn't just about impressions-it's about
              connecting your business with customers actively looking for your
              products. Orynez combines SEO expertise, targeted advertising, and
              high-quality creative content to convert online attention into
              revenue.
            </p>
            <div className="hero-action-row">
              <Link href="/contact?type=Digital Marketing" className="btn-primary">
                Get a Growth Audit
              </Link>
            </div>
          </div>
          <div className="hero-services-right">
            <div className="hero-img-box">
              <img
                src="/site/digital.webp"
                alt="Digital Marketing Showcase"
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
            <span className="services-eyebrow">MARKETING CAPABILITIES</span>
            <h2 className="services-section-title">
              Data-Driven Growth Capabilities
            </h2>
            <p className="services-section-desc">
              Comprehensive marketing solutions designed to elevate your online
              presence and scale customer acquisition.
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
                <Link href="/contact?type=Digital Marketing" className="service-card-link">
                  <span>Start Campaign</span>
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
            <span className="services-eyebrow">STRATEGY FRAMEWORK</span>
            <h2 className="services-section-title">
              Our 5-Step Marketing Growth Blueprint
            </h2>
            <p className="services-section-desc">
              A structured roadmap ensuring your marketing budget is spent
              effectively for maximum ROI.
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
