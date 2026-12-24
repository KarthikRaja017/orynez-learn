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

const COURSE_ACCESS_URL =
  '/contact?type=Learning%20%2F%20Course%20access&subject=Python+Programming+Course+Access';
const WORKSHOP_ENQUIRY_URL =
  '/contact?type=Learning%20%2F%20Course%20access&subject=Upcoming+Workshop+Enquiry';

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

const STEPS = [
  {
    title: 'Request Access, Then Login',
    desc: 'Accounts are created by administrators. Request course access first; existing students sign in separately with the account provided to them.',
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
    a: 'Accounts are created by administrators, so there is no public self-registration. Use Request course access and we will confirm the access process and details. Existing students login separately with the account provided to them.',
  },
  {
    q: 'How long does the Python course take, and in what language?',
    a: 'The course is self-paced, so you work through the 10 chapters and 69 lessons at your own pace. Access details are confirmed on request, and the course language is confirmed at enrolment.',
  },
  {
    q: 'How is the certificate verified?',
    a: 'Complete the course to earn a verified certificate of completion. Anyone can check a certificate on the verification page at /verify using its certificate ID.',
  },
];

/* Verified from the course seed: 10 chapters, 69 lessons, beginner level,
   certificate on completion. Duration is not published, so the course is
   described as self-paced with access details confirmed on request. */
const COURSE_DETAILS = [
  {
    label: 'Format and duration',
    value: 'Self-paced video course',
    desc: '10 chapters and 69 video lessons. Access details are confirmed on request.',
    accent: '#7c3aed',
  },
  {
    label: 'Language',
    value: 'Confirmed at enrolment',
    desc: 'Ask us when you request access and we will confirm the course language before you start.',
    accent: '#ea580c',
  },
  {
    label: 'Prerequisites',
    value: 'Beginner friendly',
    desc: 'No prior programming experience required. You need a computer with Windows or Linux.',
    accent: '#0f766e',
  },
  {
    label: 'Access process',
    value: 'Administrator-created accounts',
    desc: 'Request course access below. Existing students login separately with the account provided to them.',
    accent: '#2563eb',
  },
  {
    label: 'Certificate',
    value: 'Verified completion',
    desc: 'Complete the course to earn your certificate. Certificates can be checked on the verification page.',
    accent: '#db2777',
  },
];

const SYLLABUS = [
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
          <Link href={COURSE_ACCESS_URL} className="ix-btn ix-btn-primary">
            Request Course Access <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <Link href={LEARN_LOGIN_URL} className="ix-btn ix-btn-ghost">
            Existing Student Login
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
          <div className="ix-grid-3" style={{ marginTop: 8 }}>
            {COURSE_DETAILS.map((detail, i) => (
              <article
                key={detail.label}
                className={`ix-card ix-reveal ix-d${(i % 3) + 1}`}
                style={accentVars(detail.accent)}
                data-tilt>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
                  {detail.label}
                </span>
                <h3 className="ix-h3" style={{ fontSize: 21 }}>
                  {detail.value}
                </h3>
                <p style={{ margin: 0 }}>{detail.desc}</p>
                {detail.label === 'Certificate' && (
                  <p style={{ margin: '14px 0 0' }}>
                    <Link href="/verify" className="ix-link">
                      Verify a certificate{' '}
                      <ArrowRight size={15} strokeWidth={2.6} />
                    </Link>
                  </p>
                )}
              </article>
            ))}
            <article
              className="ix-card ix-reveal ix-d3"
              style={accentVars('#ca8a04')}
              data-tilt>
              <span
                className="ix-tag"
                style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
                Syllabus
              </span>
              <h3 className="ix-h3" style={{ fontSize: 21 }}>
                10 chapters, in order
              </h3>
              <ol
                style={{
                  margin: 0,
                  paddingLeft: 20,
                  display: 'grid',
                  gap: 6,
                  color: '#57536e',
                  fontSize: 14.5,
                  lineHeight: 1.5,
                }}>
                {SYLLABUS.map((chapter) => (
                  <li key={chapter}>{chapter}</li>
                ))}
              </ol>
            </article>
          </div>
          <div
            className="ix-cta-row ix-reveal"
            style={{ justifyContent: 'center', marginTop: 36 }}>
            <Link href={COURSE_ACCESS_URL} className="ix-btn ix-btn-primary">
              Request Course Access{' '}
              <ArrowRight size={16} strokeWidth={2.6} />
            </Link>
            <Link href={LEARN_LOGIN_URL} className="ix-btn ix-btn-ghost">
              Existing Student Login
            </Link>
          </div>
          <p
            className="ix-sub ix-reveal"
            style={{ margin: '20px auto 0', textAlign: 'center' }}>
            Accounts are created by administrators. Request access and we will
            confirm the next steps, access details and course language.
          </p>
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
                  href={WORKSHOP_ENQUIRY_URL}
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
            <span style={{ color: '#fde68a' }}>Request access.</span>
          </>
        }
        sub="Request course access and we will confirm the next steps. Existing students can login separately and pick up the Python course at their own pace."
        primaryLabel="Request Course Access"
        primaryHref={COURSE_ACCESS_URL}
        secondaryLabel="Existing Student Login"
        secondaryHref={LEARN_LOGIN_URL}
      />
    </div>
  );
}
