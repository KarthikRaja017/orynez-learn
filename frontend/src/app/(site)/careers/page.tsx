import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  KeyRound,
  MapPin,
  Target,
} from 'lucide-react';
import {
  IxCTA,
  IxFrame,
  IxHead,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';

export const metadata: Metadata = {
  title: 'Careers',
  description:
    'Join Orynez in Chennai - work on real products across engineering, design and operations. See current openings and how to apply.',
};

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

/* Openings - carried over exactly from the previous careers page. */
const POSITIONS = [
  {
    title: 'Senior Full Stack Engineer',
    type: 'Full-time',
    location: 'Remote / Chennai',
    team: 'Product Engineering',
    link: '/contact?job=Senior Full Stack Engineer',
    accent: '#7c3aed',
  },
  {
    title: 'UI/UX Product Designer',
    type: 'Full-time',
    location: 'Remote',
    team: 'Design',
    link: '/contact?job=UI/UX Product Designer',
    accent: '#db2777',
  },
  {
    title: 'Backend Specialist (Node/Go)',
    type: 'Full-time',
    location: 'Chennai',
    team: 'Platform',
    link: '/contact?job=Backend Specialist (Node/Go)',
    accent: '#0d9488',
  },
  {
    title: 'Full Stack Developer Intern',
    type: 'Internship',
    location: 'Chennai',
    team: 'Product Engineering',
    link: '/contact?job=Full Stack Developer Intern',
    accent: '#f97316',
  },
  {
    title: 'Project Manager',
    type: 'Full-time',
    location: 'Remote',
    team: 'Operations',
    link: '/contact?job=Project Manager',
    accent: '#2563eb',
  },
];

const VALUES = [
  {
    title: 'Absolute Precision',
    desc: "We don't just ship code; we engineer solutions that stand the test of time and scale.",
    icon: Target,
    accent: '#7c3aed',
  },
  {
    title: 'Radical Transparency',
    desc: 'Open communication and honesty are the foundations of our high-performing teams.',
    icon: Eye,
    accent: '#f97316',
  },
  {
    title: 'Deep Ownership',
    desc: 'Every team member has the autonomy to make decisions and own their impact.',
    icon: KeyRound,
    accent: '#0d9488',
  },
];

const BENEFITS = [
  'Remote-Friendly, Chennai-Based',
  'Work on Real Products',
  'Learning & Growth Budget',
  'Modern Tech Stack & Tools',
];

export default function CareersPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="06"
        ghost="Careers"
        eyebrow="Careers at Orynez"
        title={
          <>
            Help us build the <span className="ix-grad">next generation</span>{' '}
            of <span className="ix-outline">software.</span>
          </>
        }
        sub="Join the team building Orynez products and client software from Chennai - engineering, design and operations roles, working on real products used by real businesses."
        visual={
          <IxFrame
            src="/site/we.webp"
            alt="The Orynez team at work"
            label="orynez.com/careers"
            chips={[
              {
                title: 'Chennai-based',
                sub: 'Remote-friendly roles',
                style: { left: -18, top: 64 },
              },
              {
                title: 'Real products',
                sub: 'Not throwaway projects',
                style: { right: -14, bottom: 56 },
              },
            ]}
          />
        }>
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <a href="#open-positions" className="ix-btn ix-btn-primary">
            See Open Positions <ArrowRight size={16} strokeWidth={2.6} />
          </a>
          <Link href="/about" className="ix-btn ix-btn-ghost">
            About Orynez
          </Link>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {BENEFITS.map((benefit, i) => (
            <span
              key={benefit}
              className="ix-chip"
              style={accentVars(
                ['#7c3aed', '#f97316', '#0d9488', '#db2777'][i],
              )}>
              <span className="ix-dot" />
              {benefit}
            </span>
          ))}
        </div>
      </IxHero>

      <IxMarquee
        items={POSITIONS.map((job) => ({
          label: job.title,
          href: job.link,
          accent: job.accent,
        }))}
      />

      {/* (01) Why join */}
      <section className="ix-section" id="why-join">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Culture"
            title={
              <>
                Driven by principles,{' '}
                <span className="ix-outline">not just deadlines.</span>
              </>
            }
            sub="A small team, direct access to the founders, and work that ships - here is how we work, and what working here looks like."
          />
          <div className="ix-grid-3">
            {VALUES.map((value, i) => (
              <article
                key={value.title}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                data-tilt
                style={accentVars(value.accent)}>
                <div className="ix-icon">
                  <value.icon size={24} strokeWidth={2.2} />
                </div>
                <h3 className="ix-h3">{value.title}</h3>
                <p style={{ margin: 0 }}>{value.desc}</p>
              </article>
            ))}
          </div>

          <div className="ix-grid-2" style={{ marginTop: 24 }}>
            <article
              className="ix-card ix-reveal ix-d1"
              style={accentVars('#7c3aed')}>
              <span
                className="ix-tag"
                style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                Benefits
              </span>
              <h3 className="ix-h3" style={{ fontSize: 26 }}>
                A workspace that works for you.
              </h3>
              <ul className="ix-checks" style={{ margin: '8px 0 0' }}>
                {BENEFITS.map((benefit) => (
                  <li key={benefit}>
                    <Check size={17} strokeWidth={3} color="#7c3aed" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </article>
            <article
              className="ix-card ix-reveal ix-d2"
              style={accentVars('#f97316')}>
              <span
                className="ix-tag"
                style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                How Applying Works
              </span>
              <h3 className="ix-h3" style={{ fontSize: 26 }}>
                Straightforward, no portals.
              </h3>
              <p>
                Pick a role below and the contact form opens with that position
                pre-selected. Tell us who you are, what you have built, and link
                your work - we read every application ourselves and reply by
                email.
              </p>
              <p style={{ margin: 0 }}>
                Prefer email? Write to{' '}
                <a className="ix-link" href="mailto:orynez.team@gmail.com">
                  orynez.team@gmail.com
                </a>{' '}
                with the role in the subject line.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* (02) Openings */}
      <section className="ix-section ix-white" id="open-positions">
        <div className="ix-container">
          <IxHead
            num="02"
            label="Opportunities"
            title={
              <>
                Open <span className="ix-grad">positions.</span>
              </>
            }
            sub="The roles we are currently hiring for. Select one to apply through the contact form - the position is pre-filled for you."
          />
          <div className="ix-rows ix-reveal">
            {POSITIONS.map((job, i) => (
              <Link
                key={job.title}
                href={job.link}
                className="ix-row"
                style={accentVars(job.accent)}>
                <span className="ix-row-num">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <h3>{job.title}</h3>
                  <p>
                    {job.team} · {job.type} ·{' '}
                    <MapPin
                      size={13}
                      strokeWidth={2.6}
                      style={{ verticalAlign: '-2px' }}
                    />{' '}
                    {job.location}
                  </p>
                </span>
                <span className="ix-tag" style={accentVars(job.accent)}>
                  Apply
                </span>
                <span className="ix-row-arrow" aria-hidden="true">
                  <ArrowUpRight size={20} strokeWidth={2.4} />
                </span>
              </Link>
            ))}
          </div>

          <article
            className="ix-card ix-reveal"
            style={{ ...accentVars('#db2777'), marginTop: 36 }}>
            <span
              className="ix-tag"
              style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
              Open Enquiry
            </span>
            <h3 className="ix-h3" style={{ fontSize: 26 }}>
              Don&rsquo;t see a perfect fit?
            </h3>
            <p style={{ maxWidth: 640 }}>
              If you believe you can bring value to Orynez in a role that
              isn&rsquo;t listed, tell us why - send an open application and we
              will keep it on file for the next opening.
            </p>
            <div>
              <Link
                href="/contact?type=Job Application"
                className="ix-btn ix-btn-primary">
                Send an Open Application{' '}
                <ArrowRight size={16} strokeWidth={2.6} />
              </Link>
            </div>
          </article>
        </div>
      </section>

      <IxCTA
        title={
          <>
            Build your career{' '}
            <span style={{ color: '#fdba74' }}>with Orynez.</span>
          </>
        }
        sub="Questions about a role, an internship, or working with us? Send us a message and we will get back to you by email."
        primaryLabel="Apply / Ask a Question"
        primaryHref="/contact?type=Job Application"
        secondaryLabel="About Orynez"
        secondaryHref="/about"
      />
    </div>
  );
}
