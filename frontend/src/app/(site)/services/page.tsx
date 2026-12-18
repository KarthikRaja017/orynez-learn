'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

// Reusable Core Service Card Component
interface CoreService {
  id: string;
  number: string;
  badge?: string;
  title: string;
  shortDesc: string;
  capabilities: string[];
  cta: string;
  route: string;
  icon: React.ReactNode;
}

function ServiceCard({ service }: { service: CoreService }) {
  return (
    <div className="core-service-card">
      <div>
        <div className="service-card-header-row">
          <span className="service-card-num">{service.number}</span>
          {service.badge && (
            <span className="service-card-badge">{service.badge}</span>
          )}
        </div>
        <div className="service-card-icon">{service.icon}</div>
        <h3 className="service-card-title">{service.title}</h3>
        <p className="service-card-desc">{service.shortDesc}</p>
        <div className="service-card-divider" />
        <h4 className="service-capabilities-heading">KEY CAPABILITIES</h4>
        <ul className="service-capabilities-list">
          {service.capabilities.map((cap, idx) => (
            <li key={idx} className="service-capability-item">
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
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </div>
      <Link href={service.route} className="service-card-link">
        <span>{service.cta}</span>
        <svg
          width="18"
          height="18"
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
  );
}

// Reusable FAQ Item Component
interface FAQ {
  question: string;
  answer: string;
}

function FAQItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={`faq-card ${isOpen ? 'open' : ''}`}>
      <button
        className="faq-question-button"
        onClick={onToggle}
        aria-expanded={isOpen}>
        <span>{faq.question}</span>
        <span className="faq-toggle-plus">{isOpen ? '−' : '+'}</span>
      </button>
      {isOpen && (
        <div className="faq-answer-body">
          <p>{faq.answer}</p>
        </div>
      )}
    </div>
  );
}

// Helper function to render Tech Stack Images from public folder
function getTechLogo(name: string): React.ReactNode {
  const imageMap: Record<string, string> = {
    'Next.js': '/site/nextjs.webp',
    'React': '/site/react.webp',
    'TypeScript': '/site/typescript.webp',
    'JavaScript': '/site/typescript.webp',
    'HTML': '/site/html.webp',
    'CSS': '/site/css.webp',
    'Python': '/site/python.webp',
    'FastAPI': '/site/fastapi.webp',
    'Flask': '/site/flask.webp',
    'Node.js': '/site/nodejs.webp',
    'REST APIs': '/site/apps.webp',
    'PostgreSQL': '/site/postgre.webp',
    'Supabase': '/site/supbase.webp',
    'MongoDB': '/site/mongo-db.webp',
  };

  const imgSrc = imageMap[name];
  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={`${name} logo`}
        className="tech-logo-img"
        style={{
          width: '28px',
          height: '28px',
          objectFit: 'contain',
          borderRadius: '4px',
        }}
      />
    );
  }

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#7C3AED"
      strokeWidth="2">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

