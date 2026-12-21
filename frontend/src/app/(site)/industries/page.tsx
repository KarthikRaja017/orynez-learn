import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Factory,
  GraduationCap,
  HeartPulse,
  Landmark,
  Scale,
  ShoppingCart,
  Sprout,
  Truck,
  Zap,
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
  title: 'Industries',
  description:
    'Software by Orynez shaped around the workflows of healthcare, finance, logistics, retail, education and more.',
};

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const FEATURED = [
  {
    id: 'healthcare',
    name: 'Healthcare & MedTech',
    badge: 'Secure & Scalable',
    accent: '#0f766e',
    icon: HeartPulse,
    description:
      'Digital health infrastructure, patient management portals and data integrations built to streamline clinical workflows.',
    useCases: [
      'Patient Management Systems',
      'Telemedicine Platforms',
      'EHR & Clinical Data Sync',
      'Health Data Analytics',
    ],
  },
  {
    id: 'finance',
    name: 'Finance & Fintech',
    badge: 'Secure & Real-Time',
    accent: '#2563eb',
    icon: Landmark,
    description:
      'Financial software, secure payment processing and real-time transaction pipelines built with strong security standards.',
    useCases: [
      'Secure Payment Gateways',
      'Investment & Wealth Portals',
      'Fraud Detection Pipelines',
      'Core Banking API Integrations',
    ],
  },
  {
    id: 'logistics',
    name: 'Logistics & Supply Chain',
    badge: 'Real-Time Tracking',
    accent: '#ea580c',
    icon: Truck,
    description:
      'Fleet tracking, warehouse automation and end-to-end supply chain platforms engineered to simplify operations.',
    useCases: [
      'Real-Time Fleet & GPS Tracking',
      'Automated Warehouse Ops',
      'Last-Mile Delivery Tech',
      'Inventory & Stock Sync',
    ],
  },
  {
    id: 'retail',
    name: 'Retail & E-Commerce',
    badge: 'Omnichannel Growth',
    accent: '#db2777',
    icon: ShoppingCart,
    description:
      'Headless e-commerce storefronts, inventory management systems and personalised shopping experiences designed for conversion.',
    useCases: [
      'Headless E-Commerce Engines',
      'Multi-Storefront Inventory',
      'Personalised Recommendation',
      'POS & Checkout Integrations',
    ],
  },
];

const MORE = [
  {
    id: 'proptech',
    name: 'Real Estate & PropTech',
    accent: '#7c3aed',
    icon: Building2,
    description: 'Property management dashboards, virtual tours & CRM sync.',
  },
  {
    id: 'edtech',
    name: 'Education & EdTech',
    accent: '#db2777',
    icon: GraduationCap,
    description:
      'Interactive learning portals, LMS platforms & student analytics.',
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing & Industry 4.0',
    accent: '#ea580c',
    icon: Factory,
    description:
      'IoT sensor monitoring, maintenance tracking & plant automation.',
  },
  {
    id: 'energy',
    name: 'Energy & Utilities',
    accent: '#ca8a04',
    icon: Zap,
    description:
      'Smart grid data pipelines, usage dashboards & sustainability metrics.',
  },
  {
    id: 'legal',
    name: 'Legal & Professional Services',
    accent: '#2563eb',
    icon: Scale,
    description:
      'Secure document management, contract workflows & portal security.',
  },
  {
    id: 'agtech',
    name: 'Smart Agriculture & AgTech',
    accent: '#16a34a',
    icon: Sprout,
    description: 'Crop health tracking, weather data sync & yield forecasting.',
  },
];

const WHY = [
  {
    title: 'Domain-Specific Engineering',
    accent: '#7c3aed',
    text: "We don't build generic templates. We study your sector's workflows and users to deliver targeted software.",
  },
  {
    title: 'Security & Access Control',
    accent: '#0f766e',
    text: 'Role-based access, careful data handling and secure authentication designed in from the start for sensitive industries.',
  },
  {
    title: 'Built to Grow With You',
    accent: '#ea580c',
    text: 'Modern architecture that can scale with your transaction volume and user base as demand grows.',
  },
];

const FAQS = [
  {
    q: 'Do you build custom software for specialised industries?',
    a: 'Yes. We tailor our engineering process around the operational rules and user personas of your industry.',
  },
  {
    q: 'How do you approach data security?',
    a: 'We design with role-based permissions, secure authentication and careful data handling, matched to how sensitive your sector’s data is.',
  },
  {
    q: 'Can you integrate with our existing legacy systems?',
    a: 'Yes. We build custom API connectors and data middleware to link your existing databases with modern web portals.',
  },
  {
    q: 'How do we get started with a domain-specific project?',
    a: 'Contact our team to schedule a discovery conversation. We will review your workflow requirements, technical specs and project timeline.',
  },
];

