'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';
import { LEARN_LOGIN_URL } from '@/site/config';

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

export default function OrynezLearnPage() {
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
      title: 'Video Courses & Guided Chapters',
      badge: 'Learn by Watching',
      description:
        'Expert-led video courses organised into guided chapters and episodes, with progress tracking so you always know where you left off.',
      features: [
        'Chapter-by-chapter guided structure',
        'Episode progress tracking',
        'Notes & saved lessons',
        'Dashboard recommendations',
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
      title: 'Python Programming Course',
      badge: 'Beginner Friendly',
      description:
        'Our complete beginner Python course: 10 chapters and 80 lessons from installing Python to object-oriented programming.',
      features: [
        'Variables, numbers, strings & logic',
        'Data structures, loops & functions',
        'Object-oriented programming',
        'Exercise & quiz resources',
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
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
      ),
    },
    {
      title: 'Quizzes & Certificates',
      badge: 'Prove Your Skills',
      description:
        'Check your understanding with chapter quizzes and earn a verified certificate when you complete a course.',
      features: [
        'Chapter quizzes & assessments',
        'Verified completion certificates',
        'Public certificate verification',
        'Progress reports',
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
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
    },
    {
      title: 'Hands-on Workshops & Mentorship',
      badge: 'Skill Up',
      description:
        'Hands-on workshops on specialised topics. Our Astra AI Swift workshop was held on 11 October 2026 — enquire for upcoming sessions.',
      features: [
        'Live, hands-on sessions',
        'Real-world problem solving',
        'Small-group learning',
        'Enquire for upcoming dates',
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
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      ),
    },
  ];

  const processSteps: ProcessStep[] = [
    {
      number: '01',
      title: 'Core Fundamentals',
      description:
        'Grasp essential programming concepts, logical thinking, syntax, and development tooling foundations.',
    },
    {
      number: '02',
      title: 'Guided Project Building',
      description:
        'Follow structured modules building responsive UI components, interactive web apps, and backend APIs.',
    },
    {
      number: '03',
      title: 'Code Review & Refactoring',
      description:
        'Receive personalized code feedback from senior developers to improve performance, security, and cleanliness.',
    },
    {
      number: '04',
      title: 'Capstone Real-World Project',
      description:
        'Design and deploy an end-to-end full-stack application that solves a real business or user problem.',
    },
    {
      number: '05',
      title: 'Portfolio & Career Readiness',
      description:
        'Showcase your live projects, optimize your GitHub profile, and prepare for tech industry opportunities.',
    },
  ];

  const faqs: FAQItem[] = [
    {
      question: 'Who is Orynez Learn designed for?',
      answer:
        'Orynez Learn is built for students, aspiring software engineers, and professionals looking to transition into modern web development with practical, job-ready skills.',
    },
    {
      question: 'Do I need prior coding experience to join?',
      answer:
        'No! We offer beginner-friendly pathways starting from HTML/CSS and JavaScript basics, as well as advanced modules for experienced developers.',
    },
    {
      question: 'What makes Orynez Learn different from video tutorials?',
      answer:
        'Courses are structured into guided chapters with quizzes, exercise resources, progress tracking and verified certificates — so learning is measured, not just watched.',
    },
    {
      question: 'How do I access a course?',
      answer:
        'Login to Orynez Learn with the account provided to you. If you do not have an account yet, contact us at contact@orynez.com and we will help you get enrolled.',
    },
  ];

  const techStack = [
    { name: 'Next.js', src: '/site/nextjs.webp' },
    { name: 'React', src: '/site/react.webp' },
    { name: 'TypeScript', src: '/site/typescript.webp' },
    { name: 'Python', src: '/site/python.webp' },
    { name: 'FastAPI', src: '/site/fastapi.webp' },
    { name: 'Node.js', src: '/site/nodejs.webp' },
    { name: 'PostgreSQL', src: '/site/postgre.webp' },
  ];

  return (
    <>
      {/* Hero Header */}
      <section className="services-page-header">
        <HeroBackground />
        <div className="services-header-container container">
          <div className="services-header-content reveal-up">
            <span className="services-eyebrow-badge">
              PRACTICAL TECH EDUCATION
            </span>
            <h1 className="services-main-title">Orynez Learn</h1>
            <p className="services-main-desc">
              Learn technology by building real things. Master full-stack web
              development, software engineering, and modern developer tools
              through project-based learning.
            </p>
            <div
              style={{
                display: 'flex',
                gap: '10px',
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginTop: '30px',
              }}>
              {[
                '10 chapters · 80 lessons',
                'Quizzes & exercises',
                'Resume where you stopped',
                'Verified certificate',
              ].map((chip) => (
                <span
                  key={chip}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '100px',
                    border: '1px solid rgba(192, 132, 252, 0.35)',
                    background: 'rgba(124, 58, 237, 0.12)',
                    color: '#E9D5FF',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    letterSpacing: '0.01em',
                  }}>
                  {chip}
                </span>
              ))}
            </div>
            <div
              style={{
                maxWidth: '760px',
                margin: '44px auto 0',
                textAlign: 'left',
                background: 'linear-gradient(160deg, rgba(46,16,101,0.72) 0%, rgba(17,12,36,0.92) 100%)',
                border: '1px solid rgba(192, 132, 252, 0.28)',
                borderRadius: '24px',
                padding: '26px 28px',
                boxShadow: '0 30px 70px -24px rgba(76, 29, 149, 0.65)',
                backdropFilter: 'blur(10px)',
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.14em', color: '#C084FC' }}>
                    FEATURED COURSE · BEGINNER FRIENDLY
                  </span>
                  <h2 style={{ margin: '6px 0 4px', fontSize: '24px', fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
                    Python Programming — Complete Beginner Course
                  </h2>
                  <p style={{ margin: 0, fontSize: '14.5px', color: '#A5B4FC' }}>
                    From installing Python to object-oriented programming.
                  </p>
                </div>
                <span
                  style={{
                    padding: '8px 14px',
                    borderRadius: '100px',
                    background: 'rgba(52, 211, 153, 0.14)',
                    border: '1px solid rgba(52, 211, 153, 0.4)',
                    color: '#6EE7B7',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}>
                  NOW LIVE
                </span>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '10px 22px',
                  marginTop: '20px',
                }}>
                {[
                  'Variables, numbers & strings',
                  'Logic & data structures',
                  'Loops & functions',
                  'Object-oriented programming',
                ].map((item) => (
                  <span key={item} style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '14.5px', fontWeight: 600, color: '#E2E8F0' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {item}
                  </span>
                ))}
              </div>
              <div style={{ marginTop: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: 700, color: '#94A3B8', marginBottom: '8px' }}>
                  <span>Your progress is saved lesson by lesson</span>
                  <span>80 lessons</span>
                </div>
                <div style={{ height: '8px', borderRadius: '100px', background: 'rgba(148, 163, 184, 0.22)', overflow: 'hidden' }}>
                  <div style={{ width: '38%', height: '100%', borderRadius: '100px', background: 'linear-gradient(90deg, #7C3AED, #C084FC)' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Cohorts Notice */}
      <section className="upcoming-workshop-banner-section" style={{ marginTop: '-30px' }}>
        <div className="container">
          <div className="upcoming-workshop-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{
                background: 'rgba(124, 58, 237, 0.2)',
                border: '1px solid rgba(192, 132, 252, 0.4)',
                borderRadius: '16px',
                padding: '12px 18px',
                color: '#C084FC',
                fontWeight: '900',
                fontSize: '14px',
                textAlign: 'center',
                lineHeight: '1.2'
              }}>
                NOW<br /><span style={{ fontSize: '11px', color: '#FFFFFF', opacity: 0.8 }}>LIVE</span>
              </div>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '800', color: '#C084FC', letterSpacing: '0.12em' }}>
                  ORYNEZ LEARN • FEATURED COURSE
                </span>
                <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#FFFFFF', margin: '4px 0 2px' }}>
                  Python Programming — Complete Beginner Course
                </h3>
                <p style={{ fontSize: '14px', color: '#94A3B8', margin: 0 }}>
                  10 chapters, 80 lessons — from installing Python to object-oriented programming, with quizzes and a verified certificate.
                </p>
              </div>
            </div>
            <div>
              <Link href={LEARN_LOGIN_URL} className="btn-primary" style={{ padding: '12px 24px', fontSize: '14px' }}>
                Start learning →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section className="services-overview-section">
        <div className="container hero-services-grid">
          <div className="hero-right">
            <span className="hero-category">EDUCATION WITH PURPOSE</span>
            <h2 className="hero-title">
              Bridge the gap between{' '}
              <span className="highlight-purple">theory and building.</span>
            </h2>
            <p className="hero-description">
              The best way to learn software development is by writing code and
              shipping real products. Orynez Learn delivers practical, hands-on
              tech education designed around modern industry standards, giving
              learners confidence to build production-grade web applications.
            </p>
            <div className="hero-action-row">
              <Link href={LEARN_LOGIN_URL} className="btn-primary">
                Start learning
              </Link>
              <Link href="/contact?type=Consulting&subject=Orynez+Learn+Enquiry" className="btn-secondary">
                Ask a question
              </Link>
            </div>
          </div>
          <div className="hero-services-right">
            <div className="hero-img-box">
              <img
                src="/site/learn.webp"
                alt="Orynez Learn Education Showcase"
                className="services-hero-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Python Course Curriculum */}
      <section id="python-course" className="services-4grid-section section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">FEATURED COURSE</span>
            <h2 className="services-section-title">Python Programming — Complete Beginner Course</h2>
            <p className="services-section-desc">
              10 chapters, 80 lessons. Login to access the full course with
              video lessons, exercise resources, quizzes and a verified
              certificate on completion.
            </p>
          </div>
          <div className="services-4grid reveal-up stagger-1">
            {[
              ['01', 'Course Introduction', '1 lesson'],
              ['02', 'Installing Python & Getting Started', '3 lessons'],
              ['03', 'Variables', '6 lessons'],
              ['04', 'Numbers in Python', '7 lessons'],
              ['05', 'Strings — Handling Text', '17 lessons'],
              ['06', 'Logic & Conditional Flow', '8 lessons'],
              ['07', 'Data Structures', '11 lessons'],
              ['08', 'Loops', '9 lessons'],
              ['09', 'Functions', '10 lessons'],
              ['10', 'Object-Oriented Programming', '8 lessons'],
            ].map(([num, title, count]) => (
              <div key={num} className="core-service-card">
                <div>
                  <span className="service-card-num">Chapter {num}</span>
                  <h3 className="service-card-title">{title}</h3>
                  <p className="service-card-desc">{count}</p>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link href={LEARN_LOGIN_URL} className="btn-primary" style={{ padding: '14px 32px', fontSize: '15px' }}>
              Login to access the course
            </Link>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section id="capabilities" className="services-4grid-section section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">LEARNING PATHWAYS</span>
            <h2 className="services-section-title">Practical Tech Programs</h2>
            <p className="services-section-desc">
              Comprehensive learning tracks designed to take you from
              foundational syntax to building scalable full-stack applications.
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
                <Link href={LEARN_LOGIN_URL} className="service-card-link">
                  <span>Login to access</span>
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
            <span className="services-eyebrow">LEARNING JOURNEY</span>
            <h2 className="services-section-title">
              The 5-Step Learning Roadmap
            </h2>
            <p className="services-section-desc">
              A structured, progressive path designed to build confidence and
              real-world coding capability.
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

      {/* Tech Learned */}
      <section className="technology-section">
        <div className="container">
          <div className="services-section-header reveal-up">
            <span className="services-eyebrow">SKILLS & TOOLS</span>
            <h2 className="services-section-title">
              Technologies You Will Master
            </h2>
            <p className="services-section-desc">
              Gain practical proficiency in industry-demanded tools used by
              engineering teams worldwide.
            </p>
          </div>

          <div
            className="tech-logos-grid reveal-up stagger-1"
            style={{
              maxWidth: '850px',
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
