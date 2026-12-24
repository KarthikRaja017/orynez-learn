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
    'Orynez is a Chennai-based tech products, services and education company. Meet our leadership: Karthik Raja (Founder), Joe Lawrance (Co-Founder) and Varshan K (COO and Director).',
};

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const TIMELINE = [
  {
    year: '2022',
    title: 'The College Spark',
    desc: 'Karthik and Joe, two college friends, saw the same gap from opposite sides: software that was technically strong but missed the business, or commercially polished but weakly engineered. They decided to join forces.',
    accent: '#7c3aed',
  },
  {
    year: '2023',
    title: 'Early Client Work',
    desc: 'Orynez began delivering custom web applications and digital growth work for local businesses, learning what small teams actually need from software.',
    accent: '#f97316',
  },
  {
    year: '2024',
    title: 'SaaS Tools & Orynez Learn',
    desc: 'Expanded into building our own SaaS products and Orynez Learn - practical tech education for students and developers.',
    accent: '#0d9488',
  },
  {
    year: 'Present',
    title: 'Products & Services Today',
    desc: 'Today Orynez builds web applications, custom software and SaaS products (NahiQ, Trivon, Rivaa and more), digital marketing, and tech education through Orynez Learn - based in Chennai, India.',
    accent: '#db2777',
  },
];

const LEADERS = [
  {
    name: 'Karthik Raja',
    role: 'Founder',
    focus: 'Engineering and technology',
    bio: 'Leads product architecture, full-stack engineering and technical delivery.',
    accent: '#7c3aed',
  },
  {
    name: 'Joe Lawrance',
    role: 'Co-Founder',
    focus: 'Business strategy and growth',
    bio: 'Leads business strategy, brand development and client relationships.',
    accent: '#f97316',
  },
  {
    name: 'Varshan K',
    role: 'COO and Director',
    focus: 'Operations and strategic execution',
    bio: 'Coordinates operational planning, product execution, team alignment and business initiatives.',
    accent: '#0d9488',
  },
];

/* The meaning behind the name - content carried over from the
   OrynezMeaning component, restyled in the industrial language. */
const MEANING = [
  {
    letter: 'O',
    name: 'Origin',
    tagline: 'Every journey starts with an idea.',
    accent: '#7c3aed',
  },
  {
    letter: 'R',
    name: 'Reach',
    tagline: 'Take ideas beyond where they started.',
    accent: '#f97316',
  },
  {
    letter: 'Y',
    name: 'Your Network',
    tagline: 'Technology becomes stronger when people connect.',
    accent: '#0d9488',
  },
  {
    letter: 'E',
    name: 'Empower',
    tagline: 'Turn possibilities into action.',
    accent: '#2563eb',
  },
  {
    letter: 'Z',
    name: 'Zenith',
    tagline: 'Keep moving toward what is possible.',
    accent: '#db2777',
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
    desc: 'Clear communication, honest timelines, and no hidden complexity - we treat clients as true partners.',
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

export default function AboutPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="05"
        ghost="Orynez"
        eyebrow="About Orynez · Chennai, India"
        title={
          <>
            Three Leaders.
            <br />
            One <span className="ix-grad">Shared</span>{' '}
            <span className="ix-outline">Vision.</span>
          </>
        }
        sub="Orynez brings engineering, business strategy and operational leadership together to build software, grow businesses and enable practical technology learning."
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

      {/* (01) Story / timeline */}
      <section className="ix-section" id="story">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Our Story"
            title={
              <>
                From college roots to{' '}
                <span className="ix-outline">building products.</span>
              </>
            }
            sub="What started as late-night coding sessions and digital strategy discussions in college grew, step by step, into the products, services and education company Orynez is today."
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

          {/* The meaning behind the name */}
          <div className="ix-reveal" style={{ marginTop: 88 }}>
            <span className="ix-secnum">The Name</span>
            <h3 className="ix-h2" style={{ marginTop: 16 }}>
              What does <span className="ix-grad">Orynez</span> stand for?
            </h3>
            <p className="ix-sub" style={{ marginBottom: 40 }}>
              A journey - from where an idea begins, to how far it can reach,
              the people around it, the power to grow, and the ambition to reach
              new heights.
            </p>
          </div>
          <div className="ix-steps ix-steps-5">
            {MEANING.map((stage, i) => (
              <div
                key={stage.letter}
                className={`ix-step ix-reveal ix-d${Math.min(i + 1, 4)}`}>
                <span
                  className="ix-step-ghost"
                  style={{ WebkitTextStrokeColor: `${stage.accent}66` }}>
                  {stage.letter}
                </span>
                <h3>{stage.name}</h3>
                <p>{stage.tagline}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* (02) Leadership */}
      <section className="ix-section ix-white" id="leadership">
        <div className="ix-container">
          <IxHead
            num="02"
            label="Meet Our Leadership"
            title={
              <>
                Engineering, business strategy and{' '}
                <span className="ix-grad">operations.</span>
              </>
            }
            sub="Orynez began with founders Karthik Raja and Joe Lawrance, two college friends who combined engineering and business thinking. Today the leadership team also includes operational leadership, so products, clients and learning programmes are planned and delivered as one team."
          />
          <div className="ix-grid-3">
            {LEADERS.map((leader, i) => (
              <article
                key={leader.name}
                className={`ix-card ix-person ix-reveal ix-d${i + 1}`}
                data-tilt
                style={accentVars(leader.accent)}>
                <h3
                  className="ix-h3"
                  style={{ fontSize: 28, margin: '14px 0 4px' }}>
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
                    margin: '0 0 14px',
                    fontSize: 14.5,
                  }}>
                  {leader.focus}
                </p>
                <p style={{ margin: 0 }}>{leader.bio}</p>
              </article>
            ))}
          </div>
          <p
            className="ix-sub ix-reveal"
            style={{ margin: '44px auto 0', textAlign: 'center' }}>
            Our mission is to build software, grow businesses and enable
            practical technology learning. Our vision is technology that stays
            useful, maintainable and within reach as the people using it grow.
          </p>
        </div>
      </section>

      {/* (03) Values */}
      <section className="ix-section ix-tint" id="values">
        <div className="ix-container">
          <IxHead
            num="03"
            label="What Drives Us"
            title={
              <>
                Built on <span className="ix-outline">clear principles.</span>
              </>
            }
            sub="The engineering and strategic values that govern every product we ship and every project we deliver."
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

      <IxCTA
        title={
          <>
            Want to build with{' '}
            <span style={{ color: '#fdba74' }}>this team?</span>
          </>
        }
        sub="Tell us about your product, your business, or what you want to learn - we read every message and reply ourselves."
        primaryLabel="Start a Conversation"
        primaryHref="/contact"
        secondaryLabel="Explore Products"
        secondaryHref="/products"
      />
    </div>
  );
}