export default function ServicesPage() {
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

  // 1. Core Services Data (3 Core Capabilities)
  const coreServices: CoreService[] = [
    {
      id: 'website-development',
      number: '01',
      badge: 'High Performance & SEO',
      title: 'Website Development',
      shortDesc:
        'Modern, responsive websites engineered to give your business a high-converting, world-class digital presence.',
      capabilities: [
        'Corporate & Business Websites',
        'High-Converting Landing Pages',
        'E-commerce & Storefronts',
        'SEO & Performance Optimization',
        'Responsive Pixel-Perfect Design',
      ],
      cta: 'Explore Website Development',
      route: '/services/website-development',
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
      id: 'web-applications',
      number: '02',
      badge: 'Custom Architecture & Scale',
      title: 'Web & Software Applications',
      shortDesc:
        'Powerful custom software, SaaS platforms, and enterprise web applications tailored to your exact business workflows.',
      capabilities: [
        'Custom Web Applications',
        'SaaS Platforms & Dashboards',
        'ERP & Management Systems',
        'API & Database Architecture',
        'Enterprise Software Solutions',
      ],
      cta: 'Explore Applications',
      route: '/services/web-applications',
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
      id: 'digital-marketing',
      number: '03',
      badge: 'Data-Driven ROI & Reach',
      title: 'Digital Marketing',
      shortDesc:
        'Strategic digital campaigns, SEO, and content strategies that amplify your brand, engage targeted audiences, and accelerate growth.',
      capabilities: [
        'Search Engine Optimization (SEO)',
        'Social Media Management',
        'Targeted Performance Campaigns',
        'Brand & Content Strategy',
        'Analytics & Conversion Tracking',
      ],
      cta: 'Explore Digital Marketing',
      route: '/services/digital-marketing',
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
  ];

  // 3. Process Steps Data
  const processSteps = [
    {
      num: '01',
      title: 'Understand',
      desc: 'We understand your business, goals, users, and requirements.',
    },
    {
      num: '02',
      title: 'Plan',
      desc: 'We define the right structure, features, technology, and approach.',
    },
    {
      num: '03',
      title: 'Design',
      desc: 'We create a clear and intuitive digital experience.',
    },
    {
      num: '04',
      title: 'Build',
      desc: 'We develop, test, refine, and bring the solution to life.',
    },
    {
      num: '05',
      title: 'Launch & Improve',
      desc: 'We help take the solution live and continue improving it as your needs evolve.',
    },
  ];

  // 4. Technology Categories Data
  const technologyCategories = [
    {
      category: 'FRONTEND',
      technologies: [
        'Next.js',
        'React',
        'TypeScript',
        'JavaScript',
        'HTML',
        'CSS',
      ],
    },
    {
      category: 'BACKEND',
      technologies: ['Python', 'FastAPI', 'Flask', 'Node.js', 'REST APIs'],
    },
    {
      category: 'DATABASE & PLATFORM',
      technologies: ['PostgreSQL', 'Supabase', 'MongoDB'],
    },
  ];

  // 5. Why Orynez Value Cards Data
  const whyOrynezCards = [
    {
      num: '01',
      title: 'Business First',
      text: 'We start with the business problem, not just the technology.',
    },
    {
      num: '02',
      title: 'Built for Real Use',
      text: 'We create practical solutions that people can actually use in their everyday work.',
    },
    {
      num: '03',
      title: 'Built to Evolve',
      text: 'We build with future improvements and changing business needs in mind.',
    },
  ];

  // 6. FAQ Questions Data
  const faqs: FAQ[] = [
    {
      question: 'What type of websites does Orynez develop?',
      answer:
        'We develop a wide range of websites including business and corporate websites, high-converting landing pages, e-commerce storefronts, and custom responsive web experiences tailored to your brand goals.',
    },
    {
      question: 'Can Orynez build custom business applications?',
      answer:
        'Yes. We build custom web applications and business software designed specifically around your operational workflows, user roles, and data management needs.',
    },
    {
      question: 'Can you develop ERP or management software?',
      answer:
        'Absolutely. We design and develop integrated ERP systems, SaaS platforms, internal portals, and operational management systems to streamline complex business operations.',
    },
    {
      question: 'What technologies do you use?',
      answer:
        'We use modern, battle-tested technologies based on project requirements. On the frontend we rely on Next.js, React, TypeScript, HTML, and CSS. On the backend we use Python (FastAPI, Flask) and Node.js, alongside PostgreSQL, Supabase, and MongoDB for data storage.',
    },
    {
      question: 'Do you provide digital marketing services?',
      answer:
        'Yes. We offer digital marketing strategies focused on search engine optimization (SEO), social media strategy, digital campaigns, content creation, and online brand growth.',
    },
    {
      question: 'How do I start a service engagement with Orynez?',
      answer:
        'You can start by contacting us via our contact form or emailing contact@orynez.com. We schedule an initial discovery consultation to understand your project goals and scope.',
    },
    {
      question: 'Can I discuss a custom project with Orynez?',
      answer:
        'Yes! We are always open to discussing custom digital projects. You can contact us anytime through our contact page to share your project idea or requirements.',
    },
  ];


  return (
    <>
      {/* ===================================================================
         0. SIMPLE SERVICES PAGE HERO BANNER
         =================================================================== */}
      <section className="services-page-header">
        <HeroBackground />
        <div className="services-header-container container">
          <div className="services-header-content reveal-up">
            <span className="services-eyebrow-badge">What we do</span>
            <h1 className="services-main-title">Services</h1>
            <p className="services-main-desc">
              Comprehensive digital capabilities designed to help businesses
              build modern web applications, scale software systems, and grow
              their online presence.
            </p>
          </div>
        </div>
      </section>

      {/* ===================================================================
         1. SERVICES OVERVIEW & POSITIONING (DETAILED CAPABILITIES)
         =================================================================== */}
      <section className="services-overview-section">
        <div className="container hero-services-grid">
          {/* LEFT: Text Content */}
          <div className="hero-right" style={{ paddingRight: '20px' }}>
            <span className="hero-category">WHAT WE DO</span>

            <h2
              className="hero-title"
              style={{ fontSize: 'clamp(32px, 4.5vw, 44px)' }}>
              Digital solutions built around{' '}
              <span className="highlight-purple">your business.</span>
            </h2>

            <p className="hero-description">
              From websites and web applications to digital marketing and
              technology education, Orynez helps businesses build, grow, and
              move forward in the digital world.
            </p>

            <div className="hero-action-row">
              <Link href="/contact?type=Custom Software" className="btn-primary">
                Start a Project
              </Link>
              <a href="#services-overview" className="btn-secondary">
                Explore Our Services
              </a>
            </div>
          </div>

          {/* RIGHT: Service Illustration */}
          <div className="hero-services-right">
            <div className="hero-img-box">
              <img
                src="/site/service.webp"
                alt="Orynez digital services illustration showing website development, software applications, digital marketing, and technology education"
                className="services-hero-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
         2. CORE SERVICES SECTION (3-COLUMN ULTRA-PREMIUM GRID)
         =================================================================== */}
      <section
        id="services-overview"
        className="services-overview-3grid-section section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">OUR CORE CAPABILITIES</span>
            <h2 className="services-section-title">
              Everything you need to{' '}
              <span className="title-gradient-accent">build and grow digitally.</span>
            </h2>
            <p className="services-section-desc">
              From responsive corporate websites to custom web application suites and
              targeted digital growth, Orynez brings together end-to-end capabilities to scale your business.
            </p>
          </div>

          <div className="services-3grid reveal-up stagger-1">
            {coreServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

     

      {/* ===================================================================
         4. "WHAT CAN WE BUILD?" SECTION
         =================================================================== */}
      <section className="what-we-build-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">WHAT WE BUILD</span>
            <h2 className="services-section-title">
              From simple websites to complete business systems.
            </h2>
            <p className="services-section-desc">
              Every business has different digital needs. We build solutions
              based on your workflow, users, goals, and stage of growth.
            </p>
          </div>

          {/* Visual Progression */}
          <div className="progression-bar reveal-up stagger-1">
            <span className="progression-step">Website</span>
            <span className="progression-arrow">↓</span>
            <span className="progression-step">Web Application</span>
            <span className="progression-arrow">↓</span>
            <span className="progression-step">Business Platform</span>
            <span className="progression-arrow">↓</span>
            <span className="progression-step">ERP / SaaS</span>
          </div>

          {/* 4 Compact Cards */}
          <div className="build-cards-grid reveal-up stagger-2">
            <div className="build-card">
              <h3 className="build-card-type">Website</h3>
              <p className="build-card-text">
                A strong digital presence for your business.
              </p>
            </div>

            <div className="build-card">
              <h3 className="build-card-type">Web Application</h3>
              <p className="build-card-text">
                Interactive software designed around specific workflows.
              </p>
            </div>

            <div className="build-card">
              <h3 className="build-card-type">Business Platform</h3>
              <p className="build-card-text">
                Connected systems that bring different business operations
                together.
              </p>
            </div>

            <div className="build-card">
              <h3 className="build-card-type">ERP / SaaS</h3>
              <p className="build-card-text">
                Larger digital platforms designed to manage complex business
                processes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
         5. HOW WE WORK (5 STEPS CONNECTED TIMELINE UI)
         =================================================================== */}
      <section className="how-we-work-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">HOW WE WORK</span>
            <h2 className="services-section-title">
              From idea to digital solution.
            </h2>
            <p className="services-section-desc">
              A structured, connected 5-step process ensuring precision,
              quality, and momentum from concept to launch.
            </p>
          </div>

          <div className="connected-process-wrapper reveal-up stagger-1">
            {/* Connected track line behind nodes */}
            <div className="process-track-line">
              <div className="process-track-glow"></div>
            </div>

            <div className="process-5grid">
              {processSteps.map((step, idx) => (
                <div key={step.num} className="process-step-card">
                  <div className="step-node-header">
                    <div className="process-step-num">
                      <span>{step.num}</span>
                      <div className="node-pulse-ring"></div>
                    </div>
                    {idx < processSteps.length - 1 && (
                      <div className="step-connector-arrow">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <h3 className="process-step-title">{step.title}</h3>
                  <p className="process-step-text">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
         6. TECHNOLOGY SECTION (VISUAL TECH STACK LOGOS)
         =================================================================== */}
      <section className="technology-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">TECHNOLOGY STACK</span>
            <h2 className="services-section-title">
              The right technology for the right solution.
            </h2>
            <p className="services-section-desc">
              We choose technologies based on the project's requirements,
              scalability, performance, and maintainability.
            </p>
          </div>

          <div className="tech-3grid reveal-up stagger-1">
            {technologyCategories.map((techGroup) => (
              <div key={techGroup.category} className="tech-group-card">
                <h3 className="tech-group-title">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                  {techGroup.category}
                </h3>
                <div className="tech-logos-grid">
                  {techGroup.technologies.map((item) => (
                    <div key={item} className="tech-logo-card">
                      <div className="tech-logo-icon">{getTechLogo(item)}</div>
                      <span className="tech-logo-name">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
         7. WHY ORYNEZ
         =================================================================== */}
      <section className="why-orynez-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">WHY ORYNEZ</span>
            <h2 className="services-section-title">
              Technology with a purpose.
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

      {/* ===================================================================
         8. ORYNEZ THREE-PILLAR SECTION ("THE ORYNEZ WAY")
         =================================================================== */}
      <section className="three-pillar-section">
        <div className="three-pillar-bg-glow"></div>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow" style={{ color: '#C084FC' }}>
              THE ORYNEZ WAY
            </span>
            <h2 className="services-section-title" style={{ color: '#FFFFFF' }}>
              Build. Grow. Learn.
            </h2>
          </div>

          <div className="three-pillar-grid reveal-up stagger-1">
            <div className="pillar-card-hero">
              <div>
                <h3 className="pillar-title-large">BUILD</h3>
                <p className="pillar-desc-hero">
                  Websites, applications and software that solve real business
                  problems.
                </p>
              </div>
              <div style={{ marginTop: '24px' }}>
                <Link
                  href="/contact?type=Custom Software"
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}>
                  Start Building &rarr;
                </Link>
              </div>
            </div>

            <div className="pillar-card-hero">
              <div>
                <h3 className="pillar-title-large">GROW</h3>
                <p className="pillar-desc-hero">
                  Digital marketing and strategies that help businesses build
                  their online presence.
                </p>
              </div>
              <div style={{ marginTop: '24px' }}>
                <Link
                  href="/contact?type=Digital Marketing"
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}>
                  Grow Online &rarr;
                </Link>
              </div>
            </div>

            <div className="pillar-card-hero">
              <div>
                <h3 className="pillar-title-large">LEARN</h3>
                <p className="pillar-desc-hero">
                  Practical technology education that helps people build real
                  skills.
                </p>
              </div>
              <div style={{ marginTop: '24px' }}>
                <Link
                  href="/learn"
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}>
                  Explore Learn &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
         9. FAQ ACCORDION
         =================================================================== */}
      <section className="faq-section-clean">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">FREQUENTLY ASKED QUESTIONS</span>
            <h2 className="services-section-title">
              Got questions? We have answers.
            </h2>
          </div>

          <div className="faq-accordion-container reveal-up stagger-1">
            {faqs.map((faq, idx) => (
              <FAQItem
                key={idx}
                faq={faq}
                isOpen={openFaqIndex === idx}
                onToggle={() =>
                  setOpenFaqIndex(openFaqIndex === idx ? null : idx)
                }
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
