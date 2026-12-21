import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Bookmark,
  Check,
  ListVideo,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  IxCTA,
  IxFaq,
  IxHead,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';
import { LEARN_LOGIN_URL } from '@/site/config';

export const metadata: Metadata = {
  title: 'Orynez Learn',
  description:
    'Practical tech education by Orynez - guided video courses with chapters, quizzes, exercises and certificates, starting with Python Programming for complete beginners.',
};

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const CHAPTERS = [
  'Course Introduction',
  'Installing Python & Getting Started',
  'Variables',
  'Numbers in Python',
  'Strings - Handling Text',
  'Logic & Conditional Flow',
  'Data Structures',
  'Loops',
  'Functions',
  'Object-Oriented Programming',
];

const STEPS = [
  {
    title: 'Login to Learn',
    desc: 'Sign in with the account provided to you and open your course dashboard.',
  },
  {
    title: 'Watch Chapter Lessons',
    desc: 'Work through guided video chapters in order, from the basics to object-oriented programming.',
  },
  {
    title: 'Practise & Check',
    desc: 'Use the exercise and quiz resources along the way to test what you have understood.',
  },
  {
    title: 'Earn Your Certificate',
    desc: 'Complete the course and receive your verified certificate of completion.',
  },
];

const FEATURES = [
  {
    title: 'Resume & Continue Watching',
    accent: '#7c3aed',
    icon: RotateCcw,
    text: 'Pick up exactly where you left off - your progress in every lesson is remembered.',
  },
  {
    title: 'Bookmarks',
    accent: '#ea580c',
    icon: Bookmark,
    text: 'Mark the moments that matter inside a video and jump straight back to them.',
  },
  {
    title: 'Up Next',
    accent: '#0f766e',
    icon: ListVideo,
    text: 'See what lesson comes next and keep your learning flow moving chapter by chapter.',
  },
  {
    title: 'Certificates',
    accent: '#db2777',
    icon: Award,
    text: 'Finish a course and earn a verified certificate that proves your new skills.',
  },
];

const FAQS = [
  {
    q: 'Who is Orynez Learn designed for?',
    a: 'Orynez Learn is built for students, aspiring software engineers and professionals who want practical, structured technology skills.',
  },
  {
    q: 'Do I need prior coding experience to join?',
    a: 'No. The Python Programming course is made for complete beginners, starting from installing Python.',
  },
  {
    q: 'What makes Orynez Learn different from video tutorials?',
    a: 'Courses are structured into guided chapters with quizzes, exercise resources, progress tracking and verified certificates - so learning is measured, not just watched.',
  },
  {
    q: 'How do I access a course?',
    a: 'Login to Orynez Learn with the account provided to you. If you do not have an account yet, contact us at contact@orynez.com and we will help you get enrolled.',
  },
];