export default function IndustriesPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="03"
        ghost="Sectors"
        eyebrow="Domains & Sectors · Industries"
        title={
          <>
            Software engineered for{' '}
            <span className="ix-grad">every sector.</span>
          </>
        }
        sub="Every industry runs on distinct workflows, user expectations and requirements. We combine domain understanding with modern full-stack engineering to build software shaped around your sector's operational logic."
        visual={
          <IxFrame
            src="/site/industries.webp"
            alt="Orynez digital solutions across industries"
            label="Orynez · Industries"
            chips={[
              {
                title: 'Healthcare to Retail',
                sub: 'Sector-shaped software',
                style: { left: -18, top: 44 },
              },
              {
                title: 'Your workflow first',
                sub: 'Not generic templates',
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
          <a href="#sectors" className="ix-btn ix-btn-ghost">
            Explore Sectors
          </a>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {FEATURED.map((s) => (
            <Link
              key={s.id}
              href={`/industries/${s.id}`}
              className="ix-chip"
              style={accentVars(s.accent)}>
              <span className="ix-dot" />
              {s.name}
            </Link>
          ))}
        </div>
      </IxHero>

      <IxMarquee
        items={[...FEATURED, ...MORE].map((s) => ({
          label: s.name,
          href: `/industries/${s.id}`,
          accent: s.accent,
        }))}
      />

      {/* ---------- (01) Sectors ---------- */}
      <section className="ix-section" id="sectors">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Strategic Industry Solutions"
            title={
              <>
                Core sectors, <span className="ix-outline">built</span> for{' '}
                <span className="ix-grad">real demand.</span>
              </>
            }
            sub="Sector software engineered for reliability, performance and a seamless user experience."
          />

          <div className="ix-grid-2">
            {FEATURED.map((sector, i) => (
              <article
                key={sector.id}
                className={`ix-card ix-reveal ix-d${(i % 4) + 1}`}
                style={accentVars(sector.accent)}
                data-tilt>
                <div className="ix-icon">
                  <sector.icon size={26} strokeWidth={2} />
                </div>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
                  {sector.badge}
                </span>
                <h3 className="ix-h3">{sector.name}</h3>
                <p>{sector.description}</p>
                <ul className="ix-checks">
                  {sector.useCases.map((useCase) => (
                    <li key={useCase}>
                      <Check size={16} strokeWidth={3} color={sector.accent} />
                      {useCase}
                    </li>
                  ))}
                </ul>
                <div
                  style={{
                    marginTop: 'auto',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 12,
                  }}>
                  <Link href={`/industries/${sector.id}`} className="ix-link">
                    View Sector Details{' '}
                    <ArrowRight size={15} strokeWidth={2.6} />
                  </Link>
                  <Link
                    href={`/contact?type=Custom Software&industry=${encodeURIComponent(sector.name)}`}
                    className="ix-link"
                    style={{ color: '#7a7694' }}>
                    Enquire for {sector.name.split(' ')[0]}
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="ix-rows ix-reveal" style={{ marginTop: 72 }}>
            {MORE.map((sector, i) => (
              <Link
                key={sector.id}
                href={`/industries/${sector.id}`}
                className="ix-row"
                style={accentVars(sector.accent)}>
                <span className="ix-row-num">
                  ({String(i + 5).padStart(2, '0')})
                </span>
                <div>
                  <h3>{sector.name}</h3>
                  <p>{sector.description}</p>
                </div>
                <span className="ix-row-price">
                  <strong style={{ fontSize: 15, color: sector.accent }}>
                    View Sector
                  </strong>
                  <span>Solutions &amp; approach</span>
                </span>
                <span className="ix-row-arrow" aria-hidden="true">
                  <ArrowUpRight size={20} strokeWidth={2.4} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (02) How we help ---------- */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="02"
            label="Why Orynez"
            title={
              <>
                How we help your <span className="ix-grad">sector move.</span>
              </>
            }
            sub="Domain understanding first, then engineering - so the software fits how your industry actually works."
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

          <div style={{ marginTop: 72 }}>
            <IxHead
              num="03"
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
            Building for a specialised sector?{' '}
            <span style={{ color: '#fde68a' }}>Let&apos;s talk.</span>
          </>
        }
        sub="Tell us about your industry and workflow - we will map the right software approach for it."
        primaryLabel="Start a Project"
        primaryHref="/contact?type=Custom Software"
        secondaryLabel="Explore Services"
        secondaryHref="/services"
      />
    </div>
  );
}
