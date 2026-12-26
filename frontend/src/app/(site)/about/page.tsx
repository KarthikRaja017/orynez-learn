import React from 'react';
import type { Metadata } from 'next';
import { BookOpen, ShieldCheck, Target, Zap } from 'lucide-react';
import {
  IxCTA,
  IxHead,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Orynez was born when two college friends—Karthik Raja (Founder) and Joe Lawrance (Co-Founder)—combined engineering and business strategy. Meet our founders, story, meaning, principles, and leadership team.',
};

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const FOUNDERS = [
  {
    badge: 'The Engineering Mind',
    name: 'Karthik Raja',
    role: 'Founder',
    bio: 'A college computer science prodigy who spent late nights in the dorm building custom web engines, scalable backend systems, and automated tools. Obsessed with sub-second page loads, clean architecture, and cutting-edge web technologies.',
    expertise: [
      'Full-Stack Architecture',
      'AI & Cloud Systems',
      'Web Performance',
      'Database Optimization',
    ],
    quote:
      "Software shouldn't just work—it should feel effortless, lightning-fast, and built to withstand massive scale.",
    accent: '#7c3aed',
  },
  {
    badge: 'The Business & Operations Mind',
    name: 'Joe Lawrance',
    role: 'Co-Founder',
    bio: 'A dynamic college leader with a natural instinct for user psychology, digital marketing, and business execution. Deeply experienced in translating complex client needs into high-converting product strategies and brand growth engines.',
    expertise: [
      'Brand & Product Strategy',
      'Digital Marketing',
      'Operations & Growth',
      'Client Success',
    ],
    quote:
      "Great technology is useless if it doesn't solve real human problems and drive measurable business growth.",
    accent: '#f97316',
  },
];

const TIMELINE = [
  {
    year: '2022',
    title: 'The College Spark',
    desc: 'Karthik and Joe, two college friends sitting over midnight coffee, realized traditional software agencies were either too technical without business vision, or too commercial without engineering rigor. They decided to join forces.',
    accent: '#7c3aed',
  },
  {
    year: '2023',
    title: 'Early Client Victories',
    desc: 'Starting with local startups and mid-market enterprises, Orynez delivered custom web applications and growth marketing strategies that doubled client revenue, establishing a 100% client satisfaction record.',
    accent: '#f97316',
  },
  {
    year: '2024',
    title: 'SaaS Tools & Orynez Learn',
    desc: 'Expanded into building internal SaaS products and launched Orynez Learn—an initiative dedicated to educating thousands of students and developers with real-world tech and business skills.',
    accent: '#0d9488',
  },
  {
    year: 'Present',
    title: 'Global Enterprise Engine',
    desc: 'Today, Orynez is a full-service technology powerhouse powering web development, custom software, digital marketing, and tech education across Healthcare, Finance, E-Commerce, and SaaS worldwide.',
    accent: '#db2777',
  },
];

const MEANING = [
  {
    num: '01',
    letter: 'O',
    name: 'Origin',
    tagline: '“Every journey starts with an idea.”',
    desc: 'Origin represents where everything begins — an idea, a business, a problem to solve, or a vision for something better.',
    accent: '#7c3aed',
  },
  {
    num: '02',
    letter: 'R',
    name: 'Reach',
    tagline: '“Take ideas beyond where they started.”',
    desc: 'Reach represents the ability to connect with people, customers, opportunities, and the digital world.',
    accent: '#f97316',
  },
  {
    num: '03',
    letter: 'Y',
    name: 'Your Network',
    tagline: '“Technology becomes stronger when people connect.”',
    desc: 'Your Network represents the people, communities, customers, teams, and relationships that help ideas move forward.',
    accent: '#0d9488',
  },
  {
    num: '04',
    letter: 'E',
    name: 'Empower',
    tagline: '“Turn possibilities into action.”',
    desc: 'Empower represents using technology, knowledge, and digital solutions to help people and businesses do more.',
    accent: '#2563eb',
  },
  {
    num: '05',
    letter: 'Z',
    name: 'Zenith',
    tagline: '“Keep moving toward what is possible.”',
    desc: 'Zenith represents growth, progress, and reaching the highest point of what an idea or business can become.',
    accent: '#db2777',
  },
];

