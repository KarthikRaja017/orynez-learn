'use client';

import React from 'react';
import Link from 'next/link';
import HeroBackground from '@/site/components/HeroBackground';

export default function ProductsPage() {
  const products = [
    {
      slug: 'nahiq',
      name: 'NahiQ',
      tag: 'Restaurant Ordering Platform',
      headline: 'Skip the Queue. Live More.',
      description:
        'Pickup-first restaurant discovery and advance ordering for India — customers order ahead and pick up, restaurants get orders without delivery logistics. Free for customers; restaurant subscriptions from \u20B9299/month, no per-order commission at launch.',
      features: [
        'Customer app, restaurant management app and super-admin on one platform',
        'Advance ordering with UPI / online payments',
        'Starter \u20B9299/mo \u00B7 Growth \u20B9599/mo \u00B7 Pro \u20B9999/mo',
      ],
      image: '/site/apps.webp',
    },
    {
      slug: 'orynez-learn',
      name: 'Orynez Learn',
      tag: 'Learning Management System',
      headline: 'Learn. Grow. Achieve.',
      description:
        'Our learning platform — expert-led video courses organised into guided chapters, with quizzes, progress tracking and verified certificates. Python Programming (complete beginner course) is live in the catalogue.',
      features: [
        'Video courses with guided chapters and episode progress',
        'Quizzes, notes, notifications and verified certificates',
        'Student, admin and super-admin portals',
      ],
      image: '/site/learn.webp',
    },
    {
      slug: 'rivaa',
      name: 'Rivaa',
      tag: 'Flagship Digital Product',
      headline: 'Salon & beauty business management, reimagined.',
      description:
        'Management platform for salons and beauty businesses, currently in active development. Detailed specifications, early access availability, and roadmap details are available upon inquiry.',
      features: [
        'Architecture and core systems currently in development',
        'Engineered for modern business workflows and scalability',
        'Tailored deployment models and integration options',
      ],
      image: '',
    },
    {
      slug: 'orynez-daily',
      name: 'Orynez Daily',
      tag: 'Productivity Platform',
      headline: 'Subscription ordering for everyday essentials.',
      description:
        'Subscription-based daily ordering platform for vegetables and essentials, with tenant-isolated business operations. Product details and pilot access available upon inquiry.',
      features: [
        'Recurring subscription orders for households',
        'Business / tenant isolation for partner stores',
        'Full feature details and pilot access on request',
      ],
      image: '',
    },
    {
      slug: 'unifloq',
      name: 'Unifloq',
      tag: 'All-in-One Platform',
      headline: 'Consolidate your business operations.',
      description:
        'An internal company application that consolidates core business operations into a single, unified platform.',
      features: [
        'Employee Management - HR records, onboarding, attendance, leave',
        'Payslip Management - Salary processing, payslips, tax, reports',
        'Project Management - Tasks, timelines, boards, deadlines',
        'Team Chat - Channels, DMs, file sharing',
      ],
      image: '/site/proj-01.webp',
    },
    {
      slug: 'trivon',
      name: 'Trivon',
      tag: 'Smart PG Management',
      headline: 'Digital management for modern living.',
      description:
        'Smart PG management platform for India — QR meal tokens, billing, resident experience, staff and multi-PG operations. Starter \u20B91,499/month, Professional \u20B93,499/month.',
      features: [
        'Smart Food Management',
        'Financials & Automated Billing',
        'Operations & Maintenance',
        'Resident Experience & Community',
      ],
      image: '/site/proj-02.webp',
    },
  ];

  return (
    <>
      <section className="page-hero">
        <HeroBackground />
        <div className="hero-overlay"></div>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <span className="eyebrow reveal-up">Our Products</span>
            <h1 className="reveal-up stagger-1">
              Software we built. Products you'll love.
            </h1>
            <p
              className="page-hero-subtext reveal-up stagger-2"
              style={{ margin: '0 auto' }}>
              Beyond client work, Orynez builds its own suite of tools—designed
              to solve real problems for real teams.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-offwhite hero-next">
        <div className="container">
          <div className="products-list">
            {products.map((product, idx) => (
              <div
                key={product.slug}
                className={`product-list-card ${idx % 2 === 0 ? 'reveal-left' : 'reveal-right'} ${idx % 2 === 1 ? 'reverse' : ''}`}>
                <div className="product-list-content">
                  <span className="tag-accent">{product.tag}</span>
                  <h2>{product.name}</h2>
                  <h3 className="product-headline">{product.headline}</h3>
                  <p className="product-desc">{product.description}</p>

                  <ul className="product-features">
                    {product.features.map((feature, i) => (
                      <li key={i} className={`reveal-up stagger-${i + 1}`}>
                        <span className="feature-dot"></span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginTop: '32px', flexWrap: 'wrap' }}>
                    <Link
                      href={`/products/${product.slug}`}
                      className="btn btn-primary reveal-up stagger-5">
                      View Product Details &rarr;
                    </Link>
                    <Link
                      href={`/contact?type=Product Inquiry&product=${encodeURIComponent(product.name)}`}
                      className="btn btn-secondary reveal-up stagger-5">
                      Enquire
                    </Link>
                  </div>
                </div>
                <div className="product-list-image reveal-scale">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  ) : (
                    <div className="artwork-placeholder" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(168, 85, 247, 0.05) 100%)', borderRadius: '16px', border: '1px dashed #CBD5E1', minHeight: '260px' }}>
                      <span style={{ fontSize: '32px', fontWeight: 800, color: '#7C3AED', opacity: 0.7 }}>
                        {product.name}
                      </span>
                      <span style={{ fontSize: '13px', color: '#94A3B8', marginTop: '8px', fontWeight: 600 }}>
                        In Active Development
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
