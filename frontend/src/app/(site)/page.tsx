'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import OrynezMeaning from '@/site/components/OrynezMeaning';

// Top Progress Bar Component
function ScrollProgressBar({ progress }: { progress: number }) {
  return (
    <div className="scroll-progress-container" aria-hidden="true">
      <div className="scroll-progress-bar" style={{ width: `${progress}%` }} />
    </div>
  );
}

// Floating Back to Top Button with Circular Gauge
function ScrollToTopButton({ progress }: { progress: number }) {
  const isActive = progress > 8;
  const circleRadius = 22;
  const circumference = 2 * Math.PI * circleRadius; // ~138.2
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      className={`scroll-to-top-btn ${isActive ? 'is-active' : ''}`}
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      title="Back to top">
      <svg className="scroll-gauge-svg" viewBox="0 0 52 52">
        <defs>
          <linearGradient
            id="scrollGaugeGrad"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="50%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <circle
          className="scroll-gauge-circle-bg"
          cx="26"
          cy="26"
          r={circleRadius}
        />
        <circle
          className="scroll-gauge-circle-fill"
          cx="26"
          cy="26"
          r={circleRadius}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: strokeDashoffset,
          }}
        />
      </svg>
      <svg
        className="arrow-svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round">
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
      </svg>
    </button>
  );
}

const rotatingWords = ['passion', 'purpose', 'perfection', 'power', 'precision'];

