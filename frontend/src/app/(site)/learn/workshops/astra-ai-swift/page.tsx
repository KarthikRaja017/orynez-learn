'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

// Past workshop (held 11 October 2026) — registration is closed.
const LEARN_URL = '/learn';
const ENQUIRE_URL = '/contact?type=Consulting&subject=Upcoming+Workshop+Enquiry';

// Structured Workshop Data Object
const workshopData = {
  title: 'ASTRA: THE AI SWIFT',
  tagline: 'AI Won’t Replace You. Someone Using AI Might.',
  eyebrow: 'ORYNEZ LEARN • PAST WORKSHOP — 11 OCTOBER 2026',
  description:
    'A practical, hands-on AI workshop for students and working professionals to understand how AI is changing the way we work and learn how to use modern AI tools in real-world workflows.',
  date: '11 October 2026',
  day: 'Sunday',
  time: '11:00 AM – 2:00 PM',
  timezone: 'IST',
  mode: 'Live Online',
  duration: '3 Hours',
  price: '₹349',
  pricePer: 'Participant',
  heroBadges: [
    'Students & Working Professionals',
    'Live Online',
    'Hands-On',
    'Beginner Friendly',
    'Certificate Included',
  ],
  whyCards: [
    {
      num: '01',
      title: 'AI Is Moving From Tools To Real Work',
      desc: 'Understand how AI is changing real-world roles, workflows, and industries.',
    },
    {
      num: '02',
      title: 'Work With AI - Not Just Chat With AI',
      desc: 'Learn how to use prompting, modern AI tools, and practical AI workflows.',
    },
    {
      num: '03',
      title: 'From Prompts To AI Builder',
      desc: 'Turn AI instructions into practical projects and useful AI-powered solutions.',
    },
    {
      num: '04',
      title: 'The Hiring Reality',
      desc: 'Understand how AI-related skills are changing what companies look for in candidates and professionals.',
    },
  ],
  learningOutcomes: [
    'Understand how AI is changing real work',
    'Learn practical prompting techniques',
    'Work with modern AI tools',
    'Build practical AI workflows',
    'Turn prompts into useful outputs',
    'Explore AI-powered project ideas',
    'Understand AI skills in today’s workplace',
    'Learn how to apply AI to study and career workflows',
  ],
  highlights: [
    {
      title: '3 Hours Live Workshop',
      desc: 'Interactive live session with real-time demonstrations and exercises.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#C084FC"
          strokeWidth="2.5">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 16 14" />
        </svg>
      ),
    },
    {
      title: 'Hands-on AI Activities',
      desc: 'Practice prompting and workflow techniques step-by-step during the session.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#C084FC"
          strokeWidth="2.5">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      ),
    },
    {
      title: 'Build a Real AI Project',
      desc: 'Construct a practical AI-driven solution you can use immediately.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#C084FC"
          strokeWidth="2.5">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      ),
    },
    {
      title: '20+ Ready-to-Use Prompts & Resources',
      desc: 'Get curated templates, prompt framework cheatsheets, and tool references.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#C084FC"
          strokeWidth="2.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
    },
    {
      title: 'Study + Career + Workplace Workflows',
      desc: 'Discover practical AI applications tailored for academic and professional growth.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#C084FC"
          strokeWidth="2.5">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
    },
    {
      title: 'Live Q&A With Experts',
      desc: 'Ask questions and clarify doubts directly during dedicated Q&A blocks.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#C084FC"
          strokeWidth="2.5">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
  ],
  audiences: [
    {
      title: 'STUDENTS',
      badge: 'Academic & Productivity',
      desc: 'For students who want to understand AI, improve their productivity, build practical skills, and prepare for a changing workplace.',
    },
    {
      title: 'WORKING PROFESSIONALS',
      badge: 'Career & Industry Shift',
      desc: 'For professionals who want to understand how AI can be applied to everyday work, productivity, communication, research, and workflows.',
    },
  ],
  schedule: [
    { time: '11:00 AM', topic: 'Understanding the AI Shift' },
    { time: '11:30 AM', topic: 'Working With Modern AI Tools' },
    { time: '12:15 PM', topic: 'Prompts & Practical Workflows' },
    { time: '1:00 PM', topic: 'Build an AI Project' },
    { time: '1:45 PM', topic: 'Career + Workplace AI' },
    { time: '2:00 PM', topic: 'Q&A + Wrap Up' },
  ],
  deliverables: [
    'Hands-on AI activities',
    'Ready-to-use prompts',
    'Workshop resources',
    'Practical project experience',
    'Career and workplace insights',
    'Live Q&A',
    'Certificate of Participation',
  ],
  faqs: [
    {
      question: 'Who can attend the workshop?',
      answer:
        'The workshop is open to all students, job seekers, and working professionals from any educational background or department.',
    },
    {
      question: 'Is this workshop suitable for beginners?',
      answer:
        'Yes! The session is structured to be completely beginner-friendly, requiring zero prior knowledge of artificial intelligence or complex technology.',
    },
    {
      question: 'Do I need coding experience?',
      answer:
        'No coding experience is required. We focus on modern AI tools, practical prompting strategies, and workflow automation.',
    },
    {
      question: 'Is the workshop online?',
      answer:
        'Yes, it is a 100% live online interactive workshop. You can participate from anywhere using your computer or laptop.',
    },
    {
      question: 'How long is the workshop?',
      answer:
        'The workshop ran for 3 hours (11:00 AM to 2:00 PM IST on Sunday, 11 October 2026), including practical exercises and live Q&A.',
    },
    {
      question: 'Will participants receive a certificate?',
      answer:
        'Participants who attended received a Certificate of Participation from Orynez Learn.',
    },
    {
      question: 'Can I still join this workshop?',
      answer:
        'This workshop was held on 11 October 2026 and registration is closed. Explore Orynez Learn courses, or contact us to be notified about upcoming workshops.',
    },
  ],
};

