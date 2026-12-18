'use client';

import React from 'react';
import HeroBackground from '@/site/components/HeroBackground';
import OrynezMeaning from '@/site/components/OrynezMeaning';

export default function AboutPage() {
  const founders = [
    {
      name: 'Karthik Raja',
      role: 'Co-Founder & Chief Technology Officer',
      tagline: 'The Engineering Mind',
      image: '/site/ka.webp',
      bio: 'A college computer science prodigy who spent late nights in the dorm building custom web engines, scalable backend systems, and automated tools. Obsessed with sub-second page loads, clean architecture, and cutting-edge web technologies.',
      skills: [
        'Full-Stack Architecture',
        'AI & Cloud Systems',
        'Web Performance',
        'Database Optimization',
      ],
      quote:
        "Software shouldn't just work-it should feel effortless, lightning-fast, and built to withstand massive scale.",
    },
    {
      name: 'Joe Lawrance',
      role: 'Co-Founder & Chief Executive Officer',
      tagline: 'The Business & Operations Mind',
      image: '/site/joe.webp',
      bio: 'A dynamic college leader with a natural instinct for user psychology, digital marketing, and business execution. Deeply experienced in translating complex client needs into high-converting product strategies and brand growth engines.',
      skills: [
        'Brand & Product Strategy',
        'Digital Marketing',
        'Operations & Growth',
        'Client Success',
      ],
      quote:
        "Great technology is useless if it doesn't solve real human problems and drive measurable business growth.",
    },
  ];

  const timelineSteps = [
    {
      year: '2022',
      title: 'The College Spark',
      desc: 'Karthik and Joe, two college friends sitting over midnight coffee, realized traditional software agencies were either too technical without business vision, or too commercial without engineering rigor. They decided to join forces.',
    },
    {
      year: '2023',
      title: 'Early Client Work',
      desc: 'Orynez began delivering custom web applications and digital growth work for local businesses, learning what small teams actually need from software.',
    },
    {
      year: '2024',
      title: 'SaaS Tools & Orynez Learn',
      desc: 'Expanded into building our own SaaS products and Orynez Learn — practical tech education for students and developers.',
    },
    {
      year: 'Present',
      title: 'Products & Services Today',
      desc: 'Today Orynez builds web applications, custom software and SaaS products (NahiQ, Trivon, Rivaa and more), digital marketing, and tech education through Orynez Learn — based in Chennai, India.',
    },
  ];

  const coreValues = [
    {
      num: '01',
      title: 'Engineering Excellence',
      desc: "We don't cut corners. Every line of code is written for speed, security, and long-term scalability.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      ),
    },
    {
      num: '02',
      title: 'Strategic Impact',
      desc: 'Every feature we build is directly aligned with business ROI, user conversion, and market growth.',
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      ),
    },
    {
      num: '03',
      title: 'Radical Transparency',
      desc: 'Clear communication, honest timelines, and no hidden complexity-we treat clients as true partners.',
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
    },
    {
      num: '04',
      title: 'Knowledge Sharing',
      desc: 'Through Orynez Learn, we believe in elevating the next generation of software engineers and entrepreneurs.',
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      ),
    },
  ];

  const teamMembers = [
    {
      name: 'Karthik Raja',
      role: 'Founder & Chief Technology Officer',
      badge: 'CTO',
      avatar: '/site/ka.webp',
      dept: 'Engineering & AI',
      email: 'contact@orynez.com',
    },
    {
      name: 'Joe Lawrance',
      role: 'Co-Founder & Chief Executive Officer',
      badge: 'CEO',
      avatar: '/site/joe.webp',
      dept: 'Strategy & Growth',
      email: 'contact@orynez.com',
    },
    {
      name: 'Varshan',
      role: 'Chief Operating Officer',
      badge: 'COO',
      avatar: '/site/var.webp',
      dept: 'Global Operations',
      email: 'contact@orynez.com',
    },
    {
      name: 'Mythrehe',
      role: 'Chief Product Officer',
      badge: 'CPO',
      avatar: '/site/mythu.webp',
      dept: 'Product & UX Design',
      email: 'contact@orynez.com',
    },
    {
      name: 'Madhu Mitha',
      role: 'Chief Human Resources Officer',
      badge: 'CHRO',
      avatar: '/site/madhu.webp',
      dept: 'People & Culture',
      email: 'contact@orynez.com',
    },
    {
      name: 'Satheesh',
      role: 'Chief Information Officer',
      badge: 'CIO',
      avatar: '/site/satheesh.webp',
      dept: 'Internal Technology',
      email: 'contact@orynez.com',
    },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className="page-hero">
        <HeroBackground />
        <div
          className="container"
          style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
          <div style={{ maxWidth: '880px', margin: '0 auto' }}>
            <span className="eyebrow reveal-up">
              BORN IN COLLEGE • BUILT TO SCALE
            </span>
            <h1 className="reveal-up stagger-1">
              Two Founders. One Visionary Technology Engine.
            </h1>
            <p
              className="page-hero-subtext reveal-up stagger-2"
              style={{ margin: '0 auto' }}>
              Orynez was born when two college friends-Karthik, a passionate
              tech engineer, and Joe, a strategic business thinker-combined
              their skills to bridge the gap between complex code and real-world
              market success.
            </p>
          </div>
        </div>
      </section>

      {/* FOUNDERS SECTION */}
      <section
        className="section hero-next"
        style={{ backgroundColor: '#F8FAFC', padding: '100px 24px' }}>
        <div className="container">
          <div
            className="text-center reveal-up"
            style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span className="eyebrow">MEET THE FOUNDERS</span>
            <h2
              style={{
                fontSize: '38px',
                fontWeight: 800,
                color: '#0F172A',
                marginTop: '12px',
              }}>
              The Synergy of Code & Strategy
            </h2>
            <p
              style={{
                color: '#64748B',
                maxWidth: '680px',
                margin: '16px auto 0',
                fontSize: '17px',
              }}>
              How CTO Karthik and CEO Joe transformed a college project into an
              enterprise software company.
            </p>
          </div>

          <div className="grid-2 reveal-up stagger-1" style={{ gap: '32px' }}>
            {founders.map((founder, idx) => (
              <div key={idx} className="card about-founder-card">
                <div>
                  <div
                    className="about-founder-header"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      marginBottom: '20px',
                    }}>
                    <img
                      src={founder.image}
                      alt={founder.name}
                      style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid #7C3AED',
                        boxShadow: '0 8px 20px rgba(124, 58, 237, 0.25)',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: '0.12em',
                          color: '#7C3AED',
                        }}>
                        {founder.tagline}
                      </span>
                      <h3
                        style={{
                          fontSize: '24px',
                          fontWeight: 800,
                          color: '#0F172A',
                          margin: '2px 0 0 0',
                        }}>
                        {founder.name}
                      </h3>
                      <p
                        style={{
                          fontSize: '14px',
                          color: '#64748B',
                          fontWeight: 600,
                        }}>
                        {founder.role}
                      </p>
                    </div>
                  </div>

                  <p
                    style={{
                      color: '#334155',
                      fontSize: '16px',
                      lineHeight: 1.7,
                      marginBottom: '24px',
                    }}>
                    {founder.bio}
                  </p>

                  <div style={{ marginBottom: '24px' }}>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#94A3B8',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        display: 'block',
                        marginBottom: '10px',
                      }}>
                      Key Expertise
                    </span>
                    <div
                      style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {founder.skills.map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            padding: '6px 14px',
                            borderRadius: '100px',
                            background: '#F1F5F9',
                            color: '#475569',
                            border: '1px solid #E2E8F0',
                          }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    background:
                      'linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)',
                    color: '#FFFFFF',
                    marginTop: '12px',
                  }}>
                  <p
                    style={{
                      fontSize: '14px',
                      fontStyle: 'italic',
                      lineHeight: 1.6,
                      margin: 0,
                      color: '#E2E8F0',
                    }}>
                    "{founder.quote}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COLLEGE FOUNDERS ORIGINS PHOTO SHOWCASE */}
      <section
        className="section"
        style={{ backgroundColor: '#FFFFFF', padding: '90px 24px' }}>
        <div className="container">
          <div
            className="grid-2 reveal-up"
            style={{ alignItems: 'center', gap: '48px' }}>
            <div>
              <span className="eyebrow">WHERE IT ALL STARTED</span>
              <h2
                style={{
                  fontSize: '36px',
                  fontWeight: 800,
                  color: '#0F172A',
                  marginTop: '12px',
                  marginBottom: '20px',
                  letterSpacing: '-0.02em',
                }}>
                From College Roots to Building Industry Enterprise Software
              </h2>
              <p
                style={{
                  color: '#475569',
                  fontSize: '17px',
                  lineHeight: 1.7,
                  marginBottom: '24px',
                }}>
                Orynez was founded during Karthik and Joe's college days. What
                started as late-night coding sessions, building custom web
                tools, and defining digital strategies in college dorms quickly
                evolved into an enterprise technology company serving global
                clients.
              </p>
            </div>

            <div
              style={{
                position: 'relative',
                borderRadius: '24px',
                overflow: 'hidden',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.12)',
                border: '1px solid #E2E8F0',
              }}>
              <img
                src="/site/founders.webp"
                alt="Orynez Founders Karthik and Joe during College Days"
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  objectFit: 'cover',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ORIGIN TIMELINE */}
      <section
        className="section"
        style={{ padding: '90px 24px', backgroundColor: '#F8FAFC' }}>
        <div className="container">
          <div
            className="text-center reveal-up"
            style={{ textAlign: 'center', marginBottom: '64px' }}>
            <span className="eyebrow">OUR JOURNEY</span>
            <h2
              style={{
                fontSize: '38px',
                fontWeight: 800,
                color: '#0F172A',
                marginTop: '12px',
              }}>
              From College Dorm to Industry Powerhouse
            </h2>
          </div>

          <div className="grid-4 reveal-up stagger-1" style={{ gap: '24px' }}>
            {timelineSteps.map((step, idx) => (
              <div key={idx} className="card about-timeline-card">
                <span
                  style={{
                    fontSize: '32px',
                    fontWeight: 900,
                    background:
                      'linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'block',
                    marginBottom: '12px',
                  }}>
                  {step.year}
                </span>
                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0F172A',
                    marginBottom: '10px',
                  }}>
                  {step.title}
                </h3>
                <p
                  style={{
                    fontSize: '14px',
                    color: '#64748B',
                    lineHeight: 1.65,
                    margin: 0,
                  }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ORYNEZ BRAND STORY / MEANING BEHIND ORYNEZ */}
      <OrynezMeaning />

      {/* CORE VALUES - WHAT DRIVES US */}
      <section className="section about-values-section">
        <div className="container">
          <div
            className="text-center reveal-up"
            style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span className="eyebrow">WHAT DRIVES US</span>
            <h2 className="about-values-main-title">
              Built on Unshakable Principles
            </h2>
            <p className="about-values-sub-desc">
              The core engineering and strategic values that govern every
              project we deliver.
            </p>
          </div>

          <div className="grid-4 reveal-up stagger-1" style={{ gap: '24px' }}>
            {coreValues.map((val, idx) => (
              <div key={idx} className="card about-value-card">
                <div className="about-value-card-header">
                  <div className="about-value-icon-box">{val.icon}</div>
                  <span className="about-value-num">{val.num}</span>
                </div>
                <h3 className="about-value-title">{val.title}</h3>
                <p className="about-value-desc">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXECUTIVE TEAM SECTION (COMPACT LIGHT UI) */}
      <section className="section about-team-section">
        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <div
            className="text-center reveal-up"
            style={{ textAlign: 'center' }}>
            <span className="eyebrow">THE LEADERSHIP TEAM</span>
            <h2 className="about-team-main-title">Meet Our Leadership</h2>
            <p className="about-team-sub-desc">
              The core team driving engineering, strategy, operations, product,
              and human capital at Orynez.
            </p>
          </div>

          <div className="about-team-grid reveal-up stagger-1">
            {teamMembers.map((member, idx) => (
              <a
                key={idx}
                href={`mailto:${member.email}`}
                className="about-team-card"
                title={`Email ${member.name} (${member.email})`}>
                <div className="about-team-card-arrow">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M7 17L17 7M17 7H7M17 7V17" />
                  </svg>
                </div>
                <div className="about-team-avatar-wrapper">
                  <img
                    src={member.avatar}
                    alt={`${member.name} - ${member.role}`}
                    className="about-team-avatar-img"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/male01.jpg';
                    }}
                  />
                </div>
                <span className="about-team-badge">{member.badge}</span>
                <h3 className="about-team-name">{member.name}</h3>
                <p className="about-team-role">{member.role}</p>
                <p className="about-team-dept">{member.dept}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
