import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Monitor,
  PenTool,
  Rocket,
  ShoppingCart,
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

const CONTACT_HREF = '/contact?type=Website Development';

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const CAPABILITIES = [
  {
    icon: Monitor,
    tag: 'Brand Presence',
    accent: '#7c3aed',
    title: 'Corporate & Business Websites',
    desc: 'Professional, polished corporate websites designed to showcase your services and engage your target audience.',
    points: [
      'Custom UI/UX Design',
      'Responsive Mobile-First Layout',
      'SEO-Optimized Codebase',
      'Speed & Performance Tuning',
    ],
  },
  {
    icon: Rocket,
    tag: 'Growth & Leads',
    accent: '#ea580c',
    title: 'Landing Pages',
    desc: 'Targeted landing pages built around a clear message, fast load times, and a simple path to enquiry during campaigns.',
    points: [
      'Clear Call-To-Action Flow',
      'A/B Test Ready Architecture',
      'Form & CRM Integrations',
      'Fast Loading Times',
    ],
  },
  {
    icon: ShoppingCart,
    tag: 'Online Commerce',
    accent: '#0f766e',
    title: 'E-Commerce Storefronts',
    desc: 'Digital store experiences with clear product showcases, search, cart management, and secure checkout workflows.',
    points: [
      'Product Catalog & Filters',
      'Secure Payment Gateways',
      'Inventory & Order Sync',
      'Customer Account Portal',
    ],
  },
  {
    icon: PenTool,
    tag: 'Modern UI/UX',
    accent: '#db2777',
    title: 'Custom Web Design & Redesign',
    desc: 'Refresh an outdated website into a modern digital experience with considered motion and smooth navigation.',
    points: [
      'Complete UI/UX Refresh',
      'Interactive Motion Effects',
      'Content & Asset Migration',
      'Accessibility-Conscious Design',
    ],
  },
];

const PROCESS = [
  {
    title: 'Discovery & Requirement Analysis',
    desc: 'We explore your brand identity, business objectives, target audience, and feature requirements to build a clear project roadmap.',
  },
  {
    title: 'Wireframing & Visual Design',
    desc: 'We create intuitive wireframes and UI designs with custom typography, cohesive colors, and responsive layouts.',
  },
  {
    title: 'Modern Development (Next.js/React)',
    desc: 'We engineer clean, modular, and maintainable code using Next.js, React, and TypeScript, with performance and SEO in mind.',
  },
  {
    title: 'Quality Testing & Optimization',
    desc: 'Testing across screen sizes and mobile browsers, plus speed and security checks before going live.',
  },
  {
    title: 'Deployment & Continuous Support',
    desc: 'We launch your website and provide ongoing maintenance, security updates, and analytics support as agreed.',
  },
];

const TECH = [
  { name: 'Next.js', src: '/site/nextjs.webp' },
  { name: 'React', src: '/site/react.webp' },
  { name: 'TypeScript', src: '/site/typescript.webp' },
  { name: 'HTML5', src: '/site/html.webp' },
  { name: 'CSS3', src: '/site/css.webp' },
];

const INCLUDED = [
  'Responsive, mobile-first layouts',
  'Semantic structure and meta tags for SEO',
  'OpenGraph data and XML sitemap',
  'Performance-conscious build',
  'Content updates via CMS or admin controls, where scoped',
  'Launch support and maintenance options',
];

const FAQS = [
  {
    q: 'How long does it take to build a custom website?',
    a: 'Timelines depend on scope - a standard corporate website is quicker to deliver than a custom e-commerce or large multi-page project. We agree the timeline with you before work begins.',
  },
  {
    q: 'Will my website be mobile-responsive and fast?',
    a: 'Yes. Every website we build is designed mobile-first and optimized for speed, so it works well across phones, tablets, and desktops.',
  },
  {
    q: 'Do you implement SEO best practices?',
    a: 'Yes. Our websites include semantic HTML structure, meta tags, OpenGraph data, fast page rendering, and XML sitemaps built into the codebase.',
  },
  {
    q: 'Can I update content on my website after launch?',
    a: 'Yes. We can integrate a user-friendly headless CMS or custom admin controls so you can update text, images, and blog posts.',
  },
];

