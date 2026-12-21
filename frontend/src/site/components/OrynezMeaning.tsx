'use client';

import React from 'react';

interface OrynezMeaningProps {
  showPillars?: boolean;
}

export default function OrynezMeaning({
  showPillars = true,
}: OrynezMeaningProps) {
  const stages = [
    {
      num: '01',
      letter: 'O',
      name: 'ORIGIN',
      tagline: '“Every journey starts with an idea.”',
      description:
        'Origin represents where everything begins - an idea, a business, a problem to solve, or a vision for something better.',
      isZenith: false,
    },
    {
      num: '02',
      letter: 'R',
      name: 'REACH',
      tagline: '“Take ideas beyond where they started.”',
      description:
        'Reach represents the ability to connect with people, customers, opportunities, and the digital world.',
      isZenith: false,
    },
    {
      num: '03',
      letter: 'Y',
      name: 'YOUR NETWORK',
      tagline: '“Technology becomes stronger when people connect.”',
      description:
        'Your Network represents the people, communities, customers, teams, and relationships that help ideas move forward.',
      isZenith: false,
    },
    {
      num: '04',
      letter: 'E',
      name: 'EMPOWER',
      tagline: '“Turn possibilities into action.”',
      description:
        'Empower represents using technology, knowledge, and digital solutions to help people and businesses do more.',
      isZenith: false,
    },
    {
      num: '05',
      letter: 'Z',
      name: 'ZENITH',
      tagline: '“Keep moving toward what is possible.”',
      description:
        'Zenith represents growth, progress, and reaching the highest point of what an idea or business can become.',
      isZenith: true,
    },
  ];

  const pillars = [
    {
      badge: 'BUILD',
      title: 'Digital Engineering',
      desc: 'Websites, applications, and software.',
      icon: (
        <svg
          width="24"
          height="24"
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
      badge: 'GROW',
      title: 'Digital Marketing',
      desc: 'Digital marketing and online growth.',
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      ),
    },
    {
      badge: 'LEARN',
      title: 'Tech Education',
      desc: 'Practical technology education through Orynez Learn.',
      icon: (
        <svg
          width="24"
          height="24"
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

  return (
    <section className="orynez-meaning-section" id="orynez-meaning">
      {/* Background Decorative Ambient Radial Glows */}
      <div className="meaning-bg-glow glow-top-left" aria-hidden="true" />
      <div className="meaning-bg-glow glow-bottom-right" aria-hidden="true" />

      <div className="container meaning-container">
        {/* SECTION HEADER */}
        <header className="meaning-header text-center reveal-up">
          <span className="meaning-eyebrow">THE MEANING BEHIND ORYNEZ</span>
          <h2 className="meaning-title">What does Orynez stand for?</h2>
          <p className="meaning-subtitle">
            Orynez represents a journey - from where an idea begins to how far
            it can reach, the people and connections around it, the power to
            grow, and the ambition to reach new heights.
          </p>

          <div className="meaning-flow-pill reveal-up stagger-1">
            <span>Origin</span>
            <span className="flow-arrow">→</span>
            <span>Reach</span>
            <span className="flow-arrow">→</span>
            <span>Your Network</span>
            <span className="flow-arrow">→</span>
            <span>Empower</span>
            <span className="flow-arrow">→</span>
            <span className="flow-highlight">Zenith</span>
          </div>
        </header>

        {/* 5 MEANINGS JOURNEY PATH (DESKTOP & MOBILE RESPONSIVE) */}
        <div className="meaning-journey-wrapper reveal-up stagger-2">
          {/* Subtle SVG Path Connecting the 5 Stages */}
          <div className="journey-svg-line-container" aria-hidden="true">
            <svg
              className="journey-svg-line"
              viewBox="0 0 1000 120"
              preserveAspectRatio="none">
              <path
                d="M 50 90 Q 275 80, 500 70 T 950 30"
                fill="none"
                stroke="url(#journeyGrad)"
                strokeWidth="3"
                strokeDasharray="6 6"
              />
              <defs>
                <linearGradient
                  id="journeyGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%">
                  <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#A855F7" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#C084FC" stopOpacity="1" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="meaning-cards-grid">
            {stages.map((stage) => (
              <article
                key={stage.letter}
                className={`meaning-card ${
                  stage.isZenith ? 'meaning-card-zenith' : ''
                }`}>
                <div className="card-top-meta">
                  <span className="stage-num">{stage.num}</span>
                  <div className="stage-letter-wrap">
                    <span className="stage-letter">{stage.letter}</span>
                  </div>
                </div>

                <h3 className="stage-name">{stage.name}</h3>
                <p className="stage-tagline">{stage.tagline}</p>
                <p className="stage-desc">{stage.description}</p>

                {stage.isZenith && (
                  <div className="zenith-badge-glow" aria-hidden="true">
                    <span>Peak Potential</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>

        {/* STRONG CENTRAL STATEMENT */}
        <div className="meaning-central-statement reveal-up">
          <div className="central-watermark" aria-hidden="true">
            <span>Origin</span>
            <span>•</span>
            <span>Reach</span>
            <span>•</span>
            <span>Your Network</span>
            <span>•</span>
            <span>Empower</span>
            <span>•</span>
            <span>Zenith</span>
          </div>

          <div className="central-content">
            <h3 className="central-quote">
              “From where you start
              <br />
              to where you can go.”
            </h3>
            <p className="central-subtext">
              That is the journey behind Orynez.
            </p>
          </div>
        </div>

        {/* ORYNEZ BRAND CONNECTION PILLARS */}
        {showPillars && (
          <div className="meaning-brand-pillars-wrap reveal-up">
            <div className="pillars-header text-center">
              <h3 className="pillars-title">Built around the journey.</h3>
              <p className="pillars-desc">
                At Orynez, we build digital solutions, help businesses grow
                their digital presence, and create practical opportunities to
                learn technology.
              </p>
            </div>

            <div className="pillars-grid">
              {pillars.map((pillar) => (
                <div key={pillar.badge} className="pillar-card">
                  <div className="pillar-icon-box">{pillar.icon}</div>
                  <span className="pillar-badge">{pillar.badge}</span>
                  <h4 className="pillar-card-title">{pillar.title}</h4>
                  <p className="pillar-card-desc">{pillar.desc}</p>
                </div>
              ))}
            </div>

            <div className="closing-statement text-center">
              <p>“That's the journey behind Orynez.”</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