export default function AstraWorkshopPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);


  // Intersection Observer for scroll reveal animations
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

  return (
    <div className="astra-workshop-page-wrapper">
      {/* 1. HERO SECTION (DARK PURPLE GLOWING) */}
      <section className="astra-hero">
        <HeroBackground />
        <div className="astra-hero-grid container">
          <div className="reveal-up">
            <span className="astra-eyebrow-pill">
              <span className="astra-eyebrow-pulse-dot"></span>
              {workshopData.eyebrow}
            </span>
            <h1 className="astra-main-title">
              ASTRA:
              <br />
              <span className="title-gradient">THE AI SWIFT</span>
            </h1>
            <div className="astra-tagline-quote">"{workshopData.tagline}"</div>
            <p className="astra-description">{workshopData.description}</p>

            <div className="astra-badges-row">
              {workshopData.heroBadges.map((badge, i) => (
                <span key={i} className="astra-badge-item">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C084FC"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {badge}
                </span>
              ))}
            </div>

            <div className="astra-action-row">
              <Link
                href={LEARN_URL}
                className="btn-primary"
                style={{ padding: '16px 36px', fontSize: '16px' }}>
                Explore Orynez Learn
              </Link>
              <a
                href="#details"
                className="btn-secondary"
                style={{
                  border: '1px solid rgba(192, 132, 252, 0.35)',
                  color: '#FFFFFF',
                  padding: '16px 32px',
                  borderRadius: '100px',
                  fontWeight: '700',
                  fontSize: '15px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(10px)',
                }}>
                View Workshop Details
              </a>
            </div>
          </div>

          <div className="reveal-scale">
            <div className="astra-poster-frame">
              <img
                src="/site/workshop.webp"
                alt="ASTRA: The AI Swift Workshop Poster"
                className="astra-poster-img"
              />
              <div className="astra-poster-badge-float">
                <div>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: '800',
                      color: '#C084FC',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                    }}>
                    PAST WORKSHOP
                  </span>
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: '800',
                      color: '#FFFFFF',
                      marginTop: '2px',
                    }}>
                    Held on 11 October 2026
                  </div>
                </div>
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: '900',
                    color: '#C084FC',
                  }}>
                  {workshopData.price}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROMINENT WHITE INFO BAR */}
      <div className="astra-info-bar-container">
        <div className="astra-info-bar reveal-up">
          <div className="info-item">
            <span className="info-label">DATE</span>
            <span className="info-val">{workshopData.date}</span>
            <span className="info-sub">{workshopData.day}</span>
          </div>

          <div className="info-item">
            <span className="info-label">TIME</span>
            <span className="info-val">{workshopData.time}</span>
            <span className="info-sub">{workshopData.timezone}</span>
          </div>

          <div className="info-item">
            <span className="info-label">MODE</span>
            <span className="info-val">{workshopData.mode}</span>
            <span className="info-sub">{workshopData.duration} Session</span>
          </div>

          <div className="info-item">
            <span className="info-label">FEE (WAS)</span>
            <span className="price-tag-big">{workshopData.price}</span>
            <span className="info-sub">Per {workshopData.pricePer}</span>
          </div>

          <div style={{ textAlign: 'right' }}>
            <Link
              href={LEARN_URL}
              className="btn-primary"
              style={{
                width: '100%',
                textAlign: 'center',
                justifyContent: 'center',
                padding: '16px 28px',
              }}>
              Explore Orynez Learn
            </Link>
          </div>
        </div>
      </div>

      {/* 3. WHY THIS WORKSHOP? SECTION (LIGHT) */}
      <section id="details" className="astra-section-light">
        <div className="container">
          <div
            className="services-section-header reveal-up"
            style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span className="astra-section-eyebrow-light">WHY ASTRA?</span>
            <h2 className="astra-section-title-light">
              The way you work is changing.
            </h2>
            <p className="astra-section-desc-light">
              AI is moving from simple tools and chat interfaces into real work.
              This workshop helps participants understand that shift and learn
              how to work with AI in a practical way.
            </p>
          </div>

          <div
            className="reveal-up stagger-1"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '24px',
            }}>
            {workshopData.whyCards.map((card) => (
              <div key={card.num} className="why-astra-card-light">
                <span className="why-num-light">{card.num}</span>
                <h3
                  style={{
                    fontSize: '20px',
                    fontWeight: '800',
                    color: '#0F172A',
                    marginBottom: '12px',
                    lineHeight: '1.3',
                  }}>
                  {card.title}
                </h3>
                <p
                  style={{
                    fontSize: '15px',
                    color: '#64748B',
                    lineHeight: '1.6',
                    margin: 0,
                  }}>
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHAT YOU WILL LEARN (LIGHT ALT) */}
      <section className="astra-section-light-alt">
        <div className="container">
          <div
            className="services-section-header reveal-up"
            style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span className="astra-section-eyebrow-light">
              WHAT YOU'LL LEARN
            </span>
            <h2 className="astra-section-title-light">
              One workshop. Practical AI skills.
            </h2>
            <p className="astra-section-desc-light">
              A curated set of outcomes designed to equip you with real, usable
              AI workflow skills.
            </p>
          </div>

          <div
            className="reveal-up stagger-1"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '20px',
              maxWidth: '1150px',
              margin: '0 auto',
            }}>
            {workshopData.learningOutcomes.map((outcome, idx) => (
              <div key={idx} className="outcome-card-light">
                <div className="outcome-check-icon-light">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span
                  style={{
                    fontSize: '16px',
                    fontWeight: '700',
                    color: '#1E293B',
                    lineHeight: '1.4',
                  }}>
                  {outcome}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WORKSHOP HIGHLIGHTS (DARK PURPLE SECTION) */}
      <section className="highlights-dark-section">
        <div className="container">
          <div
            className="services-section-header reveal-up"
            style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span className="astra-eyebrow-pill">WORKSHOP HIGHLIGHTS</span>
            <h2
              className="services-section-title"
              style={{ color: '#FFFFFF', fontSize: '38px', fontWeight: '900' }}>
              What you'll experience.
            </h2>
          </div>

          <div
            className="reveal-up stagger-1"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '24px',
            }}>
            {workshopData.highlights.map((item, idx) => (
              <div key={idx} className="highlight-card-dark">
                <div className="highlight-icon-box">{item.icon}</div>
                <h3
                  style={{
                    fontSize: '20px',
                    fontWeight: '800',
                    color: '#FFFFFF',
                    marginBottom: '10px',
                  }}>
                  {item.title}
                </h3>
                <p
                  style={{
                    fontSize: '15px',
                    color: '#94A3B8',
                    lineHeight: '1.6',
                    margin: 0,
                  }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHO IS THIS FOR? (LIGHT) */}
      <section className="astra-section-light">
        <div className="container">
          <div
            className="services-section-header reveal-up"
            style={{ textAlign: 'center', marginBottom: '50px' }}>
            <span className="astra-section-eyebrow-light">
              WHO SHOULD JOIN?
            </span>
            <h2 className="astra-section-title-light">
              Built for people ready to work smarter with AI.
            </h2>
            <div style={{ marginTop: '16px' }}>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: '800',
                  color: '#7C3AED',
                  background: 'rgba(124, 58, 237, 0.1)',
                  border: '1px solid rgba(124, 58, 237, 0.25)',
                  padding: '8px 20px',
                  borderRadius: '100px',
                  display: 'inline-block',
                }}>
                🌐 All Departments & Fields Welcome
              </span>
            </div>
          </div>

          <div
            className="reveal-up stagger-1"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '30px',
              maxWidth: '1000px',
              margin: '0 auto',
            }}>
            {workshopData.audiences.map((aud, idx) => (
              <div key={idx} className="audience-card-light">
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: '800',
                    color: '#7C3AED',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    marginBottom: '10px',
                    display: 'block',
                  }}>
                  {aud.badge}
                </span>
                <h3
                  style={{
                    fontSize: '26px',
                    fontWeight: '900',
                    color: '#0F172A',
                    marginBottom: '16px',
                  }}>
                  {aud.title}
                </h3>
                <p
                  style={{
                    fontSize: '16px',
                    color: '#475569',
                    lineHeight: '1.65',
                    margin: 0,
                  }}>
                  {aud.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WORKSHOP STRUCTURE (LIGHT ALT) */}
      <section className="astra-section-light-alt">
        <div className="container">
          <div
            className="services-section-header reveal-up"
            style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span className="astra-section-eyebrow-light">
              3-HOUR SESSION AGENDA
            </span>
            <h2 className="astra-section-title-light">Workshop Structure</h2>
            <p className="astra-section-desc-light">
              A structured, step-by-step agenda designed for maximum hands-on
              engagement.
            </p>
          </div>

          <div className="timeline-grid reveal-up stagger-1">
            {workshopData.schedule.map((item, idx) => (
              <div key={idx} className="timeline-card-light">
                <span className="timeline-time-light">{item.time} IST</span>
                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: '800',
                    color: '#0F172A',
                    marginTop: '4px',
                    margin: 0,
                  }}>
                  {item.topic}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. WHAT PARTICIPANTS RECEIVE (LIGHT) */}
      <section className="astra-section-light">
        <div className="container">
          <div
            className="services-section-header reveal-up"
            style={{ textAlign: 'center', marginBottom: '50px' }}>
            <span className="astra-section-eyebrow-light">KEY TAKEAWAYS</span>
            <h2 className="astra-section-title-light">More than a workshop.</h2>
          </div>

          <div
            className="reveal-up stagger-1"
            style={{
              maxWidth: '850px',
              margin: '0 auto',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '28px',
              padding: '48px 40px',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.03)',
            }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '24px',
              }}>
              {workshopData.deliverables.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                  }}>
                  <div className="outcome-check-icon-light">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span
                    style={{
                      fontSize: '17px',
                      fontWeight: '700',
                      color: '#0F172A',
                    }}>
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. REGISTRATION SECTION (DARK) */}
      <section
        id="register"
        style={{ padding: '90px 24px', background: '#050507' }}>
        <div className="container">
          <div className="register-card-banner reveal-up">
            <div>
              <span className="astra-eyebrow-pill">PAST WORKSHOP — 11 OCTOBER 2026</span>
              <h2
                style={{
                  fontSize: 'clamp(30px, 4.5vw, 46px)',
                  fontWeight: '900',
                  color: '#FFFFFF',
                  marginBottom: '16px',
                  lineHeight: '1.15',
                }}>
                This workshop has ended.
                <br />Keep learning with Orynez Learn.
              </h2>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '28px',
                  margin: '32px 0',
                }}>
                <div>
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: '800',
                      color: '#C084FC',
                      letterSpacing: '0.12em',
                    }}>
                    FEE
                  </div>
                  <div
                    style={{
                      fontSize: '32px',
                      fontWeight: '900',
                      color: '#FFFFFF',
                      marginTop: '2px',
                    }}>
                    {workshopData.price}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: '800',
                      color: '#C084FC',
                      letterSpacing: '0.12em',
                    }}>
                    DATE
                  </div>
                  <div
                    style={{
                      fontSize: '20px',
                      fontWeight: '800',
                      color: '#FFFFFF',
                      marginTop: '4px',
                    }}>
                    {workshopData.date}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: '800',
                      color: '#C084FC',
                      letterSpacing: '0.12em',
                    }}>
                    TIME
                  </div>
                  <div
                    style={{
                      fontSize: '20px',
                      fontWeight: '800',
                      color: '#FFFFFF',
                      marginTop: '4px',
                    }}>
                    {workshopData.time} IST
                  </div>
                </div>
              </div>

              <Link
                href={LEARN_URL}
                className="btn-primary"
                style={{
                  display: 'inline-flex',
                  padding: '18px 40px',
                  fontSize: '17px',
                }}>
                EXPLORE ORYNEZ LEARN →
              </Link>
            </div>

            <div className="qr-box-reserved">
              <div
                style={{
                  background: 'linear-gradient(135deg, #2E1065 0%, #4C1D95 100%)',
                  border: '1px solid rgba(192, 132, 252, 0.45)',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '18px',
                  padding: '24px 32px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4)',
                }}>
                <img
                  src="/brand_assets/orynez-learn-logo.png"
                  alt="Orynez Learn logo"
                  style={{ height: '56px', width: 'auto', maxWidth: '70vw', objectFit: 'contain' }}
                />
              </div>
              <span style={{ fontSize: '17px', fontWeight: '800', color: '#FFFFFF' }}>
                Registration closed
              </span>
              <span style={{ fontSize: '13px', color: '#94A3B8', marginTop: '4px' }}>
                <a href={ENQUIRE_URL} style={{ color: '#C084FC', fontWeight: 700 }}>
                  Enquire about upcoming workshops
                </a>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FAQ ACCORDION (LIGHT ALT) */}
      <section className="astra-section-light-alt">
        <div className="container">
          <div
            className="services-section-header reveal-up"
            style={{ textAlign: 'center', marginBottom: '50px' }}>
            <span className="astra-section-eyebrow-light">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="astra-section-title-light">Workshop FAQs</h2>
          </div>

          <div
            className="reveal-up stagger-1"
            style={{ maxWidth: '850px', margin: '0 auto' }}>
            {workshopData.faqs.map((faq, idx) => (
              <div
                key={idx}
                className={`faq-card-light ${openFaqIndex === idx ? 'open' : ''}`}>
                <button
                  className="faq-question-button-light"
                  onClick={() =>
                    setOpenFaqIndex(openFaqIndex === idx ? null : idx)
                  }>
                  <span className="faq-question-text-light">
                    {faq.question}
                  </span>
                  <span className="faq-toggle-plus-light">
                    {openFaqIndex === idx ? '−' : '+'}
                  </span>
                </button>
                {openFaqIndex === idx && (
                  <div className="faq-answer-body-light">
                    <p style={{ margin: 0 }}>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STICKY MOBILE CTA BAR */}
      <div className="mobile-sticky-cta">
        <div>
          <span
            style={{
              fontSize: '11px',
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontWeight: '800',
            }}>
            ASTRA WORKSHOP — PAST
          </span>
          <div
            style={{ fontSize: '18px', fontWeight: '900', color: '#FFFFFF' }}>
            {workshopData.price}
          </div>
        </div>
        <Link
          href={LEARN_URL}
          className="btn-primary"
          style={{ padding: '12px 22px', fontSize: '14px' }}>
          Explore Orynez Learn →
        </Link>
      </div>
    </div>
  );
}
