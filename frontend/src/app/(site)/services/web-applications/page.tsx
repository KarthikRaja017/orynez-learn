import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Blocks,
  Building2,
  Check,
  Cloud,
  Workflow,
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

const CONTACT_HREF = '/contact?type=Custom Software';

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const CAPABILITIES = [
  {
    icon: Workflow,
    tag: 'Tailored Workflows',
    accent: '#7c3aed',
    title: 'Custom Business Software',
    desc: 'Software applications built around your internal business logic, operational workflows, and team requirements.',
    points: [
      'Custom Workflow Automation',
      'Role-Based Access Control',
      'Real-Time Data Dashboards',
      'Third-Party API Integrations',
    ],
  },
  {
    icon: Building2,
    tag: 'Unified Operations',
    accent: '#2563eb',
    title: 'ERP & Management Systems',
    desc: 'Centralized systems connecting areas like finance, inventory, HR, sales, and reporting in one platform.',
    points: [
      'Centralized Master Database',
      'Inventory & Supply Management',
      'Reporting & Analytics',
      'Architecture Built to Scale',
    ],
  },
  {
    icon: Cloud,
    tag: 'Cloud Products',
    accent: '#0f766e',
    title: 'SaaS Platform Development',
    desc: 'Multi-tenant Software-as-a-Service platforms with subscriptions and a clear user onboarding flow.',
    points: [
      'Multi-Tenant Data Isolation',
      'Subscription & Billing Flows',
      'User Provisioning',
      'Cloud Deployment Setup',
    ],
  },
  {
    icon: Blocks,
    tag: 'Backend Power',
    accent: '#ea580c',
    title: 'API & Backend Architecture',
    desc: 'REST APIs developed using Python (FastAPI/Flask) and Node.js for data processing and service connectivity.',
    points: [
      'Secure Token-Based Auth',
      'PostgreSQL / Supabase Integration',
      'Clear API Documentation',
      'Modular Service Design',
    ],
  },
];

const PROCESS = [
  {
    title: 'Workflow & System Architecture',
    desc: 'We map out your business logic, database schemas, user permissions, and technical stack before writing code.',
  },
  {
    title: 'Prototyping & UX Flow',
    desc: 'Interactive prototypes to test complex user workflows, ensure clarity, and remove friction points early.',
  },
  {
    title: 'Full-Stack Engineering',
    desc: 'Modular development using React/Next.js for the frontend and Python or Node.js with PostgreSQL for backend services.',
  },
  {
    title: 'Security & Testing',
    desc: 'Unit tests, endpoint validation, and security checks as part of the build, before release.',
  },
  {
    title: 'Deployment & Continuous Evolution',
    desc: 'Deployment to cloud environments with ongoing monitoring, feature updates, and scaling as agreed.',
  },
];

const TECH_GROUPS = [
  {
    category: 'Frontend',
    accent: '#7c3aed',
    items: [
      { name: 'Next.js', src: '/site/nextjs.webp' },
      { name: 'React', src: '/site/react.webp' },
      { name: 'TypeScript', src: '/site/typescript.webp' },
    ],
  },
  {
    category: 'Backend',
    accent: '#0f766e',
    items: [
      { name: 'Python', src: '/site/python.webp' },
      { name: 'FastAPI', src: '/site/fastapi.webp' },
      { name: 'Flask', src: '/site/flask.webp' },
      { name: 'Node.js', src: '/site/nodejs.webp' },
    ],
  },
  {
    category: 'Database',
    accent: '#ea580c',
    items: [
      { name: 'PostgreSQL', src: '/site/postgre.webp' },
      { name: 'Supabase', src: '/site/supbase.webp' },
      { name: 'MongoDB', src: '/site/mongo-db.webp' },
    ],
  },
];

const FAQS = [
  {
    q: 'What technologies do you use for web applications?',
    a: 'We use Next.js, React, and TypeScript for responsive frontends, Python (FastAPI, Flask) or Node.js for backend services, and PostgreSQL, Supabase, or MongoDB for data management - chosen to fit the project.',
  },
  {
    q: 'Can you migrate legacy software to modern cloud infrastructure?',
    a: 'Yes. We help businesses modernize legacy desktop or monolith systems by rebuilding them as secure, cloud-based web applications.',
  },
  {
    q: 'How do you handle security and data protection?',
    a: 'We build in established security practices such as role-based access control, secure token authentication, and careful handling of stored data, scoped to your project requirements.',
  },
  {
    q: 'Do you offer ongoing maintenance for web applications?',
    a: 'Yes. Support can include monitoring, security patches, database backups, and feature enhancements, agreed as part of your engagement.',
  },
];

const RELATED = [
  {
    title: 'Website Development',
    tag: 'Performance & SEO',
    accent: '#7c3aed',
    href: '/services/website-development',
    desc: 'Modern, responsive websites that give your business a professional presence online.',
  },
  {
    title: 'Digital Marketing',
    tag: 'SEO, Social & Campaigns',
    accent: '#ea580c',
    href: '/services/digital-marketing',
    desc: 'SEO, social media and campaigns that help the right audience find you.',
  },
  {
    title: 'All Services',
    tag: 'Build. Grow. Learn.',
    accent: '#0f766e',
    href: '/services',
    desc: 'See everything Orynez offers, from websites to tech education.',
  },
];