const PILLARS = [
  {
    label: 'BUILD',
    title: 'Digital Engineering',
    desc: 'Websites, applications, and software.',
    accent: '#7c3aed',
  },
  {
    label: 'GROW',
    title: 'Digital Marketing',
    desc: 'Digital marketing and online growth.',
    accent: '#f97316',
  },
  {
    label: 'LEARN',
    title: 'Tech Education',
    desc: 'Practical technology education through Orynez Learn.',
    accent: '#0d9488',
  },
];

const VALUES = [
  {
    num: '01',
    title: 'Engineering Excellence',
    desc: "We don't cut corners. Every line of code is written for speed, security, and long-term scalability.",
    icon: Zap,
    accent: '#7c3aed',
  },
  {
    num: '02',
    title: 'Strategic Impact',
    desc: 'Every feature we build is directly aligned with business ROI, user conversion, and market growth.',
    icon: Target,
    accent: '#f97316',
  },
  {
    num: '03',
    title: 'Radical Transparency',
    desc: 'Clear communication, honest timelines, and no hidden complexity—we treat clients as true partners.',
    icon: ShieldCheck,
    accent: '#0d9488',
  },
  {
    num: '04',
    title: 'Knowledge Sharing',
    desc: 'Through Orynez Learn, we believe in elevating the next generation of software engineers and entrepreneurs.',
    icon: BookOpen,
    accent: '#db2777',
  },
];

const LEADERS = [
  {
    badge: 'Founder',
    name: 'Karthik Raja',
    role: 'Founder',
    focus: 'Engineering and technology',
    bio: 'Leads product architecture, full-stack engineering and technical delivery.',
    image: '/site/ka.webp',
    accent: '#7c3aed',
  },
  {
    badge: 'Co-Founder',
    name: 'Joe Lawrance',
    role: 'Co-Founder',
    focus: 'Business strategy and growth',
    bio: 'Leads business strategy, brand development and client relationships.',
    image: '/site/joe.webp',
    accent: '#f97316',
  },
  {
    badge: 'COO & Director',
    name: 'Varshan K',
    role: 'COO and Director',
    focus: 'Operations and strategic execution',
    bio: 'Coordinates operational planning, product execution, team alignment and business initiatives.',
    image: '/site/var.webp',
    accent: '#0d9488',
  },
];

