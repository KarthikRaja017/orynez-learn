import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Plus } from 'lucide-react';
import { PRODUCTS, productBySlug, type ProductInfo } from '@/site/products-data';

const accentVars = (p: ProductInfo) =>
  ({ '--px-accent': p.accent, '--px-accent2': p.accent2 }) as React.CSSProperties;

const enquireHref = (p: ProductInfo) =>
  `/contact?type=Product Inquiry&product=${encodeURIComponent(p.name)}`;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = productBySlug(slug);
  if (!product) return { title: 'Products' };
  return { title: product.name, description: product.tagline };
}

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = productBySlug(slug);
  if (!product) notFound();

  const related = PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 3);
  const [chipA, chipB] = [product.highlights[0], product.highlights[1]];
  const ChipIconA = product.features[0].icon;
  const ChipIconB = product.features[1].icon;

  return (
    <div className="px" style={accentVars(product)}>
      {/* ---------- Hero ---------- */}
      <section className="px-detail-hero">
        <div className="container">
          <Link href="/products" className="px-breadcrumb">
            <ArrowLeft size={15} strokeWidth={2.6} /> All Products
          </Link>
          <div className="px-detail-grid">
            <div>
              <div className="px-detail-badges reveal-up">
                <span className="px-badge px-badge-status">{product.status}</span>
                <span className="px-badge px-badge-tag">{product.tag}</span>
              </div>
              <h1 className="reveal-up stagger-1">{product.name}</h1>
              <p className="px-detail-tagline reveal-up stagger-2">{product.tagline}</p>
              <p className="px-detail-audience reveal-up stagger-2">{product.audience}</p>
              <div className="px-detail-ctas reveal-up stagger-3">
                {product.primaryCta ? (
                  <Link href={product.primaryCta.href} className="px-btn px-btn-primary">
                    {product.primaryCta.label} <ArrowRight size={16} strokeWidth={2.6} />
                  </Link>
                ) : (
                  <Link href={enquireHref(product)} className="px-btn px-btn-primary">
                    Enquire about {product.name} <ArrowRight size={16} strokeWidth={2.6} />
                  </Link>
                )}
                <a href="#pricing" className="px-btn px-btn-ghost-dark">
                  {product.pricing ? 'See Pricing' : 'Pricing & Access'}
                </a>
              </div>
              <ul className="px-detail-highlights reveal-up stagger-4">
                {product.highlights.map((h) => (
                  <li key={h}>
                    <Check size={17} strokeWidth={3} /> {h}
                  </li>
                ))}
              </ul>
            </div>

            <div className="px-detail-visual reveal-scale stagger-2">
              <div className="px-visual-frame">
                {product.image ? (
                  <img src={product.image} alt={`${product.name} — ${product.tag}`} />
                ) : (
                  <div className="px-media-monogram" aria-hidden="true">
                    <span className="px-mono-name">{product.name}</span>
                    <span className="px-mono-tag">{product.tag}</span>
                  </div>
                )}
              </div>
              <span className="px-visual-chip chip-a">
                <ChipIconA size={17} strokeWidth={2.4} /> {chipA}
              </span>
              <span className="px-visual-chip chip-b">
                <ChipIconB size={17} strokeWidth={2.4} /> {chipB}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Overview ---------- */}
      <section className="px-overview">
        <div className="container">
          <div className="px-overview-inner reveal-up">
            <span className="px-eyebrow on-light">Overview</span>
            <p>{product.overview}</p>
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="px-section">
        <div className="container">
          <div className="px-section-head reveal-up">
            <span className="px-eyebrow on-light">Features</span>
            <h2>{product.featuresHeading}</h2>
          </div>
          <div className="px-features-grid">
            {product.features.map((feature, i) => (
              <div key={feature.title} className={`px-feature reveal-up stagger-${(i % 3) + 1}`}>
                <div className="px-feature-icon">
                  <feature.icon size={25} strokeWidth={2.1} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="px-section white">
        <div className="container">
          <div className="px-section-head reveal-up">
            <span className="px-eyebrow on-light">How It Works</span>
            <h2>{product.stepsHeading}</h2>
          </div>
          <div className="px-steps">
            {product.steps.map((step, i) => (
              <div key={step.title} className={`px-step reveal-up stagger-${i + 1}`}>
                <div className="px-step-num">{i + 1}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Pricing ---------- */}
      <section className="px-section" id="pricing">
        <div className="container">
          <div className="px-section-head reveal-up">
            <span className="px-eyebrow on-light">Pricing</span>
            <h2>
              {product.pricing
                ? `Simple pricing for ${product.name}`
                : `Pricing for ${product.name}`}
            </h2>
            <p>
              {product.pricing
                ? 'Published plans, no surprises — pick the tier that fits today and grow into the next.'
                : 'Shared on enquiry, based on your scope, size and deployment needs — no rigid or arbitrary tiers.'}
            </p>
          </div>

          {product.pricing ? (
            <>
              <div className="px-pricing-grid">
                {product.pricing.map((tier, i) => (
                  <div
                    key={tier.plan}
                    className={`px-price-card ${tier.featured ? 'featured' : ''} reveal-up stagger-${i + 1}`}>
                    {tier.featured && <span className="px-price-flag">Most Popular</span>}
                    <span className="px-price-plan">{tier.plan}</span>
                    <div className="px-price-value">
                      {tier.price}
                      {tier.period && <span>{tier.period}</span>}
                    </div>
                    <p className="px-price-note">{tier.note}</p>
                    <ul className="px-checks">
                      {tier.points.map((point) => (
                        <li key={point}>
                          <span className="px-check">
                            <Check size={12} strokeWidth={3.2} />
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>
                    <div className="px-price-cta">
                      <Link
                        href={enquireHref(product)}
                        className={`px-btn ${tier.featured ? 'px-btn-primary' : 'px-btn-ghost-light'}`}>
                        {tier.price === 'Custom' ? 'Talk to Us' : `Start with ${tier.plan}`}
                        <ArrowRight size={16} strokeWidth={2.6} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              {product.pricingNote && (
                <p className="px-pricing-note reveal-up">{product.pricingNote}</p>
              )}
            </>
          ) : (
            <div className="px-enquiry-card reveal-up">
              <p>
                Tell us about your setup and we will come back with a clear, scoped quote for{' '}
                {product.name} — including what is included, what it costs, and how onboarding
                works.
              </p>
              <div className="px-enquiry-steps">
                <div className="px-enquiry-step">
                  <strong>1 · Discovery</strong>
                  <span>We understand your workflow, team size and requirements.</span>
                </div>
                <div className="px-enquiry-step">
                  <strong>2 · Clear proposal</strong>
                  <span>A milestone-driven quote tailored to your deployment.</span>
                </div>
                <div className="px-enquiry-step">
                  <strong>3 · Ongoing support</strong>
                  <span>Maintenance and engineering support scoped to your needs.</span>
                </div>
              </div>
              <Link href={enquireHref(product)} className="px-btn px-btn-primary">
                {product.primaryCta ? `Enquire about ${product.name}` : 'Request Pricing'}{' '}
                <ArrowRight size={16} strokeWidth={2.6} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="px-section white">
        <div className="container">
          <div className="px-section-head reveal-up">
            <span className="px-eyebrow on-light">FAQ</span>
            <h2>Questions about {product.name}</h2>
          </div>
          <div className="px-faq">
            {product.faqs.map((faq, i) => (
              <details key={faq.q} className="px-faq-item reveal-up" open={i === 0}>
                <summary>
                  {faq.q}
                  <span className="px-faq-plus">
                    <Plus size={16} strokeWidth={2.8} />
                  </span>
                </summary>
                <p className="px-faq-answer">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA + related ---------- */}
      <section className="px-section">
        <div className="container">
          <div className="px-cta reveal-scale">
            <h2>
              {product.primaryCta
                ? `Start learning with ${product.name}`
                : `Ready to see ${product.name} in action?`}
            </h2>
            <p>
              {product.audience} Talk to the Orynez team and we will walk you through{' '}
              {product.name} — features, pricing and how to get started.
            </p>
            <div className="px-cta-actions">
              {product.primaryCta ? (
                <Link href={product.primaryCta.href} className="px-btn px-btn-white">
                  {product.primaryCta.label} <ArrowRight size={16} strokeWidth={2.6} />
                </Link>
              ) : (
                <Link href={enquireHref(product)} className="px-btn px-btn-white">
                  Enquire about {product.name} <ArrowRight size={16} strokeWidth={2.6} />
                </Link>
              )}
              <Link href="/products" className="px-btn px-btn-ghost-dark">
                Explore All Products
              </Link>
            </div>
          </div>

          <div className="px-section-head reveal-up" style={{ marginTop: 88 }}>
            <span className="px-eyebrow on-light">More From Orynez</span>
            <h2>Explore other products</h2>
          </div>
          <div className="px-related-grid">
            {related.map((p, i) => (
              <Link
                key={p.slug}
                href={`/products/${p.slug}`}
                className={`px-related-card reveal-up stagger-${i + 1}`}
                style={accentVars(p)}>
                <span className="px-card-tag">{p.tag}</span>
                <h3>{p.name}</h3>
                <p>{p.headline}</p>
                <span className="px-related-link">
                  View Product <ArrowRight size={15} strokeWidth={2.6} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
