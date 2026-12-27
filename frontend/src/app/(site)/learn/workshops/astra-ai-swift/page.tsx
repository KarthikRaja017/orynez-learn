import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  Clock,
  MessageCircle,
  Monitor,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import {
  IxCTA,
  IxFaq,
  IxFrame,
  IxHead,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';

export const metadata: Metadata = {
  title: 'Astra: The AI Swift - Past Workshop',
  description:
    'Astra: The AI Swift was a hands-on AI workshop by Orynez Learn held on 11 October 2026. Registration is closed - explore Orynez Learn or enquire about upcoming workshops.',
};

/* Past workshop (held 11 October 2026) - registration is closed. */
const LEARN_URL = '/learn';
const ENQUIRE_URL =
  '/contact?type=Learning%20%2F%20Course%20access&subject=Upcoming+Workshop+Interest';

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const INFO = [
  {
    icon: CalendarDays,
    label: 'Date',
    value: '11 October 2026',
    sub: 'Sunday · Past workshop',
  },
  {
    icon: Clock,
    label: 'Time',
    value: '11:00 AM – 2:00 PM',
    sub: 'IST · 3 hours',
  },
  {
    icon: Monitor,
    label: 'Mode',
    value: 'Live Online',
    sub: 'Hands-on session',
  },
  {
    icon: Users,
    label: 'Who It Was For',
    value: 'Students & Professionals',
    sub: 'Beginner friendly',
  },
];

const WHY = [
  {
    title: 'AI Is Moving From Tools To Real Work',
    accent: '#7c3aed',
    desc: 'Understand how AI is changing real-world roles, workflows and industries.',
  },
  {
    title: 'Work With AI - Not Just Chat With AI',
    accent: '#ea580c',
    desc: 'Learn how to use prompting, modern AI tools and practical AI workflows.',
  },
  {
    title: 'From Prompts To AI Builder',
    accent: '#0f766e',
    desc: 'Turn AI instructions into practical projects and useful AI-powered solutions.',
  },
  {
    title: 'The Hiring Reality',
    accent: '#db2777',
    desc: 'Understand how AI-related skills are changing what companies look for in candidates and professionals.',
  },
];

const AGENDA = [
  { time: '11:00 AM', topic: 'Understanding the AI Shift' },
  { time: '11:30 AM', topic: 'Working With Modern AI Tools' },
  { time: '12:15 PM', topic: 'Prompts & Practical Workflows' },
  { time: '1:00 PM', topic: 'Build an AI Project' },
  { time: '1:45 PM', topic: 'Career + Workplace AI' },
  { time: '2:00 PM', topic: 'Q&A + Wrap Up' },
];

const HIGHLIGHTS = [
  {
    title: '3-Hour Live Workshop',
    accent: '#7c3aed',
    icon: Clock,
    desc: 'Interactive live session with real-time demonstrations and exercises.',
  },
  {
    title: 'Hands-on AI Activities',
    accent: '#ea580c',
    icon: Wrench,
    desc: 'Prompting and workflow techniques practised step by step during the session.',
  },
  {
    title: 'Build a Real AI Project',
    accent: '#0f766e',
    icon: Sparkles,
    desc: 'A practical AI-driven solution participants could put to use right away.',
  },
  {
    title: 'Ready-to-Use Prompts & Resources',
    accent: '#2563eb',
    icon: Check,
    desc: 'Curated templates, prompt framework cheatsheets and tool references.',
  },
  {
    title: 'Study + Career + Workplace Workflows',
    accent: '#db2777',
    icon: Users,
    desc: 'Practical AI applications for academic and professional growth.',
  },
  {
    title: 'Live Q&A',
    accent: '#ca8a04',
    icon: MessageCircle,
    desc: 'Questions and doubts answered directly during dedicated Q&A blocks.',
  },
];

const OUTCOMES = [
  'Understand how AI is changing real work',
  'Learn practical prompting techniques',
  'Work with modern AI tools',
  'Build practical AI workflows',
  'Turn prompts into useful outputs',
  'Explore AI-powered project ideas',
  'Understand AI skills in today’s workplace',
  'Apply AI to study and career workflows',
];

const AUDIENCES = [
  {
    title: 'Students',
    badge: 'Academic & Productivity',
    accent: '#7c3aed',
    desc: 'For students who want to understand AI, improve their productivity, build practical skills and prepare for a changing workplace.',
  },
  {
    title: 'Working Professionals',
    badge: 'Career & Industry Shift',
    accent: '#ea580c',
    desc: 'For professionals who want to apply AI to everyday work, productivity, communication, research and workflows.',
  },
];

const FAQS = [
  {
    q: 'Can I still join this workshop?',
    a: 'No - Astra: The AI Swift was held on 11 October 2026 and registration is closed. This page is kept as a past workshop archive. Register your interest through the contact page and we will let you know about upcoming sessions.',
  },
  {
    q: 'Who was the workshop for?',
    a: 'Students, job seekers and working professionals from any educational background or department.',
  },
  {
    q: 'Was it suitable for beginners?',
    a: 'Yes. The session was structured to be beginner-friendly, with no prior knowledge of artificial intelligence required.',
  },
  {
    q: 'Was coding experience needed?',
    a: 'No coding experience was required. The focus was modern AI tools, practical prompting strategies and workflow automation.',
  },
  {
    q: 'How long did the workshop run?',
    a: 'Three hours - 11:00 AM to 2:00 PM IST on Sunday, 11 October 2026 - including practical exercises and live Q&A, held live online.',
  },
  {
    q: 'Did participants receive a certificate?',
    a: 'Participants who attended received a Certificate of Participation from Orynez Learn.',
  },
];

export default function AstraWorkshopPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="04"
        ghost="Astra"
        eyebrow="Orynez Learn · Past Workshop - 11 October 2026"
        title={
          <>
            Astra: <span className="ix-outline">The AI</span>{' '}
            <span className="ix-grad">Swift.</span>
          </>
        }
        sub="“AI won’t replace you. Someone using AI might.” A practical, hands-on AI workshop for students and working professionals - held live online on 11 October 2026. Registration is closed."
        visual={
          <IxFrame
            src="/site/workshop.webp"
            alt="Astra: The AI Swift workshop artwork - AI tools, prompting and practical skills"
            label="Orynez Learn · Astra Workshop"
            chips={[
              {
                title: 'Past Workshop',
                sub: 'Held 11 October 2026',
                style: { left: -18, top: 44 },
              },
              {
                title: 'Registration Closed',
                sub: 'Explore Orynez Learn',
                style: { right: -14, bottom: 40, animationDelay: '1.4s' },
              },
            ]}
          />
        }>
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <Link href={ENQUIRE_URL} className="ix-btn ix-btn-primary">
            Register Interest for Upcoming Sessions{' '}
            <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <Link href={LEARN_URL} className="ix-btn ix-btn-ghost">
            Explore Orynez Learn
          </Link>
          <a href="#agenda" className="ix-btn ix-btn-ghost">
            View Past Agenda
          </a>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {[
            ['Students & Working Professionals', '#7c3aed'],
            ['Live Online', '#ea580c'],
            ['Hands-On', '#0f766e'],
            ['Beginner Friendly', '#2563eb'],
            ['Certificate of Participation', '#db2777'],
          ].map(([label, accent]) => (
            <span key={label} className="ix-chip" style={accentVars(accent)}>
              <span className="ix-dot" />
              {label}
            </span>
          ))}
        </div>
      </IxHero>

      <IxMarquee
        items={[
          { label: 'Understanding the AI Shift', accent: '#7c3aed' },
          { label: 'Modern AI Tools', accent: '#ea580c' },
          { label: 'Prompts & Workflows', accent: '#0f766e' },
          { label: 'Build an AI Project', accent: '#2563eb' },
          { label: 'Career + Workplace AI', accent: '#db2777' },
          { label: 'Past Workshop · 11 Oct 2026', accent: '#ca8a04' },
        ]}
      />

      {/* ---------- Session facts ---------- */}
      <section className="ix-section-sm">
        <div className="ix-container">
          <div className="ix-grid-4">
            {INFO.map((item, i) => (
              <article
                key={item.label}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={{
                  ...accentVars(
                    ['#7c3aed', '#ea580c', '#0f766e', '#db2777'][i],
                  ),
                  padding: 24,
                }}
                data-tilt>
                <div
                  className="ix-icon"
                  style={{ width: 46, height: 46, marginBottom: 14 }}>
                  <item.icon size={22} strokeWidth={2} />
                </div>
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 800,
                    letterSpacing: '.12em',
                    textTransform: 'uppercase',
                    color: '#8a86a3',
                  }}>
                  {item.label}
                </span>
                <div
                  style={{
                    fontFamily: 'var(--font-space-grotesk), sans-serif',
                    fontSize: 19,
                    fontWeight: 700,
                    color: '#17132b',
                    margin: '6px 0 4px',
                  }}>
                  {item.value}
                </div>
                <p style={{ margin: 0, fontSize: 13.5 }}>{item.sub}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (01) Why Astra ---------- */}
      <section className="ix-section ix-white" id="details">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Why Astra?"
            title={
              <>
                The way you work is <span className="ix-grad">changing.</span>
              </>
            }
            sub="AI is moving from simple tools and chat interfaces into real work. This workshop helped participants understand that shift and learn to work with AI in a practical way."
          />
          <div className="ix-grid-4">
            {WHY.map((card, i) => (
              <article
                key={card.title}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(card.accent)}
                data-tilt>
                <span
                  aria-hidden="true"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), sans-serif',
                    fontSize: 44,
                    fontWeight: 700,
                    lineHeight: 1,
                    color: 'transparent',
                    WebkitTextStroke: `1.5px ${card.accent}66`,
                    marginBottom: 16,
                    display: 'block',
                  }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="ix-h3" style={{ fontSize: 19 }}>
                  {card.title}
                </h3>
                <p style={{ margin: 0 }}>{card.desc}</p>
              </article>
            ))}
          </div>

          <div className="ix-grid-2" style={{ marginTop: 24 }}>
            {AUDIENCES.map((aud, i) => (
              <article
                key={aud.title}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(aud.accent)}
                data-tilt>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
                  {aud.badge}
                </span>
                <h3 className="ix-h3" style={{ fontSize: 26 }}>
                  {aud.title}
                </h3>
                <p style={{ margin: 0, fontSize: 15.5 }}>{aud.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (02) Agenda ---------- */}
      <section className="ix-section" id="agenda">
        <div className="ix-container">
          <IxHead
            num="02"
            label="3-Hour Session Agenda"
            title={
              <>
                How the session <span className="ix-outline">ran.</span>
              </>
            }
            sub="A structured, step-by-step agenda designed for maximum hands-on engagement - all times IST."
          />
          <div className="ix-rows ix-reveal">
            {AGENDA.map((item, i) => (
              <div
                key={item.topic}
                className="ix-row"
                style={accentVars(
                  [
                    '#7c3aed',
                    '#ea580c',
                    '#0f766e',
                    '#2563eb',
                    '#db2777',
                    '#ca8a04',
                  ][i],
                )}>
                <span className="ix-row-num">
                  ({String(i + 1).padStart(2, '0')})
                </span>
                <div>
                  <h3>{item.topic}</h3>
                </div>
                <span className="ix-row-price">
                  <strong>{item.time}</strong>
                  <span>IST</span>
                </span>
                <span className="ix-row-arrow" aria-hidden="true">
                  <Clock size={20} strokeWidth={2.2} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (03) Highlights & outcomes ---------- */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Workshop Highlights"
            title={
              <>
                One workshop.{' '}
                <span className="ix-grad">Practical AI skills.</span>
              </>
            }
            sub="What participants experienced - and the outcomes the session was designed to deliver."
          />
          <div className="ix-grid-3">
            {HIGHLIGHTS.map((item, i) => (
              <article
                key={item.title}
                className={`ix-card ix-reveal ix-d${(i % 3) + 1}`}
                style={accentVars(item.accent)}
                data-tilt>
                <div className="ix-icon">
                  <item.icon size={24} strokeWidth={2} />
                </div>
                <h3 className="ix-h3" style={{ fontSize: 19 }}>
                  {item.title}
                </h3>
                <p style={{ margin: 0 }}>{item.desc}</p>
              </article>
            ))}
          </div>

          <article
            className="ix-card ix-reveal"
            style={{ ...accentVars('#7c3aed'), marginTop: 24 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
                marginBottom: 20,
              }}>
              <span className="ix-tag">Learning Outcomes</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: '#57536e',
                }}>
                <Award size={16} color="#db2777" /> Certificate of Participation
                for attendees
              </span>
            </div>
            <ul
              className="ix-checks"
              style={{
                margin: 0,
                gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))',
                gap: '14px 28px',
              }}>
              {OUTCOMES.map((outcome) => (
                <li key={outcome}>
                  <Check size={16} strokeWidth={3} color="#7c3aed" />
                  {outcome}
                </li>
              ))}
            </ul>
          </article>

          <article
            className="ix-card ix-reveal"
            style={{ ...accentVars('#ca8a04'), marginTop: 24 }}
            data-tilt>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 20,
              }}>
              <div style={{ maxWidth: 720 }}>
                <span className="ix-tag" style={{ marginBottom: 12 }}>
                  Past Workshop Archive
                </span>
                <h3 className="ix-h3">
                  Interested in an upcoming session?
                </h3>
                <p style={{ margin: 0 }}>
                  Astra: The AI Swift has ended and registration is closed.
                  This page remains as an archive of what the session covered.
                  Tell us you are interested and we will contact you when an
                  upcoming workshop is scheduled.
                </p>
              </div>
              <div className="ix-cta-row">
                <Link href={ENQUIRE_URL} className="ix-btn ix-btn-primary">
                  Register Interest{' '}
                  <ArrowRight size={16} strokeWidth={2.6} />
                </Link>
                <Link href={LEARN_URL} className="ix-btn ix-btn-ghost">
                  Explore Orynez Learn
                </Link>
              </div>
            </div>
          </article>

          <div style={{ marginTop: 72 }}>
            <IxHead
              num="04"
              label="FAQs"
              center
              title={
                <>
                  Workshop <span className="ix-grad">FAQs.</span>
                </>
              }
            />
            <IxFaq items={FAQS} />
          </div>
        </div>
      </section>

      <IxCTA
        title={
          <>
            This workshop has ended.{' '}
            <span style={{ color: '#fde68a' }}>Keep learning.</span>
          </>
        }
        sub="Register your interest to hear about upcoming workshop sessions, or explore guided courses on Orynez Learn."
        primaryLabel="Register Interest for Upcoming Sessions"
        primaryHref={ENQUIRE_URL}
        secondaryLabel="Explore Orynez Learn"
        secondaryHref={LEARN_URL}
      />
    </div>
  );
}