export default function WebApplicationsPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="02"
        ghost="Software"
        eyebrow="Core Service · Web & Software Applications"
        title={
          <>
            Software built around{' '}
            <span className="ix-grad">your business workflows.</span>
          </>
        }
        sub="Off-the-shelf software often forces you to compromise your processes. We build custom web applications around your operational logic - for team automation, clearer data, and room to grow."
        visual={
          <IxFrame
            src="/site/webapp.webp"
            alt="Web and software applications by Orynez - business dashboard on a laptop"
            label="Orynez · Web Applications"
            chips={[
              {
                title: 'Dashboards & ERP',
                sub: 'One clear view',
                style: { left: -18, top: 44 },
              },
              {
                title: 'Role-Based Access',
                sub: 'Right people, right data',
                style: { right: -14, bottom: 40, animationDelay: '1.4s' },
              },
            ]}
          />
        }>
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <Link href={CONTACT_HREF} className="ix-btn ix-btn-primary">
            Start Building <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <a href="#capabilities" className="ix-btn ix-btn-ghost">
            What We Build
          </a>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {CAPABILITIES.map((c) => (
            <span
              key={c.title}
              className="ix-chip"
              style={accentVars(c.accent)}>
              <span className="ix-dot" />
              {c.title}
            </span>
          ))}
        </div>
        <p className="ix-reveal ix-d4" style={{ marginTop: 26 }}>
          <Link href="/services" className="ix-link">
            <ArrowLeft size={15} strokeWidth={2.6} /> All Services
          </Link>
        </p>
      </IxHero>

      <IxMarquee
        items={CAPABILITIES.map((c) => ({ label: c.title, accent: c.accent }))}
      />

      {/* ---------- (01) Capabilities ---------- */}
      <section className="ix-section" id="capabilities">
        <div className="ix-container">
          <IxHead
            num="01"
            label="What We Build"
            title={
              <>
                Custom software{' '}
                <span className="ix-outline">capabilities.</span>
              </>
            }
            sub="From internal portals to SaaS products, we turn complex operations into simple digital tools."
          />
          <div className="ix-grid-2">
            {CAPABILITIES.map((c, i) => (
              <article
                key={c.title}
                className={`ix-card ix-reveal ix-d${(i % 2) + 1}`}
                style={accentVars(c.accent)}
                data-tilt>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 14,
                  }}>
                  <div className="ix-icon">
                    <c.icon size={25} strokeWidth={2.1} />
                  </div>
                  <span className="ix-tag" style={{ alignSelf: 'flex-start' }}>
                    {c.tag}
                  </span>
                </div>
                <h3 className="ix-h3" style={{ fontSize: 25 }}>
                  {c.title}
                </h3>
                <p>{c.desc}</p>
                <ul className="ix-checks" style={{ marginBottom: 0 }}>
                  {c.points.map((point) => (
                    <li key={point}>
                      <Check
                        size={16}
                        strokeWidth={3}
                        style={{ color: c.accent }}
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (02) Process ---------- */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead
            num="02"
            label="Development Workflow"
            title={
              <>
                Our software{' '}
                <span className="ix-grad">engineering process.</span>
              </>
            }
            sub="A disciplined approach that keeps data integrity, performance, and deployment in view from day one."
          />
          <div className="ix-steps ix-steps-5">
            {PROCESS.map((step, i) => (
              <div
                key={step.title}
                className={`ix-step ix-reveal ix-d${Math.min(i + 1, 4)}`}>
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

      {/* ---------- (03) Tech stack ---------- */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Tech Stack"
            title={
              <>
                A proven stack for{' '}
                <span className="ix-grad">business applications.</span>
              </>
            }
            sub="Modern frameworks and resilient databases, selected for reliability and performance on each project."
          />
          <div className="ix-grid-3">
            {TECH_GROUPS.map((group, i) => (
              <article
                key={group.category}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(group.accent)}
                data-tilt>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 20 }}>
                  {group.category}
                </span>
                <div style={{ display: 'grid', gap: 14 }}>
                  {group.items.map((item) => (
                    <span
                      key={item.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        fontWeight: 700,
                        fontSize: 16,
                        color: '#35314f',
                      }}>
                      <img
                        src={item.src}
                        alt=""
                        loading="lazy"
                        style={{
                          width: 38,
                          height: 38,
                          objectFit: 'contain',
                          borderRadius: 10,
                          background: '#fdfcff',
                          border: '1px solid #f0ebfb',
                          padding: 4,
                          boxSizing: 'border-box',
                        }}
                      />
                      {item.name}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <p className="ix-reveal" style={{ marginTop: 34 }}>
            <Link href={CONTACT_HREF} className="ix-btn ix-btn-primary">
              Start Application Project{' '}
              <ArrowRight size={16} strokeWidth={2.6} />
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- (04) FAQ ---------- */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead
            num="04"
            label="FAQ"
            center
            title={
              <>
                Questions about{' '}
                <span className="ix-grad">web applications</span>
              </>
            }
          />
          <IxFaq items={FAQS} />
        </div>
      </section>

      {/* ---------- (05) Related ---------- */}
      <section className="ix-section">
        <div className="ix-container">
          <IxHead num="05" label="Related Services" title="Keep exploring" />
          <div className="ix-grid-3">
            {RELATED.map((r, i) => (
              <Link
                key={r.href}
                href={r.href}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(r.accent)}
                data-tilt>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                  {r.tag}
                </span>
                <h3 className="ix-h3" style={{ fontSize: 24 }}>
                  {r.title}
                </h3>
                <p className="ix-grow">{r.desc}</p>
                <span className="ix-link">
                  Explore <ArrowRight size={15} strokeWidth={2.6} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <IxCTA
        title={
          <>
            Ready to build software around{' '}
            <span style={{ color: '#fdba74' }}>how you work?</span>
          </>
        }
        sub="Tell us about your workflows and where off-the-shelf tools fall short - we will map the right application and a clear plan to build it."
        primaryLabel="Start Building"
        primaryHref={CONTACT_HREF}
        secondaryLabel="All Services"
        secondaryHref="/services"
      />
    </div>
  );
}
