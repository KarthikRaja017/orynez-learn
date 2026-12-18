import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface ProductInfo {
  name: string;
  tagline: string;
  tag: string;
  statusBadge: string;
  overview: string;
  features: { title: string; desc: string }[];
  /** Real published pricing only; omit for pricing-on-enquiry products. */
  pricing?: { plan: string; price: string; note: string }[];
  pricingNote?: string;
  primaryCta?: { label: string; href: string };
}

// Database of Orynez Products
const productsDb: Record<string, ProductInfo> = {
  nahiq: {
    name: 'NahiQ',
    tagline: 'Skip the Queue. Live More. Pickup-first restaurant ordering for India.',
    tag: 'Restaurant Ordering Platform',
    statusBadge: 'Launching Soon',
    overview:
      'NahiQ is a pickup-first restaurant discovery and advance-ordering platform: customers order ahead and pick up — no delivery logistics. One backend powers the customer mobile app, the restaurant management app, the super-admin app and the marketing website. It is free for customers; restaurants subscribe, with no per-order commission at launch.',
    features: [
      {
        title: 'Advance Ordering, Zero Queue',
        desc: 'Customers browse nearby restaurants, order in advance and pick up when ready — restaurants receive structured orders instead of phone chaos.',
      },
      {
        title: 'UPI & Online Payments',
        desc: 'Customers pay online via UPI and cards; restaurants receive weekly settlements with a transparent ledger.',
      },
      {
        title: 'Restaurant Management',
        desc: 'Menu, orders, timings and subscription management in a dedicated restaurant partner app, with super-admin oversight.',
      },
    ],
    pricing: [
      { plan: 'Starter', price: '\u20B9299/month', note: 'Annual \u20B92,990' },
      { plan: 'Growth', price: '\u20B9599/month', note: 'Annual \u20B95,990' },
      { plan: 'Pro', price: '\u20B9999/month', note: 'Annual \u20B99,990' },
    ],
    pricingNote:
      'Founding 50 restaurants get launch founding terms — enquire to reserve a founding slot. No per-order commission at launch.',
  },
  'orynez-learn': {
    name: 'Orynez Learn',
    tagline: 'Learn. Grow. Achieve. Practical tech education by Orynez.',
    tag: 'Learning Management System',
    statusBadge: 'Live Platform',
    overview:
      'Orynez Learn is our learning management system: expert-led video courses organised into guided chapters, with quizzes, progress tracking, notes, notifications and verified certificates. The Python Programming complete beginner course (10 chapters, 80 lessons) is in the catalogue now.',
    features: [
      {
        title: 'Guided Video Courses',
        desc: 'Courses are organised into chapters and episodes with progress tracking, so learners always know where they are.',
      },
      {
        title: 'Quizzes & Certificates',
        desc: 'Assessments check understanding chapter by chapter, and completed courses earn verifiable certificates.',
      },
      {
        title: 'Student & Admin Portals',
        desc: 'Students get a dashboard, my-courses, notes and notifications; admins manage content, enrollments and reports.',
      },
    ],
    primaryCta: { label: 'Explore Orynez Learn \u2192', href: '/learn' },
  },
  rivaa: {
    name: 'Rivaa',
    tagline: 'Salon & beauty business management platform.',
    tag: 'Flagship Product',
    statusBadge: 'In Development / Early Access',
    overview:
      'Rivaa is a management platform for salons and beauty businesses, in active development at Orynez. Detailed product specifications, feature documentation, and release schedules are available upon direct enquiry.',
    features: [
      {
        title: 'Modern Architecture',
        desc: 'Engineered with scalable modern frameworks designed for performance and reliability.',
      },
      {
        title: 'Enterprise Workflow Ready',
        desc: 'Built to seamlessly integrate into existing business processes and digital pipelines.',
      },
      {
        title: 'Roadmap & Custom Deployments',
        desc: 'Product roadmap and dedicated deployment options tailored to organizational needs.',
      },
    ],
  },
  'orynez-daily': {
    name: 'Orynez Daily',
    tagline: 'Subscription ordering for vegetables and daily essentials.',
    tag: 'Productivity Platform',
    statusBadge: 'In Development / Early Access',
    overview:
      'Orynez Daily is a subscription-based daily ordering platform for vegetables and essentials, built with tenant-isolated business operations. Comprehensive feature breakdowns and pilot access are provided upon request.',
    features: [
      {
        title: 'Workflow Simplification',
        desc: 'Designed to reduce daily administrative overhead and centralize team operations.',
      },
      {
        title: 'Connected Operations',
        desc: 'Brings daily tasks, communication checkpoints, and milestones into one coordinated environment.',
      },
      {
        title: 'Custom Scoping',
        desc: 'Flexible configuration to match distinct team workflows and requirements.',
      },
    ],
  },
  unifloq: {
    name: 'Unifloq',
    tagline: 'Unified business operations and workforce management.',
    tag: 'All-in-One Platform',
    statusBadge: 'Active Platform',
    overview:
      'Consolidates internal company operations into a single environment covering employee records, payroll, project timelines, and team communication.',
    features: [
      {
        title: 'Employee & HR Records',
        desc: 'Centralized directory for employee profiles, attendance, leave requests, and onboarding records.',
      },
      {
        title: 'Project Coordination',
        desc: 'Integrated boards, milestone tracking, and task allocation for technical and operations teams.',
      },
      {
        title: 'Direct Communication',
        desc: 'Organized channels and direct messaging designed for team alignment.',
      },
    ],
  },
  trivon: {
    name: 'Trivon',
    tagline: 'Digital management platform for modern living & accommodations.',
    tag: 'Accommodation Management',
    statusBadge: 'Active Platform',
    overview:
      'Smart PG management platform for India: QR meal tokens, billing, SOS, resident experience, staff/payroll and multi-PG operations in one system.',
    pricing: [
      { plan: 'Starter', price: '\u20B91,499/month', note: 'For single PGs getting started' },
      { plan: 'Professional', price: '\u20B93,499/month', note: 'For growing and multi-PG operations' },
      { plan: 'Enterprise', price: 'Custom', note: 'Tailored deployment and support' },
    ],
    features: [
      {
        title: 'Resident Experience',
        desc: 'Streamlined check-in, maintenance ticketing, and resident notices in one portal.',
      },
      {
        title: 'Billing & Accounting',
        desc: 'Automated monthly invoicing, payment status monitoring, and financial logging.',
      },
      {
        title: 'Facility Operations',
        desc: 'Facility inventory, vendor coordination, and maintenance scheduling.',
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = productsDb[slug];
  if (!product) return { title: 'Products' };
  return { title: product.name, description: product.tagline };
}

export function generateStaticParams() {
  return Object.keys(productsDb).map((slug) => ({
    slug: slug,
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const product = productsDb[resolvedParams.slug];

  if (!product) {
    notFound();
  }

  return (
    <>
      <section className="product-hero">
        <div className="container">
          <Link
            href="/products"
            className="caption"
            style={{
              color: 'rgba(255,255,255,0.6)',
              marginBottom: '32px',
              display: 'inline-block',
            }}>
            &larr; Back to Products
          </Link>
          <div style={{ textAlign: 'center' }}>
            <span
              className="eyebrow"
              style={{
                color: '#C084FC',
                background: 'rgba(124, 58, 237, 0.25)',
                padding: '4px 14px',
                borderRadius: '100px',
                display: 'inline-block',
                marginBottom: '16px',
              }}>
              {product.statusBadge}
            </span>
          </div>
          <h1 className="fade-up" style={{ color: '#FFFFFF', textAlign: 'center' }}>
            {product.name}
          </h1>
          <p
            className="page-hero-subtext fade-up"
            style={{
              color: 'rgba(255,255,255,0.75)',
              margin: '0 auto',
              textAlign: 'center',
              maxWidth: '720px',
              transitionDelay: '100ms',
            }}>
            {product.tagline}
          </p>

          <div
            className="product-hero-mockup fade-up"
            style={{
              transitionDelay: '200ms',
              marginTop: '40px',
              padding: '60px 20px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              textAlign: 'center',
            }}>
            <span
              style={{
                fontSize: '40px',
                opacity: 0.25,
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '0.08em',
              }}>
              {product.name.toUpperCase()}
            </span>
            <p
              style={{
                color: 'rgba(255,255,255,0.6)',
                fontSize: '14px',
                marginTop: '12px',
                marginBottom: 0,
              }}>
              {product.overview}
            </p>
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES */}
      <section className="section" style={{ backgroundColor: '#F8FAFC' }}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: '60px' }}>
            <span className="eyebrow fade-up">ARCHITECTURE & CAPABILITIES</span>
            <h2 className="fade-up" style={{ fontSize: '32px', fontWeight: 800 }}>
              Product Highlights
            </h2>
            <p
              className="fade-up"
              style={{ color: '#64748B', maxWidth: '640px', margin: '12px auto 0' }}>
              Built with engineering rigor to satisfy modern operational and scalability standards.
            </p>
          </div>

          <div className="grid-3" style={{ gap: '24px' }}>
            {product.features.map((feature, idx: number) => (
              <div
                key={idx}
                className="card fade-up"
                style={{
                  transitionDelay: `${idx * 100}ms`,
                  background: '#FFFFFF',
                  padding: '32px 24px',
                  borderRadius: '16px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)',
                }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    background: '#EDE9FE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#7C3AED',
                    fontWeight: 800,
                    marginBottom: '18px',
                  }}>
                  0{idx + 1}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '10px', color: '#0F172A' }}>
                  {feature.title}
                </h3>
                <p style={{ margin: 0, color: '#64748B', fontSize: '14px', lineHeight: '1.6' }}>
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING & DEPLOYMENT MODEL */}
      <section className="section" style={{ backgroundColor: '#FFFFFF', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '780px', margin: '0 auto' }}>
          <div style={{ marginBottom: '32px' }}>
            <span className="eyebrow fade-up">{product.pricing ? 'PRICING' : 'CUSTOM QUOTE MODEL'}</span>
            <h2 className="fade-up" style={{ fontSize: '32px', fontWeight: 800, marginTop: '8px' }}>
              Pricing & Deployment
            </h2>
            {product.pricing ? (
              <>
                <div className="grid-3" style={{ gap: '20px', marginTop: '32px', textAlign: 'left' }}>
                  {product.pricing.map((tier) => (
                    <div key={tier.plan} style={{ padding: '28px 24px', borderRadius: '16px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                      <div style={{ fontSize: '13px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7C3AED' }}>{tier.plan}</div>
                      <div style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', margin: '8px 0 4px' }}>{tier.price}</div>
                      <div style={{ fontSize: '14px', color: '#64748B' }}>{tier.note}</div>
                    </div>
                  ))}
                </div>
                {product.pricingNote && (
                  <p className="fade-up" style={{ color: '#64748B', fontSize: '15px', lineHeight: '1.7', marginTop: '24px' }}>
                    {product.pricingNote}
                  </p>
                )}
              </>
            ) : (
              <p className="fade-up" style={{ color: '#64748B', fontSize: '16px', lineHeight: '1.7', marginTop: '16px' }}>
                Pricing for {product.name} is shared on enquiry, based on your scope, user volume and
                deployment needs — no rigid or arbitrary tiers.
              </p>
            )}
          </div>

          <div
            style={{
              padding: '36px',
              borderRadius: '20px',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              textAlign: 'left',
              marginBottom: '40px',
            }}>
            <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', marginBottom: '12px' }}>
              How engagement works:
            </h4>
            <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', fontSize: '15px', lineHeight: '1.8' }}>
              <li><strong>Discovery & Scoping:</strong> We understand your workflow requirements, technical specs, and team size.</li>
              <li><strong>Custom Proposal:</strong> You receive a clear, milestone-driven quote tailored to your exact deployment needs.</li>
              <li><strong>Ongoing Maintenance:</strong> Ongoing maintenance and engineering support, scoped to your deployment.</li>
            </ul>
          </div>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {product.primaryCta ? (
              <Link
                href={product.primaryCta.href}
                className="btn btn-primary"
                style={{ padding: '14px 32px', fontSize: '15px' }}>
                {product.primaryCta.label}
              </Link>
            ) : (
              <Link
                href={`/contact?type=Product Inquiry&product=${encodeURIComponent(product.name)}`}
                className="btn btn-primary"
                style={{ padding: '14px 32px', fontSize: '15px' }}>
                Enquire about {product.name} &rarr;
              </Link>
            )}
            <Link
              href="/products"
              className="btn btn-secondary"
              style={{ padding: '14px 24px', fontSize: '15px' }}>
              Back to Products
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
