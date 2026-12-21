import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  IxCTA,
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

const ACCENTS: Record<string, string> = {
  healthcare: '#0f766e',
  finance: '#2563eb',
  logistics: '#ea580c',
  retail: '#db2777',
  proptech: '#7c3aed',
  edtech: '#db2777',
  manufacturing: '#ea580c',
  energy: '#ca8a04',
  legal: '#2563eb',
  agtech: '#16a34a',
};

interface IndustryData {
  name: string;
  badge: string;
  problem: string;
  approach: string;
  solutions: { title: string; desc: string }[];
  tech: string[];
}

// Database of supported industry solutions
const industriesDb: Record<string, IndustryData> = {
  healthcare: {
    name: 'Healthcare & MedTech',
    badge: 'Compliant & Secure Systems',
    problem:
      'Healthcare organizations require digital systems that maintain patient data privacy, adhere to strict regulatory compliance, and deliver reliable, low-latency communication across clinical environments.',
    approach:
      'We architect secure, role-governed healthcare portals, telemedicine interfaces, and middleware pipelines engineered around end-to-end encryption and interoperability.',
    solutions: [
      {
        title: 'Patient & Clinical Portals',
        desc: 'Intuitive web and mobile interfaces for appointment scheduling, clinical records access, and patient-practitioner communication.',
      },
      {
        title: 'Telemedicine & Video Consultation',
        desc: 'Low-latency, browser-based consultation rooms integrated with patient record workflows and digital prescription issuance.',
      },
      {
        title: 'Health Systems Integration',
        desc: 'Custom middleware connecting distributed clinical repositories, laboratory databases, and operational management systems.',
      },
    ],
    tech: [
      'Next.js',
      'TypeScript',
      'PostgreSQL',
      'WebRTC',
      'Node.js',
      'Docker',
    ],
  },
  finance: {
    name: 'Finance & FinTech',
    badge: 'High-Throughput & Resilient',
    problem:
      'Financial operations demand ultra-secure transaction pipelines, audit-compliant data logging, and low-latency digital experiences that instill client confidence.',
    approach:
      'We build high-availability platforms, payment gateway integrations, and financial management dashboards backed by strict authentication and ledger consistency.',
    solutions: [
      {
        title: 'Payment Integration & Checkout Pipelines',
        desc: 'Multi-gateway checkout architectures featuring automated reconciliation, payment retry logic, and webhook listeners.',
      },
      {
        title: 'Financial Dashboards & Ledger Tracking',
        desc: 'Real-time transaction monitors, analytical reporting dashboards, and exportable financial summaries for business operations.',
      },
      {
        title: 'Identity Verification & Onboarding Flows',
        desc: 'Streamlined client verification and document capture workflows designed to reduce onboarding friction while safeguarding compliance.',
      },
    ],
    tech: [
      'Next.js',
      'PostgreSQL',
      'Node.js',
      'TypeScript',
      'Tailwind CSS',
      'Redis',
    ],
  },
  logistics: {
    name: 'Logistics & Supply Chain',
    badge: 'Operational Visibility & Tracking',
    problem:
      'Supply chain operators often struggle with fragmented visibility across distributed fleets, warehouse stock, and last-mile delivery milestones.',
    approach:
      'We design unified operations dashboards, dispatch management portals, and inventory tracking tools that centralize real-time logistics data.',
    solutions: [
      {
        title: 'Fleet & Dispatch Management Portals',
        desc: 'Centralized command consoles enabling dispatchers to manage vehicle schedules, route milestones, and driver assignments.',
      },
      {
        title: 'Warehouse Inventory Synchronization',
        desc: 'Real-time inventory logging, barcode scanning workflows, and automated stock alert systems for multi-hub distribution.',
      },
      {
        title: 'Customer Shipment Tracking',
        desc: 'Customer-facing tracking portals providing live milestone updates, delivery estimates, and delivery confirmation records.',
      },
    ],
    tech: [
      'React',
      'Next.js',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
      'Cloud Architecture',
    ],
  },
  retail: {
    name: 'Retail & E-Commerce',
    badge: 'Omnichannel Digital Storefronts',
    problem:
      'Modern retail requires lightning-fast digital storefronts, responsive product catalogs, and seamless multi-channel order management.',
    approach:
      'We engineer headless e-commerce architectures, custom inventory engines, and responsive digital storefronts optimized for conversion and speed.',
    solutions: [
      {
        title: 'Modern Headless Storefronts',
        desc: 'Performance-optimized online stores built with sub-second page loads, mobile-first navigation, and rich media product galleries.',
      },
      {
        title: 'Multi-Channel Inventory Engines',
        desc: 'Synchronized inventory systems preventing overselling across online channels, physical retail points, and third-party marketplaces.',
      },
      {
        title: 'Custom Admin & Order Fulfillment',
        desc: 'Operational management consoles for order processing, dispatch generation, customer communication, and refund management.',
      },
    ],
    tech: [
      'Next.js',
      'React',
      'TypeScript',
      'PostgreSQL',
      'Stripe / Razorpay',
      'Tailwind CSS',
    ],
  },
  proptech: {
    name: 'Real Estate & PropTech',
    badge: 'Listing Engines & Property Portals',
    problem:
      'Real estate companies and property managers need dynamic listing platforms, resident management tools, and automated lease coordination.',
    approach:
      'We build scalable property search engines, tenant management portals, and lead capture dashboards tailored to real estate businesses.',
    solutions: [
      {
        title: 'Property Listing & Search Portals',
        desc: 'Interactive search filters by location, pricing, property type, and amenities with integrated inquiry capture.',
      },
      {
        title: 'Tenant & Property Management Systems',
        desc: 'Resident portals for rent payment tracking, maintenance requests, and community announcements.',
      },
      {
        title: 'Agent CRM & Lead Routing',
        desc: 'Automated inquiry capture pipelines connecting prospective buyers and tenants with designated property agents.',
      },
    ],
    tech: [
      'Next.js',
      'React',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'Map APIs',
    ],
  },
  edtech: {
    name: 'Education & EdTech',
    badge: 'Interactive Learning & Student Portals',
    problem:
      'Educational institutions and course providers need engaging, scalable learning management platforms that handle course content, live workshops, and learner progress.',
    approach:
      'We build practical learning portals, student dashboards, and assessment workflows designed to maximize learner retention and ease administration.',
    solutions: [
      {
        title: 'Learning Management Portals (LMS)',
        desc: 'Structured curriculum players, lesson modules, resource downloads, and progress tracking for students.',
      },
      {
        title: 'Live Workshop & Cohort Management',
        desc: 'Cohort scheduling, registration management, batch announcements, and attendance logging for live educational programs.',
      },
      {
        title: 'Student Assessment & Certification',
        desc: 'Quiz modules, project submission portals, and automated digital certificate generation upon course completion.',
      },
    ],
    tech: [
      'Next.js',
      'React',
      'TypeScript',
      'PostgreSQL',
      'Node.js',
      'Video Integrations',
    ],
  },
  manufacturing: {
    name: 'Manufacturing & Industry 4.0',
    badge: 'Production Monitoring & Automation',
    problem:
      'Manufacturing facilities need unified digital consoles to monitor production cycles, track maintenance schedules, and reduce downtime.',
    approach:
      'We engineer production monitoring dashboards, maintenance ticketing systems, and operational workflow software for manufacturing units.',
    solutions: [
      {
        title: 'Production Line Dashboards',
        desc: 'Real-time overview of active work orders, unit output metrics, and shift reporting for facility supervisors.',
      },
      {
        title: 'Maintenance & Asset Tracking',
        desc: 'Preventative maintenance scheduling, machine status logging, and incident reporting to minimize unexpected equipment downtime.',
      },
      {
        title: 'Quality Assurance & Inspection Workflows',
        desc: 'Digital inspection checklists, defect logging, and batch verification records for compliance and quality control.',
      },
    ],
    tech: [
      'React',
      'Next.js',
      'Node.js',
      'PostgreSQL',
      'IoT Webhooks',
      'Docker',
    ],
  },
  energy: {
    name: 'Energy & Utilities',
    badge: 'Consumption Dashboards & Grid Analytics',
    problem:
      'Utility providers and renewable energy ventures face complex data reporting needs across usage metering, sustainability targets, and client billing.',
    approach:
      'We build telemetry visualization dashboards, customer energy usage portals, and sustainability tracking platforms.',
    solutions: [
      {
        title: 'Customer Usage & Billing Portals',
        desc: 'Clear, transparent consumption graphs, bill history, and automated invoice delivery for residential and commercial customers.',
      },
      {
        title: 'Facility Energy Dashboards',
        desc: 'Analytical views showing power generation, consumption benchmarks, and anomaly alerts across multiple facilities.',
      },
      {
        title: 'Sustainability & ESG Reporting Tools',
        desc: 'Automated data aggregation for carbon footprint estimation, renewable energy credits, and compliance audits.',
      },
    ],
    tech: [
      'Next.js',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'Data Visualization',
      'Cloud APIs',
    ],
  },
  legal: {
    name: 'Legal & Professional Services',
    badge: 'Secure Document Vaults & Client Portals',
    problem:
      'Law firms and professional consultancies handle confidential records requiring strict access controls, client document exchange, and matter tracking.',
    approach:
      'We engineer secure client collaboration vaults, encrypted file distribution portals, and structured case matter workflows.',
    solutions: [
      {
        title: 'Encrypted Client Document Portals',
        desc: 'Secure digital workspaces for confidential file sharing, signature requests, and client intake documentation.',
      },
      {
        title: 'Matter & Case Workflow Management',
        desc: 'Structured tracking of case milestones, key dates, assigned counsel, and client communication logs.',
      },
      {
        title: 'Time Tracking & Retainer Invoicing',
        desc: 'Billing consoles supporting hourly tracking, retainer disbursements, and itemized invoice delivery.',
      },
    ],
    tech: [
      'Next.js',
      'TypeScript',
      'PostgreSQL',
      'RBAC Security',
      'Encryption',
      'Node.js',
    ],
  },
  agtech: {
    name: 'Smart Agriculture & AgTech',
    badge: 'Farm Management & Field Analytics',
    problem:
      'Agribusinesses and farm operators require accessible digital tools to record crop cycles, track input costs, and monitor distribution channels.',
    approach:
      'We develop field management portals, seasonal crop logging tools, and supply coordination apps for modern agricultural businesses.',
    solutions: [
      {
        title: 'Crop Cycle & Field Activity Logs',
        desc: 'Digital recording of planting schedules, fertilization dates, irrigation routines, and harvest estimates.',
      },
      {
        title: 'Produce Supply & Distribution Tracking',
        desc: 'Inventory tracking from harvest to wholesale distribution, ensuring transparent supply chains and batch traceability.',
      },
      {
        title: 'Weather & Advisory Integration',
        desc: 'Localized meteorological alerts, crop advisory feeds, and seasonal guidance delivered through mobile-friendly web portals.',
      },
    ],
    tech: [
      'React',
      'Next.js',
      'Node.js',
      'PostgreSQL',
      'Mobile-First UI',
      'Weather APIs',
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = industriesDb[slug];
  if (!industry) return { title: 'Industries' };
  return {
    title: industry.name,
    description: `Software solutions by Orynez for ${industry.name}.`,
  };
}

export function generateStaticParams() {
  return Object.keys(industriesDb).map((slug) => ({
    slug: slug,
  }));
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = industriesDb[slug];

  if (!industry) {
    notFound();
  }

  const accent = ACCENTS[slug] ?? '#7c3aed';
  const slugs = Object.keys(industriesDb);
  const start = slugs.indexOf(slug);
  const related = [1, 2, 3].map((offset) => {
    const relatedSlug = slugs[(start + offset) % slugs.length];
    return { slug: relatedSlug, ...industriesDb[relatedSlug] };
  });
  const enquireHref = `/contact?type=Custom Software&industry=${encodeURIComponent(industry.name)}`;

  return (
    <div className="ix-wrap" style={accentVars(accent)}>
      <IxMotion />

      <IxHero
        center
        num="03"
        ghost="Sectors"
        accent={accent}
        image={{
          src: '/site/industries.webp',
          alt: 'Orynez solutions across industries',
          label: industry.badge,
        }}
        eyebrow={`Industries · ${industry.badge}`}
        title={
          <>
            {industry.name.split(' & ')[0]}
            {industry.name.includes(' & ') && (
              <>
                {' '}
                <span className="ix-outline">&amp;</span>{' '}
                <span className="ix-grad">{industry.name.split(' & ')[1]}</span>
              </>
            )}
          </>
        }
        sub={industry.problem}>
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <Link href={enquireHref} className="ix-btn ix-btn-primary">
            Enquire about {industry.name}{' '}
            <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <Link href="/industries" className="ix-btn ix-btn-ghost">
            <ArrowLeft size={16} strokeWidth={2.6} /> All Industries
          </Link>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {industry.tech.map((techItem) => (
            <span key={techItem} className="ix-chip" style={accentVars(accent)}>
              <span className="ix-dot" />
              {techItem}
            </span>
          ))}
        </div>
      </IxHero>

      <IxMarquee
        items={[
          ...industry.solutions.map((s) => ({ label: s.title, accent })),
          { label: industry.badge, accent: '#f97316' },
        ]}
      />

      {/* ---------- (01) Challenge & approach ---------- */}
      <section className="ix-section">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Engineering Strategy"
            title={
              <>
                The challenge, and{' '}
                <span className="ix-grad">our approach.</span>
              </>
            }
          />
          <div className="ix-grid-2">
            <article
              className="ix-card ix-reveal ix-d1"
              style={accentVars('#ea580c')}
              data-tilt>
              <span
                className="ix-tag"
                style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                The Challenge
              </span>
              <h3 className="ix-h3">What {industry.name} teams face</h3>
              <p style={{ margin: 0, fontSize: 15.5 }}>{industry.problem}</p>
            </article>
            <article
              className="ix-card ix-reveal ix-d2"
              style={accentVars(accent)}
              data-tilt>
              <span
                className="ix-tag"
                style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                Our Technical Approach
              </span>
              <h3 className="ix-h3">How we build for it</h3>
              <p style={{ margin: 0, fontSize: 15.5 }}>{industry.approach}</p>
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  flexWrap: 'wrap',
                  marginTop: 20,
                }}>
                {industry.tech.map((techItem) => (
                  <span key={techItem} className="ix-tag">
                    {techItem}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ---------- (02) Core solutions ---------- */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="02"
            label="Capabilities"
            title={
              <>
                Core solutions for{' '}
                <span className="ix-grad">{industry.name}.</span>
              </>
            }
            sub="Every domain has unique constraints and user expectations - these are the building blocks we shape around yours."
          />
          <div className="ix-grid-3">
            {industry.solutions.map((item, i) => (
              <article
                key={item.title}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(accent)}
                data-tilt>
                <span
                  aria-hidden="true"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), sans-serif',
                    fontSize: 44,
                    fontWeight: 700,
                    lineHeight: 1,
                    color: 'transparent',
                    WebkitTextStroke: `1.5px ${accent}66`,
                    marginBottom: 16,
                    display: 'block',
                  }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="ix-h3">{item.title}</h3>
                <p style={{ margin: 0 }}>{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (03) Related industries ---------- */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Keep Exploring"
            title={
              <>
                Related <span className="ix-outline">industries.</span>
              </>
            }
          />
          <div className="ix-rows ix-reveal">
            {related.map((item, i) => (
              <Link
                key={item.slug}
                href={`/industries/${item.slug}`}
                className="ix-row"
                style={accentVars(ACCENTS[item.slug] ?? '#7c3aed')}>
                <span className="ix-row-num">
                  ({String(i + 1).padStart(2, '0')})
                </span>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.badge}</p>
                </div>
                <span className="ix-row-price">
                  <strong
                    style={{
                      fontSize: 15,
                      color: ACCENTS[item.slug] ?? '#7c3aed',
                    }}>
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

      <IxCTA
        title={
          <>
            Build solutions for {industry.name}.{' '}
            <span style={{ color: '#fde68a' }}>Let&apos;s talk.</span>
          </>
        }
        sub="Reach out to discuss your project scope and receive a customised technical roadmap."
        primaryLabel={`Enquire about ${industry.name}`}
        primaryHref={enquireHref}
        secondaryLabel="Browse Other Industries"
        secondaryHref="/industries"
      />
    </div>
  );
}