const RELATED = [
  {
    title: 'Web & Software Applications',
    tag: 'Custom Architecture',
    accent: '#0f766e',
    href: '/services/web-applications',
    desc: 'Custom software, SaaS platforms and dashboards shaped around your workflows.',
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
    accent: '#7c3aed',
    href: '/services',
    desc: 'See everything Orynez offers, from websites to tech education.',
  },
];

export default function WebsiteDevelopmentPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="02"
        ghost="Websites"
        eyebrow="Core Service · Website Development"
        title={
          <>
            Your website is your{' '}
            <span className="ix-grad">digital first impression.</span>
          </>
        }
        sub="We design and engineer modern websites that communicate your brand values and help visitors become enquiries. A website needs to load quickly, work well on mobile screens, and make the next step obvious."
        visual={
          <IxFrame
            src="/site/web.webp"
            alt="Website development by Orynez - responsive website design across laptop and phone"
            label="Orynez · Website Development"
            chips={[
              {
                title: 'Responsive Design',
                sub: 'Mobile-first',
                style: { left: -18, top: 44 },
              },
              {
                title: 'SEO Foundations',
                sub: 'Built into the code',
                style: { right: -14, bottom: 40, animationDelay: '1.4s' },
              },
            ]}
          />
        }>
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <Link href={CONTACT_HREF} className="ix-btn ix-btn-primary">
            Get a Quote <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <a href="#capabilities" className="ix-btn ix-btn-ghost">
            What We Deliver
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
            label="What We Deliver"
            title={
              <>
                Comprehensive <span className="ix-outline">website</span>{' '}
                <span className="ix-grad">capabilities.</span>
              </>
            }
            sub="Tailored web development solutions crafted for performance, aesthetics, and usability."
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
                Our 5-step website{' '}
                <span className="ix-grad">building process.</span>
              </>
            }
            sub="A clear, transparent process from strategy to deployment."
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

      {/* ---------- (03) Tech + inclusions ---------- */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Tech Stack"
            title={
              <>
                Powered by modern{' '}
                <span className="ix-grad">web technologies.</span>
              </>
            }
            sub="We build with established frontend frameworks, and every build includes the essentials below."
          />
          <div className="ix-grid-2">
            <article
              className="ix-card ix-reveal ix-d1"
              style={accentVars('#7c3aed')}
              data-tilt>
              <span
                className="ix-tag"
                style={{ alignSelf: 'flex-start', marginBottom: 20 }}>
                Frontend Stack
              </span>
              <div style={{ display: 'grid', gap: 14 }}>
                {TECH.map((tech) => (
                  <span
                    key={tech.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      fontWeight: 700,
                      fontSize: 16,
                      color: '#35314f',
                    }}>
                    <img
                      src={tech.src}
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
                    {tech.name}
                  </span>
                ))}
              </div>
            </article>
            <article
              className="ix-card ix-reveal ix-d2"
              style={accentVars('#ea580c')}
              data-tilt>
              <span
                className="ix-tag"
                style={{ alignSelf: 'flex-start', marginBottom: 20 }}>
                Included In Every Build
              </span>
              <ul className="ix-checks" style={{ gap: 14, marginBottom: 26 }}>
                {INCLUDED.map((item) => (
                  <li key={item} style={{ fontSize: 15 }}>
                    <Check
                      size={17}
                      strokeWidth={3}
                      style={{ color: '#ea580c' }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href={CONTACT_HREF}
                className="ix-link"
                style={{ marginTop: 'auto' }}>
                Inquire Now <ArrowRight size={15} strokeWidth={2.6} />
              </Link>
            </article>
          </div>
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
                <span className="ix-grad">website development</span>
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
            Ready for a website that{' '}
            <span style={{ color: '#fdba74' }}>works as good as it looks?</span>
          </>
        }
        sub="Tell us about your business and the website you have in mind - we will come back with scope, approach, and a clear quote."
        primaryLabel="Get a Quote"
        primaryHref={CONTACT_HREF}
        secondaryLabel="All Services"
        secondaryHref="/services"
      />
    </div>
  );
}
