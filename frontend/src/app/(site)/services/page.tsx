import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import {
  IxCTA,
  IxFaq,
  IxFrame,
  IxHead,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const SERVICES = [
  {
    num: '01',
    title: 'Website Development',
    badge: 'Performance & SEO',
    accent: '#7c3aed',
    href: '/services/website-development',
    desc: 'Modern, responsive websites that give your business a clear, professional presence online.',
    capabilities: [
      'Corporate & Business Websites',
      'Landing Pages',
      'E-commerce & Storefronts',
      'SEO & Performance',
      'Responsive Design',
    ],
  },
  {
    num: '02',
    title: 'Web & Software Applications',
    badge: 'Custom Architecture',
    accent: '#0f766e',
    href: '/services/web-applications',
    desc: 'Custom software, SaaS platforms and web applications shaped around your exact business workflows.',
    capabilities: [
      'Custom Web Applications',
      'SaaS Platforms & Dashboards',
      'ERP & Management Systems',
      'API & Database Architecture',
      'Business Software',
    ],
  },
  {
    num: '03',
    title: 'Digital Marketing',
    badge: 'SEO, Social & Campaigns',
    accent: '#ea580c',
    href: '/services/digital-marketing',
    desc: 'SEO, social media and campaign work that helps the right audience find and engage with your brand.',
    capabilities: [
      'Search Engine Optimization (SEO)',
      'Social Media Management',
      'Performance Campaigns',
      'Brand & Content Strategy',
      'Analytics & Conversion Tracking',
    ],
  },
  {
    num: '04',
    title: 'Orynez Learn',
    badge: 'Tech Education',
    accent: '#db2777',
    href: '/learn',
    desc: 'Practical technology education that helps people build real, usable skills.',
    capabilities: ['Structured Courses', 'Hands-on Learning', 'Skill Building'],
  },
];

const BUILD_LEVELS = [
  {
    title: 'Website',
    text: 'A strong digital presence for your business.',
    accent: '#7c3aed',
  },
  {
    title: 'Web Application',
    text: 'Interactive software designed around specific workflows.',
    accent: '#2563eb',
  },
  {
    title: 'Business Platform',
    text: 'Connected systems that bring different business operations together.',
    accent: '#0f766e',
  },
  {
    title: 'ERP / SaaS',
    text: 'Larger digital platforms designed to manage complex business processes.',
    accent: '#ea580c',
  },
];

const PROCESS = [
  {
    title: 'Understand',
    desc: 'We understand your business, goals, users, and requirements.',
  },
  {
    title: 'Plan',
    desc: 'We define the right structure, features, technology, and approach.',
  },
  {
    title: 'Design',
    desc: 'We create a clear and intuitive digital experience.',
  },
  {
    title: 'Build',
    desc: 'We develop, test, refine, and bring the solution to life.',
  },
  {
    title: 'Launch & Improve',
    desc: 'We help take the solution live and continue improving it as your needs evolve.',
  },
];

const WHY = [
  {
    title: 'Business First',
    text: 'We start with the business problem, not just the technology.',
    accent: '#7c3aed',
  },
  {
    title: 'Built for Real Use',
    text: 'We create practical solutions that people can actually use in their everyday work.',
    accent: '#0f766e',
  },
  {
    title: 'Built to Evolve',
    text: 'We build with future improvements and changing business needs in mind.',
    accent: '#ea580c',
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
      { name: 'HTML', src: '/site/html.webp' },
      { name: 'CSS', src: '/site/css.webp' },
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
      { name: 'REST APIs', src: '/site/apps.webp' },
    ],
  },
  {
    category: 'Database & Platform',
    accent: '#ea580c',
    items: [
      { name: 'PostgreSQL', src: '/site/postgre.webp' },
      { name: 'Supabase', src: '/site/supbase.webp' },
      { name: 'MongoDB', src: '/site/mongo-db.webp' },
    ],
  },
];

const PILLARS = [
  {
    word: 'Build',
    accent: '#7c3aed',
    text: 'Websites, applications and software that solve real business problems.',
    label: 'Start Building',
    href: '/contact?type=Custom Software',
  },
  {
    word: 'Grow',
    accent: '#ea580c',
    text: 'Digital marketing and strategies that help businesses build their online presence.',
    label: 'Grow Online',
    href: '/contact?type=Digital Marketing',
  },
  {
    word: 'Learn',
    accent: '#db2777',
    text: 'Practical technology education that helps people build real skills.',
    label: 'Explore Learn',
    href: '/learn',
  },
];