export default function AboutPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="05"
        ghost="Orynez"
        eyebrow="Born in College • Built to Scale"
        title={
          <>
            Two Founders.
            <br />
            One <span className="ix-grad">Visionary</span>{' '}
            <span className="ix-outline">Technology Engine.</span>
          </>
        }
        sub="Orynez was born when two college friends—Karthik, a passionate tech engineer, and Joe, a strategic business thinker—combined their skills to bridge the gap between complex code and real-world market success."
      />

      <IxMarquee
        items={[
          { label: 'Origin', accent: '#7c3aed' },
          { label: 'Reach', accent: '#f97316' },
          { label: 'Your Network', accent: '#0d9488' },
          { label: 'Empower', accent: '#2563eb' },
          { label: 'Zenith', accent: '#db2777' },
          {
            label: 'From where you start to where you can go',
            accent: '#7c3aed',
          },
        ]}
      />

      {/* (01) Meet the Founders */}
      <section className="ix-section ix-white" id="founders">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Meet the Founders"
            title={
              <>
                The Synergy of <span className="ix-grad">Code &amp; Strategy</span>
              </>
            }
            sub="How Karthik and Joe transformed a college project into an enterprise software company."
          />
          <div className="ix-grid-2">
            {FOUNDERS.map((founder, i) => (
              <article
                key={founder.name}
                className={`ix-card ix-person ix-reveal ix-d${i + 1}`}
                data-tilt
                style={accentVars(founder.accent)}>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
                  {founder.badge}
                </span>
                <h3 className="ix-h3" style={{ fontSize: 30, marginBottom: 4 }}>
                  {founder.name}
                </h3>
                <p
                  style={{
                    fontWeight: 700,
                    color: founder.accent,
                    margin: '0 0 14px',
                    fontSize: 15,
                  }}>
                  {founder.role}
                </p>
                <p style={{ margin: 0, lineHeight: 1.7, color: '#57536e' }}>
                  {founder.bio}
                </p>
                <div style={{ marginTop: 20 }}>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: '.12em',
                      textTransform: 'uppercase',
                      color: '#35314f',
                    }}>
                    Key Expertise
                  </span>
                  <div className="ix-expertise-list">
                    {founder.expertise.map((item) => (
                      <span key={item} className="ix-tag">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <blockquote className="ix-quote">
                  &ldquo;{founder.quote}&rdquo;
                </blockquote>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* (02) Story / Where It All Started & Journey */}
      <section className="ix-section" id="story">
        <div className="ix-container">
          <div className="ix-reveal" style={{ marginBottom: 64 }}>
            <span className="ix-secnum">Where It All Started</span>
            <h2 className="ix-h2">
              From College Roots to Building{' '}
              <span className="ix-outline">Industry Enterprise Software</span>
            </h2>
            <p className="ix-sub" style={{ maxWidth: 'none' }}>
              Orynez was founded during Karthik and Joe&apos;s college days.
              What started as late-night coding sessions, building custom web
              tools, and defining digital strategies in college dorms quickly
              evolved into an enterprise technology company serving global
              clients.
            </p>
          </div>

          <IxHead
            num="02"
            label="Our Journey"
            title={
              <>
                From College Dorm to{' '}
                <span className="ix-grad">Industry Powerhouse</span>
              </>
            }
          />
          <div className="ix-steps">
            {TIMELINE.map((step, i) => (
              <div
                key={step.year}
                className={`ix-step ix-reveal ix-d${Math.min(i + 1, 4)}`}
                style={accentVars(step.accent)}>
                <span
                  className="ix-step-ghost"
                  style={{ WebkitTextStrokeColor: `${step.accent}55` }}>
                  {step.year}
                </span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* (03) The Meaning Behind Orynez */}
      <section className="ix-section ix-white" id="meaning">
        <div className="ix-container">
          <IxHead
            num="03"
            label="The Meaning Behind Orynez"
            title={
              <>
                What does <span className="ix-grad">Orynez</span> stand for?
              </>
            }
            sub="Orynez represents a journey — from where an idea begins to how far it can reach, the people and connections around it, the power to grow, and the ambition to reach new heights."
          />
          <p
            className="ix-reveal"
            style={{
              fontWeight: 700,
              color: '#6d28d9',
              fontSize: 15,
              margin: '-26px 0 36px',
              letterSpacing: '.02em',
            }}>
            Origin &rarr; Reach &rarr; Your Network &rarr; Empower &rarr; Zenith
          </p>
          <div className="ix-steps ix-steps-5">
            {MEANING.map((stage, i) => (
              <div
                key={stage.letter}
                className={`ix-step ix-reveal ix-d${Math.min(i + 1, 4)}`}>
                <span
                  className="ix-tag"
                  style={{
                    marginBottom: 10,
                    display: 'inline-flex',
                    color: stage.accent,
                  }}>
                  {stage.num}
                </span>
                <span
                  className="ix-step-ghost"
                  style={{ WebkitTextStrokeColor: `${stage.accent}66` }}>
                  {stage.letter}
                </span>
                <h3>{stage.name}</h3>
                <p
                  style={{
                    fontWeight: 700,
                    color: '#2c2747',
                    marginBottom: 8,
                  }}>
                  {stage.tagline}
                </p>
                <p>{stage.desc}</p>
              </div>
            ))}
          </div>

          <div className="ix-pillar-callout ix-reveal">
            <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto' }}>
              <span className="ix-eyebrow">Peak Potential</span>
              <p
                style={{
                  fontWeight: 700,
                  fontSize: 13.5,
                  letterSpacing: '.1em',
                  textTransform: 'uppercase',
                  color: '#6d28d9',
                  margin: '18px 0 8px',
                }}>
                Origin &bull; Reach &bull; Your Network &bull; Empower &bull; Zenith
              </p>
              <h3 className="ix-h2" style={{ marginTop: 8 }}>
                &ldquo;From where you start to{' '}
                <span className="ix-grad">where you can go.</span>&rdquo;
              </h3>
              <p className="ix-sub" style={{ margin: '0 auto 14px' }}>
                That is the journey behind Orynez.
              </p>
              <p
                style={{
                  color: '#57536e',
                  lineHeight: 1.7,
                  margin: '0 auto 32px',
                }}>
                <strong>Built around the journey.</strong> At Orynez, we build
                digital solutions, help businesses grow their digital presence,
                and create practical opportunities to learn technology.
              </p>
            </div>
            <div className="ix-grid-3">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.label}
                  className="ix-card"
                  style={accentVars(pillar.accent)}>
                  <span
                    className="ix-tag"
                    style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
                    {pillar.label}
                  </span>
                  <h4 className="ix-h3" style={{ marginBottom: 6 }}>
                    {pillar.title}
                  </h4>
                  <p style={{ margin: 0 }}>{pillar.desc}</p>
                </div>
              ))}
            </div>
            <p
              style={{
                textAlign: 'center',
                fontStyle: 'italic',
                color: '#57536e',
                margin: '28px 0 0',
                fontWeight: 500,
              }}>
              &ldquo;That&apos;s the journey behind Orynez.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* (04) Values */}
      <section className="ix-section ix-tint" id="values">
        <div className="ix-container">
          <IxHead
            num="04"
            label="What Drives Us"
            title={
              <>
                Built on <span className="ix-outline">Unshakable Principles</span>
              </>
            }
            sub="The core engineering and strategic values that govern every project we deliver."
          />
          <div className="ix-grid-4">
            {VALUES.map((value, i) => (
              <article
                key={value.title}
                className={`ix-card ix-reveal ix-d${Math.min(i + 1, 4)}`}
                data-tilt
                style={accentVars(value.accent)}>
                <div className="ix-icon">
                  <value.icon size={24} strokeWidth={2.2} />
                </div>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
                  {value.num}
                </span>
                <h3 className="ix-h3">{value.title}</h3>
                <p style={{ margin: 0 }}>{value.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* (05) Leadership Team */}
      <section className="ix-section ix-white" id="leadership">
        <div className="ix-container">
          <IxHead
            num="05"
            label="The Leadership Team"
            title={
              <>
                Meet Our <span className="ix-grad">Leadership</span>
              </>
            }
            sub="Orynez began with founders Karthik Raja and Joe Lawrance, two college friends who combined engineering and business thinking. Today the leadership team also includes operational leadership, so products, clients and learning programmes are planned and delivered as one team."
          />
          <div className="ix-grid-3">
            {LEADERS.map((leader, i) => (
              <article
                key={leader.name}
                className={`ix-card ix-person ix-reveal ix-d${(i % 3) + 1}`}
                data-tilt
                style={accentVars(leader.accent)}>
                <div className="ix-leader-head">
                  <div className="ix-leader-photo">
                    <img src={leader.image} alt={leader.name} />
                  </div>
                  <span className="ix-tag">{leader.badge}</span>
                </div>
                <h3 className="ix-h3" style={{ fontSize: 24, marginBottom: 4 }}>
                  {leader.name}
                </h3>
                <p
                  style={{
                    fontWeight: 700,
                    color: leader.accent,
                    margin: '0 0 6px',
                    fontSize: 14.5,
                  }}>
                  {leader.role}
                </p>
                <p
                  style={{
                    fontWeight: 600,
                    color: '#57536e',
                    margin: '0 0 12px',
                    fontSize: 14.5,
                  }}>
                  {leader.focus}
                </p>
                <p style={{ margin: 0 }}>{leader.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <IxCTA
        title={
          <>
            Want to build with{' '}
            <span style={{ color: '#fdba74' }}>this team?</span>
          </>
        }
        sub="Tell us about your product, your business, or what you want to learn — we read every message and reply ourselves."
        primaryLabel="Start a Conversation"
        primaryHref="/contact"
        secondaryLabel="Explore Products"
        secondaryHref="/products"
      />
    </div>
  );
}
