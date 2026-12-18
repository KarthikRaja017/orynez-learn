'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

export default function CareersPage() {
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-up').forEach(el => observerRef.current?.observe(el));
    return () => observerRef.current?.disconnect();
  }, []);

  const positions = [
    {
      title: "Senior Full Stack Engineer",
      type: "Full-time",
      location: "Remote / Chennai",
      team: "Product Engineering",
      link: "/contact?job=Senior Full Stack Engineer"
    },
    {
      title: "UI/UX Product Designer",
      type: "Full-time",
      location: "Remote",
      team: "Design",
      link: "/contact?job=UI/UX Product Designer"
    },
    {
      title: "Backend Specialist (Node/Go)",
      type: "Full-time",
      location: "Chennai",
      team: "Platform",
      link: "/contact?job=Backend Specialist (Node/Go)"
    },
    {
      title: "Full Stack Developer Intern",
      type: "Internship",
      location: "Chennai",
      team: "Product Engineering",
      link: "/contact?job=Full Stack Developer Intern"
    },
    {
      title: "Project Manager",
      type: "Full-time",
      location: "Remote",
      team: "Operations",
      link: "/contact?job=Project Manager"
    }
  ];

  const values = [
    {
      title: "Absolute Precision",
      desc: "We don't just ship code; we engineer solutions that stand the test of time and scale.",
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    },
    {
      title: "Radical Transparency",
      desc: "Open communication and honesty are the foundations of our high-performing teams.",
      icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
    },
    {
      title: "Deep Ownership",
      desc: "Every team member has the autonomy to make decisions and own their impact.",
      icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
    }
  ];

  return (
    <>
      <section className="page-hero">
        <HeroBackground />
        <div className="hero-overlay"></div>
        <div className="container">
          <div className="hero-content" style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
            <span className="eyebrow fade-up">Careers</span>
            <h1 className="fade-up" style={{ transitionDelay: "100ms" }}>
              Help us build the <span style={{ color: 'var(--site-primary)' }}>next generation</span> of software.
            </h1>
            <p className="page-hero-subtext fade-up" style={{ transitionDelay: "200ms", margin: '0 auto' }}>
              Join a team of elite engineers and designers dedicated to transforming industries through precision-engineered technology.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="section hero-next">
        <div className="container">
          <div className="text-center" style={{ marginBottom: '80px', textAlign: 'center' }}>
            <span className="eyebrow fade-up">Culture</span>
            <h2 className="fade-up">Driven by principles, not just deadlines.</h2>
          </div>

          <div className="grid-3">
            {values.map((val, idx) => (
              <div key={val.title} className="card fade-up" style={{ transitionDelay: `${idx * 100}ms`, textAlign: 'center' }}>
                <div className="card-icon" style={{ margin: '0 auto 24px' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={val.icon}></path>
                  </svg>
                </div>
                <h3 style={{ fontSize: '20px', marginBottom: '16px' }}>{val.title}</h3>
                <p style={{ fontSize: '15px', color: 'var(--site-text-muted)', lineHeight: 1.6 }}>{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Perks / Benefits Banner */}
      <section className="section" style={{ backgroundColor: 'var(--site-dark-bg)', color: '#FFFFFF', overflow: 'hidden' }}>
        <div className="container">
          <div className="careers-perks-grid">
            <div className="fade-up">
              <span className="eyebrow" style={{ color: 'rgba(255,255,255,0.5)' }}>Benefits</span>
              <h2 style={{ color: '#FFFFFF', marginBottom: '32px' }}>A workspace that works for you.</h2>
              <ul className="careers-benefits-list">
                <li style={{ display: 'flex', gap: '12px', fontSize: '15px' }}>
                  <span style={{ color: 'var(--site-primary)' }}>✓</span> Remote-Friendly, Chennai-Based
                </li>
                <li style={{ display: 'flex', gap: '12px', fontSize: '15px' }}>
                  <span style={{ color: 'var(--site-primary)' }}>✓</span> Work on Real Products
                </li>
                <li style={{ display: 'flex', gap: '12px', fontSize: '15px' }}>
                  <span style={{ color: 'var(--site-primary)' }}>✓</span> Learning & Growth Budget
                </li>
                <li style={{ display: 'flex', gap: '12px', fontSize: '15px' }}>
                  <span style={{ color: 'var(--site-primary)' }}>✓</span> Modern Tech Stack & Tools
                </li>
              </ul>
            </div>
            <div className="fade-up" style={{ transitionDelay: '200ms' }}>
              <div className="careers-quote-box">
                <p style={{ fontSize: '24px', fontStyle: 'italic', opacity: 0.8, lineHeight: 1.6, marginBottom: '24px' }}>
                  "At Orynez, we don't just solve problems; we define new standards. Every day is an opportunity to learn from the best."
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--site-primary)' }}></div>
                  <div>
                    <p style={{ fontWeight: 700 }}>Lead Engineer</p>
                    <p style={{ fontSize: '13px', opacity: 0.5 }}>Core Platform Team</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="section section-offwhite" id="open-positions">
        <div className="container">
          <div className="text-center" style={{ marginBottom: '60px', textAlign: 'center' }}>
            <span className="eyebrow fade-up">Opportunities</span>
            <h2 className="fade-up">Open Positions</h2>
          </div>

          <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {positions.map((job, idx) => (
              <div 
                key={job.title} 
                className="fade-up" 
                style={{ 
                  transitionDelay: `${idx * 100}ms`,
                  backgroundColor: '#FFFFFF',
                  padding: '32px 40px',
                  borderRadius: '24px',
                  border: '1px solid var(--site-primary-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.3s ease'
                }}
              >
                <div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--site-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>
                    {job.team} • {job.type}
                  </span>
                  <h3 style={{ fontSize: '20px', marginBottom: '4px' }}>{job.title}</h3>
                  <p style={{ fontSize: '14px', color: 'var(--site-text-muted)' }}>{job.location}</p>
                </div>
                <Link href={job.link} className="btn" style={{ border: '1px solid var(--site-primary-border)', color: 'var(--site-primary)', padding: '12px 24px' }}>
                  Apply Now &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* <section className="section" style={{ textAlign: "center", padding: '120px 0' }}>
        <div className="container">
          <span className="eyebrow fade-up">Spontaneous</span>
          <h2 className="fade-up">Don't see a perfect fit?</h2>
          <p className="fade-up" style={{ margin: "24px auto 48px", maxWidth: "600px", fontSize: '18px', color: 'var(--site-text-muted)' }}>
            We're always looking for exceptional talent. If you believe you can bring value to Orynez, tell us why.
          </p>
          <Link href="/contact?type=Job Application" className="btn btn-primary" style={{ padding: '18px 48px', fontSize: '18px' }}>
            Send an Open Application &rarr;
          </Link>
        </div>
      </section> */}
    </>
  );
}