const FAQS = [
  {
    q: 'What type of websites does Orynez develop?',
    a: 'We develop business and corporate websites, landing pages, e-commerce storefronts, and custom responsive web experiences tailored to your brand goals.',
  },
  {
    q: 'Can Orynez build custom business applications?',
    a: 'Yes. We build custom web applications and business software designed around your operational workflows, user roles, and data management needs.',
  },
  {
    q: 'Can you develop ERP or management software?',
    a: 'Yes. We design and develop ERP systems, SaaS platforms, internal portals, and operational management systems for complex business operations.',
  },
  {
    q: 'What technologies do you use?',
    a: 'We choose technologies based on project requirements. On the frontend we use Next.js, React, TypeScript, HTML, and CSS. On the backend we use Python (FastAPI, Flask) and Node.js, alongside PostgreSQL, Supabase, and MongoDB for data storage.',
  },
  {
    q: 'Do you provide digital marketing services?',
    a: 'Yes. We offer digital marketing focused on search engine optimization (SEO), social media, digital campaigns, content, and online brand growth.',
  },
  {
    q: 'How do I start a service engagement with Orynez?',
    a: 'Contact us through our contact form or email contact@orynez.com. We will set up an initial discovery conversation to understand your project goals and scope.',
  },
  {
    q: 'Can I discuss a custom project with Orynez?',
    a: 'Yes. Contact us through our contact page to share your project idea or requirements, and we will talk through the right approach.',
  },
];

