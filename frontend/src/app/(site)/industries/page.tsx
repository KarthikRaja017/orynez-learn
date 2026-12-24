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
    'Software shaped around industry workflows by Orynez, with delivery experience and explore-capability sectors labelled clearly.',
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
    badge: 'Explore capability',
    accent: '#0f766e',
    icon: HeartPulse,
    description:
      'We can explore appointment, patient-facing and operations software for healthcare teams. Regulated clinical, privacy and data requirements are scoped with your compliance owners first; we do not claim regulated clinical delivery experience.',
    useCases: [
      'Appointment & Patient Portals',
      'Clinic Operations Dashboards',
      'Admin & Reporting Workflows',
      'Integrations Scoped With Compliance Review',
    ],
  },
  {
    id: 'finance',
    name: 'Finance & Fintech',
    badge: 'Explore capability',
    accent: '#2563eb',
    icon: Landmark,
    description:
      'We can explore customer portals, dashboards and payment-enabled workflows using licensed payment providers. Regulated financial activity, licensing and compliance stay with the regulated business and its providers; we do not claim core banking delivery experience.',
    useCases: [
      'Customer & Admin Portals',
      'Payment-Enabled Workflows via Licensed Providers',
      'Reporting & Reconciliation Dashboards',
      'API Integrations Scoped With Compliance Review',
    ],
  },
  {
    id: 'logistics',
    name: 'Logistics & Supply Chain',
    badge: 'Explore capability',
    accent: '#ea580c',
    icon: Truck,
    description:
      'We can explore tracking, warehouse and supply chain software shaped around your routes, stock and handover workflows.',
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
    badge: 'Explore capability',
    accent: '#db2777',
    icon: ShoppingCart,
    description:
      'We can explore storefronts, inventory and checkout workflows for retail teams, scoped around your catalogue, stores and fulfilment process.',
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
    description:
      'Explore capability: property management dashboards, listing workflows and CRM sync.',
  },
  {
    id: 'edtech',
    name: 'Education & EdTech',
    accent: '#db2777',
    icon: GraduationCap,
    description:
      'Delivery experience: Orynez Learn, our guided course platform with chapters, quizzes and verified certificates.',
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing & Industry 4.0',
    accent: '#ea580c',
    icon: Factory,
    description:
      'Explore capability: maintenance tracking, operations dashboards and sensor data views.',
  },
  {
    id: 'energy',
    name: 'Energy & Utilities',
    accent: '#ca8a04',
    icon: Zap,
    description:
      'Explore capability: usage dashboards, reporting and sustainability metrics.',
  },
  {
    id: 'legal',
    name: 'Legal & Professional Services',
    accent: '#2563eb',
    icon: Scale,
    description:
      'Explore capability: document workflows, client portals and access control, scoped with your confidentiality requirements.',
  },
  {
    id: 'agtech',
    name: 'Smart Agriculture & AgTech',
    accent: '#16a34a',
    icon: Sprout,
    description:
      'Explore capability: crop tracking, weather data views and operations reporting.',
  },
];

const WHY = [
  {
    title: 'Workflow-First Engineering',
    accent: '#7c3aed',
    text: 'We do not start from a generic template. We study your workflows and users first, then scope what we can deliver and what needs a specialist or licensed provider.',
  },
  {
    title: 'Security & Access Control',
    accent: '#0f766e',
    text: 'Role-based access, careful data handling and secure authentication designed in from the start. For regulated sectors, requirements are confirmed with your compliance owners before build.',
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
    a: 'We can explore it with you. Sectors labelled delivery experience are areas where we run or have built software. Sectors labelled explore capability are areas we can scope and build in, without claiming specialist regulated-sector delivery experience.',
  },
  {
    q: 'How do you approach data security?',
    a: 'We design with role-based permissions, secure authentication and careful data handling. Where your sector is regulated, your compliance, privacy and licensing requirements are confirmed during scoping, and licensed providers are used where the activity requires them.',
  },
  {
    q: 'Can you integrate with our existing legacy systems?',
    a: 'Yes. We build custom API connectors and data middleware to link your existing databases with modern web portals.',
  },
  {
    q: 'How do we get started with an industry-specific project?',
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
            Software shaped around{' '}
            <span className="ix-grad">industry workflows.</span>
          </>
        }
        sub="Every industry runs on distinct workflows, user expectations and requirements. We label sectors honestly: delivery experience where we run or have built software, and explore capability where we can scope and build with you without claiming specialist regulated-sector expertise."
        visual={
          <IxFrame
            src="/site/industries.webp"
            alt="Illustration of Orynez software supporting different industry sectors"
            label="Orynez · Industries"
            chips={[
              {
                title: 'Delivery and explore',
                sub: 'Sectors labelled clearly',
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
            label="Industry Solutions"
            title={
              <>
                Sectors we build for,{' '}
                <span className="ix-grad">scoped honestly.</span>
              </>
            }
            sub="Delivery experience means we run or have built software in that area. Explore capability means we can scope and build with you, with specialist or regulated requirements confirmed before any commitment."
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
            sub="Workflow understanding first, then engineering - so the software fits how your team actually works."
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
            Building for a specific sector?{' '}
            <span style={{ color: '#fde68a' }}>Let&apos;s talk.</span>
          </>
        }
        sub="Tell us about your industry and workflow - we will map the right software approach for it."
        primaryLabel="Start a Project"
        primaryHref="/contact?type=Custom Software"
      />
    </div>
  );
}