export default function Home() {
  const [scrollProgress, setScrollProgress] = useState(0);

  // Typewriter effect state
  const [wordIndex, setWordIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Scroll Progress Listener
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (currentY / docHeight) * 100 : 0;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollProgress(Math.min(Math.max(progress, 0), 100));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Intersection Observer for Bi-Directional Scroll Animations (Animates IN on scroll down, reverses OUT on scroll back up)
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
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    });

    const selector =
      '.reveal-up, .reveal-left, .reveal-right, .reveal-scale, .reveal-curtain, .fade-up';
    const elements = document.querySelectorAll(selector);
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // Typewriter logic
  useEffect(() => {
    const currentWord = rotatingWords[wordIndex];

    if (isPaused) {
      const pauseTimer = setTimeout(() => {
        setIsPaused(false);
        setIsDeleting(true);
      }, 1600);
      return () => clearTimeout(pauseTimer);
    }

    if (!isDeleting) {
      if (displayedText.length < currentWord.length) {
        const typeTimer = setTimeout(() => {
          setDisplayedText(currentWord.slice(0, displayedText.length + 1));
        }, 80);
        return () => clearTimeout(typeTimer);
      } else {
        const pauseStart = setTimeout(() => setIsPaused(true), 0);
        return () => clearTimeout(pauseStart);
      }
    } else {
      if (displayedText.length > 0) {
        const deleteTimer = setTimeout(() => {
          setDisplayedText(currentWord.slice(0, displayedText.length - 1));
        }, 45);
        return () => clearTimeout(deleteTimer);
      } else {
        const nextWord = setTimeout(() => {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % rotatingWords.length);
        }, 0);
        return () => clearTimeout(nextWord);
      }
    }
  }, [displayedText, isDeleting, isPaused, wordIndex]);

  // Product highlights auto-slider (honest product cards, no testimonials)
  const [activeTestimonial, setActiveTestimonial] = useState(1);
  const [isTestimonialHovered, setIsTestimonialHovered] = useState(false);

  const testimonials = [
    {
      name: 'NahiQ',
      role: 'Pickup-first restaurant ordering',
      quote:
        'Skip the queue. NahiQ lets customers order ahead and pick up — no delivery logistics — with restaurant subscriptions from ₹299/month and no per-order commission at launch.',
      avatar: '/site/apps.webp',
      href: '/products/nahiq',
    },
    {
      name: 'Orynez Learn',
      role: 'Practical tech education',
      quote:
        'Video courses with guided chapters, quizzes, progress tracking and verified certificates. Start with Python Programming — a complete beginner course of 10 chapters and 80 lessons.',
      avatar: '/site/learn.webp',
      href: '/learn',
    },
    {
      name: 'Trivon',
      role: 'Smart PG management',
      quote:
        'PG management for India — QR meal tokens, billing, resident experience, staff and multi-PG operations in one platform, from ₹1,499/month.',
      avatar: '/site/proj-02.webp',
      href: '/products/trivon',
    },
    {
      name: 'Rivaa',
      role: 'Salon & beauty ERP — in development',
      quote:
        'A dedicated management platform for salons and beauty businesses, currently in active development. Product details and early access are available on enquiry.',
      avatar: '/site/webapp.webp',
      href: '/products/rivaa',
    },
  ];

  useEffect(() => {
    if (isTestimonialHovered) return;
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [isTestimonialHovered, testimonials.length]);


  return (
    <>
      {/* Top Reading Progress Bar */}
      <ScrollProgressBar progress={scrollProgress} />

      {/* Floating Back to Top Button */}
      <ScrollToTopButton progress={scrollProgress} />

      {/* HERO SECTION - CLEAN & STATIC WITHOUT DISTRACTING EFFECTS */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-left">
            <div className="hero-img-box">
              <img
                src="/site/hero.webp"
                alt="Orynez technology and digital solutions illustration"
                className="hero-img"
              />
            </div>
          </div>

          <div className="hero-right">
            <span className="hero-category">BUILD • GROW • EVOLVE</span>

            <h1 className="hero-title">
              We turn technology into{' '}
              <span className="highlight-purple">business impact.</span>
            </h1>

            <p className="hero-description">
              Orynez brings technology, creativity, and digital growth together
              to build websites, applications, products, and experiences that
              help businesses move forward.
            </p>

            <div className="hero-action-row">
              <Link href="/contact?type=Custom Software" className="btn-primary">
                Start a Project
              </Link>
              <Link href="/services" className="btn-secondary">
                Explore What We Do
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ORYNEZ LEARN BANNER */}
      <section className="upcoming-workshop-banner-section">
        <div className="container">
          <div className="upcoming-workshop-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{
                background: 'rgba(124, 58, 237, 0.22)',
                border: '1px solid rgba(192, 132, 252, 0.45)',
                borderRadius: '16px',
                padding: '12px 18px',
                color: '#C084FC',
                fontWeight: '900',
                fontSize: '14px',
                textAlign: 'center',
                lineHeight: '1.2'
              }}>
                PRACTICAL<br /><span style={{ fontSize: '11px', color: '#FFFFFF', opacity: 0.8 }}>LEARNING</span>
              </div>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '800', color: '#C084FC', letterSpacing: '0.12em' }}>
                  ORYNEZ LEARN • TECH & SKILLS
                </span>
                <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#FFFFFF', margin: '4px 0 2px' }}>
                  Master Modern Tech & Full-Stack Engineering
                </h3>
                <p style={{ fontSize: '14px', color: '#94A3B8', margin: 0 }}>
                  Learn by building real-world software, modern web platforms, and production systems.
                </p>
              </div>
            </div>
            <div>
              <Link href="/learn" className="btn-primary" style={{ padding: '14px 28px', fontSize: '15px' }}>
                Explore Orynez Learn →
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* SERVICES SECTION - RICH SCROLL FADE-IN */}
      <section id="services" className="section services-section">
        <div className="container">
          <div className="services-header-row reveal-up">
            <div className="services-header-left">
              <span className="services-eyebrow">WHAT WE DO</span>
              <h2 className="services-main-title">
                Everything you need to
                <br />
                <span className="highlight-purple">build, grow & learn.</span>
              </h2>
            </div>
            <div className="services-header-right">
              <p>
                Orynez brings technology, digital growth, and practical learning
                together to help businesses and people move forward in the
                digital world.
              </p>
              <p>
                From building digital experiences and business applications to
                growing brands and teaching the technologies behind them, Orynez
                creates solutions for the digital future.
              </p>
            </div>
          </div>

          <div className="services-4col-grid">
            {/* Card 1: Website Development */}
            <div className="service-col-item reveal-up stagger-1">
              <div>
                <div className="service-icon-wrap">
                  <svg
                    width="56"
                    height="56"
                    viewBox="0 0 64 64"
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <rect x="8" y="12" width="48" height="40" rx="6" />
                    <line x1="8" y1="24" x2="56" y2="24" />
                    <circle cx="16" cy="18" r="2" fill="#7C3AED" />
                    <circle cx="23" cy="18" r="2" fill="#7C3AED" />
                    <circle cx="30" cy="18" r="2" fill="#7C3AED" />
                    <path d="M16 32h16M16 40h24" />
                  </svg>
                </div>
                <h3 className="service-col-title">
                  Website
                  <br />
                  development
                </h3>
              </div>
              <Link href="/services/website-development" className="service-col-link">
                <span className="read-more-text">Read More</span>
                <span className="arrow-icon">&rarr;</span>
              </Link>
            </div>

            {/* Card 2: Web & Software Applications */}
            <div className="service-col-item reveal-up stagger-2">
              <div>
                <div className="service-icon-wrap">
                  <svg
                    width="56"
                    height="56"
                    viewBox="0 0 64 64"
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <rect x="10" y="10" width="44" height="44" rx="8" />
                    <polyline points="22 26 15 32 22 38" />
                    <polyline points="42 26 49 32 42 38" />
                    <line x1="35" y1="24" x2="29" y2="40" />
                  </svg>
                </div>
                <h3 className="service-col-title">
                  Web & Software
                  <br />
                  applications
                </h3>
              </div>
              <Link href="/services/web-applications" className="service-col-link">
                <span className="read-more-text">Read More</span>
                <span className="arrow-icon">&rarr;</span>
              </Link>
            </div>

            {/* Card 3: Digital Marketing */}
            <div className="service-col-item reveal-up stagger-3">
              <div>
                <div className="service-icon-wrap">
                  <svg
                    width="56"
                    height="56"
                    viewBox="0 0 64 64"
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M12 48 L26 34 L36 42 L52 20" />
                    <polyline points="40 20 52 20 52 32" />
                    <circle cx="52" cy="20" r="3" fill="#7C3AED" />
                    <line x1="10" y1="52" x2="54" y2="52" />
                  </svg>
                </div>
                <h3 className="service-col-title">
                  Digital
                  <br />
                  marketing
                </h3>
              </div>
              <Link href="/services/digital-marketing" className="service-col-link">
                <span className="read-more-text">Read More</span>
                <span className="arrow-icon">&rarr;</span>
              </Link>
            </div>

            {/* Card 4: Orynez Learn */}
            <div className="service-col-item reveal-up stagger-4">
              <div>
                <div className="service-icon-wrap">
                  <svg
                    width="56"
                    height="56"
                    viewBox="0 0 64 64"
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <polygon points="32 10 56 22 32 34 8 22 32 10" />
                    <path d="M16 26v16c0 4 7 8 16 8s16-4 16-8V26" />
                    <line x1="50" y1="25" x2="50" y2="44" />
                  </svg>
                </div>
                <h3 className="service-col-title">
                  Orynez
                  <br />
                  Learn
                </h3>
              </div>
              <Link href="/learn" className="service-col-link">
                <span className="read-more-text">Read More</span>
                <span className="arrow-icon">&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* INDUSTRIES SECTION - STAGGERED FADE & SCALE POP */}
      <section className="industries-section-bg">
        <div className="industries-overlay"></div>
        <div className="container industries-container">
          <div className="industries-content-left">
            <div className="industries-header reveal-left">
              <span className="industries-eyebrow">INDUSTRIES WE SERVE</span>
              <h2 className="industries-title">
                Digital solutions
                <br />
                for <span className="highlight-purple">every industry.</span>
              </h2>
              <p className="industries-subtext">
                We build digital solutions around the unique needs of your
                business.
              </p>
            </div>

            <div className="industries-cloud">
              {[
                'Healthcare & Pharmacy',
                'Retail & E-commerce',
                'Restaurants',
                'Education',
                'Manufacturing & Logistics',
                'Textile & Apparel',
                'Professional Services',
                'Sports & Entertainment',
                'Finance & Banking',
              ].map((ind, idx) => (
                <div
                  key={ind}
                  className={`industry-pill reveal-scale stagger-${(idx % 6) + 1}`}>
                  <span className="pill-dot"></span>
                  {ind}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EXPERIENCE SECTION - ATTRACTIVE SLIDE FADE & ARTWORK REVEAL */}
      <section className="section experience-section">
        <div className="container" style={{ textAlign: 'center' }}>
          <span
            className="services-eyebrow reveal-up"
            style={{ textAlign: 'center' }}>
            THE ORYNEZ WAY
          </span>

          <h2 className="experience-title reveal-up stagger-1">
            From ideas to digital solutions,
            <br />
            built with{'  '}
            <span className="typewriter-word-wrap">
              <span className="typewriter-text">{displayedText}</span>
              <span className="typewriter-cursor" aria-hidden="true" />
            </span>
          </h2>

          <div className="experience-visual-wrapper">
            <div className="center-art-box reveal-scale">
              <img
                src="/site/apps.webp"
                alt="Orynez digital solutions"
                className="center-art-img"
              />
            </div>

            <div className="card-overlapping card-left-hours reveal-left stagger-2">
              <h3 className="card-hours-title">What we build</h3>

              <p className="card-hours-subtext">
                Digital solutions designed around real business needs.
              </p>

              <ul className="card-hours-list">
                <li>
                  <span className="hours-dot"></span>
                  Websites & Web Apps
                </li>
                <li>
                  <span className="hours-dot"></span>
                  Custom Software & ERP
                </li>
                <li>
                  <span className="hours-dot"></span>
                  Digital Experiences
                </li>
              </ul>
            </div>

            <div className="card-overlapping card-right-relax reveal-right stagger-3">
              <h3 className="card-relax-title">Let’s build it.</h3>

              <p className="card-relax-subtext">
                Have an idea, a business problem, or something you want to take
                digital?
              </p>

              <Link href="/contact?type=Custom Software" className="btn-our-team">
                START A PROJECT
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BRAND STORY - WHAT ORYNEZ STANDS FOR */}
      <OrynezMeaning showPillars={false} />

      {/* OUR PRODUCTS SECTION - SMOOTH FADE UP REVEAL */}
      <section
        className="section testimonials-slider-section reveal-up"
        onMouseEnter={() => setIsTestimonialHovered(true)}
        onMouseLeave={() => setIsTestimonialHovered(false)}>
        <div className="container">
          <div className="testimonials-slider-header reveal-up">
            <span
              className="services-eyebrow"
              style={{ textAlign: 'center', marginBottom: '16px' }}>
              OUR PRODUCTS
            </span>
            <h2 className="testimonials-slider-title">
              Products we build
              <br />
              and stand behind
            </h2>
          </div>

          <div className="testimonials-slider-grid reveal-up stagger-1">
            {[
              (activeTestimonial - 1 + testimonials.length) %
                testimonials.length,
              activeTestimonial,
              (activeTestimonial + 1) % testimonials.length,
            ].map((itemIdx, slotIdx) => {
              const item = testimonials[itemIdx];
              const isActive = slotIdx === 1;
              return (
                <div key={item.name} className="testimonial-slide-col">
                  <div
                    className={`testimonial-box ${
                      isActive ? 'active' : 'inactive'
                    }`}>
                    <div className="testimonial-quote-icon">
                      <svg
                        width="32"
                        height="24"
                        viewBox="0 0 32 24"
                        fill={isActive ? '#F472B6' : '#EC4899'}>
                        <path d="M0 15.2C0 6.8 5.2 1.2 12.8 0L14.4 2.8C10 4.2 7.6 6.8 7 9.4H12.8V24H0V15.2ZM16.8 15.2C16.8 6.8 22 1.2 29.6 0L31.2 2.8C26.8 4.2 24.4 6.8 23.8 9.4H29.6V24H16.8V15.2Z" />
                      </svg>
                    </div>
                    <p className="testimonial-quote-text">{item.quote}</p>
                    <div className="testimonial-speech-tail" />
                  </div>

                  <div className="testimonial-client-meta">
                    <div className="testimonial-avatar-wrap">
                      <img
                        src={item.avatar}
                        alt={item.name}
                        className="testimonial-avatar-img"
                      />
                    </div>
                    <div className="testimonial-client-name">{item.name}</div>
                    <div className="testimonial-client-role">{item.role}</div>
                    <Link href={item.href} style={{ fontSize: '13px', fontWeight: 700, color: '#7C3AED' }}>
                      View product &rarr;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="testimonial-dots-row reveal-up stagger-2">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                className={`testimonial-dot-btn ${
                  idx === activeTestimonial ? 'active' : ''
                }`}
                onClick={() => setActiveTestimonial(idx)}
                aria-label={`Go to product ${idx + 1}: ${testimonials[idx].name}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* MOBILE APP SECTION - SPLIT SLIDE FADE REVEAL */}
      <section className="section mobile-app-section">
        <div className="container">
          <div className="mobile-app-grid">
            <div className="mobile-app-left reveal-left">
              <div className="mobile-app-img-box">
                <img
                  src="/site/we.webp"
                  alt="Orynez web application development"
                  className="mobile-app-img"
                />
              </div>

              <div className="mobile-app-black-card reveal-up stagger-2">
                <h3 className="black-card-text">
                  We build
                  <br />
                  digital
                  <br />
                  solutions
                </h3>
              </div>
            </div>

            <div className="mobile-app-right reveal-right stagger-1">
              <span className="services-eyebrow">WHAT WE BUILD</span>

              <h2 className="mobile-app-title">
                Powerful web
                <br />
                applications built for <br />
                <span className="highlight-purple">real business needs.</span>
              </h2>

              <p className="mobile-app-desc">
                From business platforms and ERP systems to SaaS products and
                custom applications, we build secure, scalable solutions
                designed around how your business works.
              </p>

              <div className="feature-steps-list">
                <div className="feature-step-row reveal-up stagger-2">
                  <div className="step-left">
                    <span className="step-num">01.</span>
                    <span className="step-title">Business Applications</span>
                  </div>
                </div>

                <div className="feature-step-row reveal-up stagger-3">
                  <div className="step-left">
                    <span className="step-num">02.</span>
                    <span className="step-title">Custom Software & SaaS</span>
                  </div>
                </div>
              </div>

              <Link
                href="/services/web-applications"
                className="btn-our-portfolio reveal-up stagger-5">
                EXPLORE APPLICATIONS
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STATS SECTION - COUNTER & STAGGERED FADE-IN */}
      <section className="section stats-section">
        <svg
          className="stats-bg-curves"
          width="240"
          height="220"
          viewBox="0 0 240 220"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1.2">
          <path d="M-40 -40 C70 20 90 150 -40 260" />
          <path d="M-80 0 C140 40 160 190 -80 280" />
          <path d="M-120 40 C200 60 220 230 -120 320" />
        </svg>

        <div className="container">

          <div className="values-row">
            {[
              {
                t: 'Build',
                d: 'We turn ideas into websites, applications, and software built around real business needs.',
              },
              {
                t: 'Grow',
                d: 'We help businesses build their digital presence, reach their audience, and grow online.',
              },
              {
                t: 'Learn',
                d: 'We make technology practical through projects, training, and hands-on learning.',
              },
            ].map((v, idx) => (
              <div
                key={v.t}
                className={`value-prop reveal-up stagger-${idx + 1}`}>
                <h4>{v.t}</h4>
                <p>{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