export default function ServicesPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="02"
        ghost="Services"
        eyebrow="What We Do · Services"
        title={
          <>
            Digital solutions built around{' '}
            <span className="ix-grad">your business.</span>
          </>
        }
        sub="From websites and web applications to digital marketing and technology education, Orynez helps businesses build, grow, and move forward in the digital world."
        visual={
          <IxFrame
            src="/site/service.webp"
            alt="Orynez digital services - website development, software applications and digital marketing"
            label="Orynez · Services"
            chips={[
              {
                title: 'Build',
                sub: 'Websites & software',
                style: { left: -18, top: 44 },
              },
              {
                title: 'Grow',
                sub: 'Marketing & SEO',
                style: { right: -14, bottom: 40, animationDelay: '1.4s' },
              },
            ]}
          />
        }>
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <Link
            href="/contact?type=Custom Software"
            className="ix-btn ix-btn-primary">
            Start a Project <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <a href="#services" className="ix-btn ix-btn-ghost">
            Explore Our Services
          </a>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {SERVICES.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="ix-chip"
              style={accentVars(s.accent)}>
              <span className="ix-dot" />
              {s.title}
            </Link>
          ))}
        </div>
      </IxHero>

      <IxMarquee
        items={[
          {
            label: 'Website Development',
            href: '/services/website-development',
            accent: '#7c3aed',
          },
          {
            label: 'Web & Software Applications',
            href: '/services/web-applications',
            accent: '#0f766e',
          },
          {
            label: 'Digital Marketing',
            href: '/services/digital-marketing',
            accent: '#ea580c',
          },
          { label: 'Orynez Learn', href: '/learn', accent: '#db2777' },
          { label: 'Build. Grow. Learn.', accent: '#2563eb' },
        ]}
      />

      {/* ---------- (01) Services ---------- */}
      <section className="ix-section" id="services">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Our Core Capabilities"
            title={
              <>
                Everything you need to <span className="ix-outline">build</span>{' '}
                and <span className="ix-grad">grow digitally.</span>
              </>
            }
            sub="From responsive corporate websites to custom web applications and targeted digital growth - end-to-end capabilities under one team."
          />

          <div className="ix-rows ix-reveal">
            {SERVICES.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="ix-row"
                style={accentVars(s.accent)}>
                <span className="ix-row-num">({s.num})</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <span
                    style={{
                      display: 'flex',
                      gap: 8,
                      flexWrap: 'wrap',
                      marginTop: 14,
                    }}>
                    {s.capabilities.map((cap) => (
                      <span key={cap} className="ix-tag">
                        {cap}
                      </span>
                    ))}
                  </span>
                </div>
                <span className="ix-row-price">
                  <strong style={{ fontSize: 15, color: s.accent }}>
                    {s.badge}
                  </strong>
                  <span>Explore service</span>
                </span>
                <span className="ix-row-arrow" aria-hidden="true">
                  <ArrowUpRight size={20} strokeWidth={2.4} />
                </span>
              </Link>
            ))}
          </div>

          <div className="ix-reveal" style={{ marginTop: 64 }}>
            <span className="ix-secnum">What We Build</span>
            <h3
              style={{
                fontFamily: 'var(--font-space-grotesk), sans-serif',
                fontSize: 'clamp(24px, 3vw, 34px)',
                letterSpacing: '-.02em',
                margin: '16px 0 10px',
                color: '#17132b',
              }}>
              From simple websites to complete business systems.
            </h3>
            <p className="ix-sub" style={{ marginBottom: 34 }}>
              Every business has different digital needs. We build solutions
              based on your workflow, users, goals, and stage of growth.
            </p>
          </div>
          <div className="ix-grid-4">
            {BUILD_LEVELS.map((level, i) => (
              <article
                key={level.title}
                className={`ix-card ix-reveal ix-d${(i % 4) + 1}`}
                style={accentVars(level.accent)}
                data-tilt>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                  Step {i + 1}
                </span>
                <h3 className="ix-h3">{level.title}</h3>
                <p style={{ margin: 0 }}>{level.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (02) How we work ---------- */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead
            num="02"
            label="How We Work"
            title={
              <>
                From idea to <span className="ix-grad">digital solution.</span>
              </>
            }
            sub="A structured five-step process that keeps quality and momentum from concept to launch."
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

      {/* ---------- (03) Why Orynez + stack ---------- */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Why Orynez"
            title={
              <>
                Technology with <span className="ix-outline">a purpose.</span>
              </>
            }
            sub="The right technology for the right solution - chosen for your requirements, performance, and maintainability."
          />

          <div className="ix-grid-3">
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
                <h3 className="ix-h3">{card.title}</h3>
                <p style={{ margin: 0 }}>{card.text}</p>
              </article>
            ))}
          </div>

          <div className="ix-grid-3" style={{ marginTop: 24 }}>
            {TECH_GROUPS.map((group, i) => (
              <article
                key={group.category}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(group.accent)}>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 18 }}>
                  {group.category}
                </span>
                <div style={{ display: 'grid', gap: 12 }}>
                  {group.items.map((item) => (
                    <span
                      key={item.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        fontWeight: 700,
                        fontSize: 15,
                        color: '#35314f',
                      }}>
                      <img
                        src={item.src}
                        alt=""
                        loading="lazy"
                        style={{
                          width: 30,
                          height: 30,
                          objectFit: 'contain',
                          borderRadius: 8,
                          background: '#fdfcff',
                          border: '1px solid #f0ebfb',
                          padding: 3,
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

          <div className="ix-grid-3" style={{ marginTop: 24 }}>
            {PILLARS.map((pillar, i) => (
              <article
                key={pillar.word}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(pillar.accent)}
                data-tilt>
                <h3
                  style={{
                    fontFamily: 'var(--font-space-grotesk), sans-serif',
                    fontSize: 'clamp(34px, 4vw, 46px)',
                    fontWeight: 700,
                    letterSpacing: '-.02em',
                    textTransform: 'uppercase',
                    margin: '0 0 12px',
                    color: pillar.accent,
                  }}>
                  {pillar.word}
                </h3>
                <p className="ix-grow">{pillar.text}</p>
                <Link href={pillar.href} className="ix-link">
                  {pillar.label} <ArrowRight size={15} strokeWidth={2.6} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (04) FAQ ---------- */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead
            num="04"
            label="Frequently Asked Questions"
            center
            title={
              <>
                Got questions? <span className="ix-grad">We have answers.</span>
              </>
            }
          />
          <IxFaq items={FAQS} />
          <p
            className="ix-reveal"
            style={{
              textAlign: 'center',
              marginTop: 34,
              fontSize: 15,
              fontWeight: 600,
              color: '#57536e',
            }}>
            <Check
              size={16}
              strokeWidth={3}
              style={{
                color: '#7c3aed',
                verticalAlign: '-3px',
                marginRight: 7,
              }}
            />
            Still unsure where to start? Tell us about your project and we will
            suggest the right service.
          </p>
        </div>
      </section>

      <IxCTA
        title={
          <>
            Ready to build, grow,{' '}
            <span style={{ color: '#fdba74' }}>or learn?</span>
          </>
        }
        sub="Tell us about your business and what you want to achieve - we will come back with the right approach, scope, and next steps."
        primaryLabel="Start a Project"
        primaryHref="/contact?type=Custom Software"
        secondaryLabel="Explore Our Products"
        secondaryHref="/products"
      />
    </div>
  );
}
