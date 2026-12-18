import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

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
    tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'WebRTC', 'Node.js', 'Docker'],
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
    tech: ['Next.js', 'PostgreSQL', 'Node.js', 'TypeScript', 'Tailwind CSS', 'Redis'],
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
    tech: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'REST APIs', 'Cloud Architecture'],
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
    tech: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Stripe / Razorpay', 'Tailwind CSS'],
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
    tech: ['Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Map APIs'],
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
    tech: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Node.js', 'Video Integrations'],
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
    tech: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'IoT Webhooks', 'Docker'],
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
    tech: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Data Visualization', 'Cloud APIs'],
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
    tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'RBAC Security', 'Encryption', 'Node.js'],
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
    tech: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'Mobile-First UI', 'Weather APIs'],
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
  const resolvedParams = await params;
  const industry = industriesDb[resolvedParams.slug];

  if (!industry) {
    notFound();
  }

  return (
    <>
      <section className="page-hero page-hero-dark">
        <div className="container">
          <Link
            href="/industries"
            className="caption"
            style={{
              color: 'rgba(255,255,255,0.6)',
              marginBottom: '32px',
              display: 'inline-block',
            }}>
            &larr; Back to Industries
          </Link>
          <div>
            <span
              className="eyebrow"
              style={{
                color: '#C084FC',
                background: 'rgba(124, 58, 237, 0.25)',
                padding: '4px 12px',
                borderRadius: '100px',
                display: 'inline-block',
                marginBottom: '16px',
              }}>
              {industry.badge}
            </span>
          </div>
          <h1 className="fade-up" style={{ color: '#FFFFFF' }}>
            {industry.name}
          </h1>
          <p
            className="page-hero-subtext fade-up"
            style={{
              color: 'rgba(255,255,255,0.75)',
              transitionDelay: '100ms',
              maxWidth: '820px',
            }}>
            {industry.problem}
          </p>
        </div>
      </section>

      <section className="section" style={{ backgroundColor: '#F8FAFC' }}>
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'start', gap: '48px' }}>
            <div className="fade-up">
              <span className="eyebrow">ENGINEERING STRATEGY</span>
              <h2 style={{ fontSize: '32px', fontWeight: 800, marginTop: '8px' }}>
                Our Technical Approach
              </h2>
              <p
                style={{
                  marginTop: '20px',
                  fontSize: '16px',
                  lineHeight: '1.7',
                  color: '#475569',
                }}>
                {industry.approach}
              </p>

              <h4
                style={{
                  margin: '40px 0 16px',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: '#0F172A',
                }}>
                Target Technologies & Standards
              </h4>
              <div className="tags" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {industry.tech.map((techItem: string) => (
                  <span
                    key={techItem}
                    className="tag"
                    style={{
                      padding: '6px 14px',
                      borderRadius: '8px',
                      background: '#EDE9FE',
                      color: '#6D28D9',
                      fontSize: '13px',
                      fontWeight: 600,
                    }}>
                    {techItem}
                  </span>
                ))}
              </div>
            </div>

            <div className="fade-up" style={{ transitionDelay: '100ms' }}>
              <span className="eyebrow">CAPABILITIES</span>
              <h2 style={{ fontSize: '32px', fontWeight: 800, marginTop: '8px' }}>
                Core Solutions
              </h2>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                  marginTop: '20px',
                }}>
                {industry.solutions.map((item, idx: number) => (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      padding: '24px',
                      borderRadius: '16px',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)',
                    }}>
                    <h4
                      style={{
                        color: '#7C3AED',
                        fontSize: '18px',
                        fontWeight: 700,
                        marginBottom: '8px',
                      }}>
                      {item.title}
                    </h4>
                    <p
                      style={{
                        margin: 0,
                        color: '#64748B',
                        fontSize: '14px',
                        lineHeight: '1.6',
                      }}>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ENQUIRY CTA SECTION */}
      <section
        className="section"
        style={{
          textAlign: 'center',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid #E2E8F0',
          padding: '80px 24px',
        }}>
        <div className="container fade-up" style={{ maxWidth: '720px', margin: '0 auto' }}>
          <span className="eyebrow">CUSTOM ENGAGEMENT</span>
          <h2 style={{ fontSize: '32px', fontWeight: 800, marginTop: '8px' }}>
            Build Solutions for {industry.name}
          </h2>
          <p
            style={{
              margin: '20px auto 36px',
              color: '#64748B',
              fontSize: '16px',
              lineHeight: '1.6',
            }}>
            Every domain has unique architectural constraints and user expectations. Reach
            out to discuss your project scope and receive a customized technical roadmap.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href={`/contact?type=Custom Software&industry=${encodeURIComponent(industry.name)}`}
              className="btn btn-primary"
              style={{ padding: '14px 28px', fontSize: '15px' }}>
              Enquire about {industry.name} Solutions &rarr;
            </Link>
            <Link
              href="/industries"
              className="btn btn-secondary"
              style={{ padding: '14px 24px', fontSize: '15px' }}>
              Browse Other Industries
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