/* Course visual - video-player style card (no stock imagery, no invented stats) */
function CourseVisual() {
  return (
    <div style={{ position: 'relative' }} data-plx="0.02">
      <div className="ix-frame" data-tilt>
        <div className="ix-frame-bar" aria-hidden="true">
          <i style={{ background: '#f87171' }} />
          <i style={{ background: '#fbbf24' }} />
          <i style={{ background: '#34d399' }} />
          <span>Orynez Learn · Python Programming</span>
        </div>
        <div
          style={{
            position: 'relative',
            padding: '34px 30px 30px',
            background:
              'radial-gradient(420px 220px at 90% -10%,rgba(249,115,22,.16),transparent 60%),radial-gradient(420px 240px at -10% 110%,rgba(20,184,166,.14),transparent 60%),linear-gradient(160deg,#f7f3ff,#ffffff)',
          }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 22,
            }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/site/python.webp"
              alt="Python logo"
              style={{ width: 52, height: 52, objectFit: 'contain' }}
            />
            <div>
              <span className="ix-tag" style={accentVars('#7c3aed')}>
                Featured Course
              </span>
              <div
                style={{
                  fontFamily: 'var(--font-space-grotesk), sans-serif',
                  fontSize: 21,
                  fontWeight: 700,
                  color: '#17132b',
                  marginTop: 6,
                  lineHeight: 1.25,
                }}>
                Python Programming
                <span
                  style={{
                    display: 'block',
                    fontSize: 14,
                    color: '#7a7694',
                    fontWeight: 600,
                  }}>
                  Complete Beginner Course
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              background: '#fff',
              border: '1px solid #ece7fa',
              borderRadius: 16,
              padding: '14px 16px',
              boxShadow: '0 16px 32px -22px rgba(76,29,149,.45)',
              marginBottom: 14,
            }}>
            <span
              aria-hidden="true"
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                flex: 'none',
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(120deg,#6d28d9,#9333ea)',
                color: '#fff',
              }}>
              <Play size={18} fill="currentColor" />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{ fontWeight: 800, fontSize: 14.5, color: '#2c2747' }}>
                Chapter 01 · Course Introduction
              </div>
              <div
                aria-hidden="true"
                style={{
                  height: 6,
                  borderRadius: 999,
                  background: '#f1eaff',
                  marginTop: 9,
                  overflow: 'hidden',
                }}>
                <div
                  style={{
                    width: '38%',
                    height: '100%',
                    borderRadius: 999,
                    background: 'linear-gradient(90deg,#7c3aed,#f97316)',
                  }}
                />
              </div>
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: '#7c3aed',
                whiteSpace: 'nowrap',
              }}>
              Resume
            </span>
          </div>

          <ul className="ix-checks" style={{ margin: 0 }}>
            {[
              '10 chapters · 69 video lessons',
              'Exercise & quiz resources',
              'Bookmarks & Up Next in the player',
              'Verified certificate on completion',
            ].map((item) => (
              <li key={item}>
                <Check size={16} strokeWidth={3} color="#7c3aed" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="ix-float-chip" style={{ right: -14, top: 38 }}>
        <span>
          Beginner friendly<small>Start from zero</small>
        </span>
      </div>
      <div
        className="ix-float-chip"
        style={{ left: -18, bottom: 34, animationDelay: '1.4s' }}>
        <span>
          Continue Watching<small>Resume anytime</small>
        </span>
      </div>
    </div>
  );
}

export default function OrynezLearnPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="04"
        ghost="Learn"
        eyebrow="Practical Tech Education · Orynez Learn"
        title={
          <>
            Learn technology by{' '}
            <span className="ix-grad">building real things.</span>
          </>
        }
        sub="Guided video courses organised into chapters, with exercises, quizzes and certificates - so your learning is measured, not just watched."
        visual={<CourseVisual />}>
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <Link href={LEARN_LOGIN_URL} className="ix-btn ix-btn-primary">
            Start Learning <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <Link
            href="/contact?type=Consulting&subject=Orynez+Learn+Enquiry"
            className="ix-btn ix-btn-ghost">
            Ask a Question
          </Link>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {[
            ['10 chapters · 69 video lessons', '#7c3aed'],
            ['Quizzes & exercises', '#ea580c'],
            ['Resume anytime', '#0f766e'],
            ['Verified certificate', '#db2777'],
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
          { label: 'Python Programming', accent: '#7c3aed' },
          { label: 'Guided Chapters', accent: '#ea580c' },
          { label: 'Quizzes & Exercises', accent: '#0f766e' },
          { label: 'Bookmarks & Up Next', accent: '#2563eb' },
          { label: 'Verified Certificates', accent: '#db2777' },
          {
            label: 'Hands-on Workshops',
            href: '/learn/workshops/astra-ai-swift',
            accent: '#ca8a04',
          },
        ]}
      />

      {/* ---------- (01) Featured Python course ---------- */}
      <section className="ix-section" id="python-course">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Featured Course"
            title={
              <>
                Python Programming -{' '}
                <span className="ix-grad">complete beginner course.</span>
              </>
            }
            sub="10 chapters and 69 video lessons, from installing Python to object-oriented programming, with exercise and quiz resources along the way."
          />
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
              gap: 20,
            }}>
            {CHAPTERS.map((chapter, i) => (
              <article
                key={chapter}
                className={`ix-card ix-reveal ix-d${(i % 4) + 1}`}
                style={{
                  ...accentVars(
                    ['#7c3aed', '#ea580c', '#0f766e', '#db2777', '#2563eb'][
                      i % 5
                    ],
                  ),
                  padding: 24,
                }}
                data-tilt>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
                  Chapter {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="ix-h3" style={{ fontSize: 18, margin: 0 }}>
                  {chapter}
                </h3>
              </article>
            ))}
          </div>
          <div
            className="ix-reveal"
            style={{ textAlign: 'center', marginTop: 44 }}>
            <Link href={LEARN_LOGIN_URL} className="ix-btn ix-btn-primary">
              Login to Access the Course{' '}
              <ArrowRight size={16} strokeWidth={2.6} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- (02) How learning works ---------- */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead
            num="02"
            label="How Learning Works"
            title={
              <>
                From login to <span className="ix-outline">certificate,</span>{' '}
                in four steps.
              </>
            }
            sub="A structured path that builds confidence lesson by lesson - no guesswork about what comes next."
          />
          <div className="ix-steps">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                className={`ix-step ix-reveal ix-d${i + 1}`}>
                <span className="ix-step-ghost" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (03) Features + workshops ---------- */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Inside Orynez Learn"
            title={
              <>
                Built for <span className="ix-grad">steady progress.</span>
              </>
            }
            sub="The player and course tools are designed to keep you moving - and to prove what you have learned."
          />
          <div className="ix-grid-4">
            {FEATURES.map((feature, i) => (
              <article
                key={feature.title}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(feature.accent)}
                data-tilt>
                <div className="ix-icon">
                  <feature.icon size={26} strokeWidth={2} />
                </div>
                <h3 className="ix-h3">{feature.title}</h3>
                <p style={{ margin: 0 }}>{feature.text}</p>
              </article>
            ))}
          </div>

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
                  Workshops · Past Session
                </span>
                <h3 className="ix-h3">Hands-on Workshops</h3>
                <p style={{ margin: 0 }}>
                  Alongside courses, Orynez Learn runs hands-on workshops on
                  specialised topics. Our Astra: The AI Swift workshop was held
                  on 11 October 2026 - enquire for upcoming sessions.
                </p>
              </div>
              <div className="ix-cta-row">
                <Link
                  href="/learn/workshops/astra-ai-swift"
                  className="ix-btn ix-btn-ghost">
                  View Past Workshop
                </Link>
                <Link
                  href="/contact?type=Consulting&subject=Upcoming+Workshop+Enquiry"
                  className="ix-btn ix-btn-primary">
                  Enquire for Upcoming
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
                  Questions, <span className="ix-grad">answered.</span>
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
            Ready to start learning?{' '}
            <span style={{ color: '#fde68a' }}>Login and begin.</span>
          </>
        }
        sub="Open Orynez Learn, pick up the Python course from chapter one, and learn at your own pace."
        primaryLabel="Login to Orynez Learn"
        primaryHref={LEARN_LOGIN_URL}
        secondaryLabel="Ask a Question"
        secondaryHref="/contact?type=Consulting&subject=Orynez+Learn+Enquiry"
      />
    </div>
  );
}
