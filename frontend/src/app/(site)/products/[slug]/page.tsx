import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  PRODUCTS,
  productBySlug,
  type ProductInfo,
} from '@/site/products-data';
import {
  IxCTA,
  IxFaq,
  IxFrame,
  IxHead,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';

const accentVars = (p: ProductInfo) =>
  ({
    '--ix-accent': p.accent,
    '--ix-soft': `${p.accent}14`,
  }) as React.CSSProperties;

const enquireHref = (p: ProductInfo) =>
  `/contact?type=Product Inquiry&product=${encodeURIComponent(p.name)}`;

/** Images cleared for the industrial pages (learn.webp / digital.webp excluded). */
const productImage = (p: ProductInfo) =>
  p.image &&
  !p.image.includes('learn.webp') &&
  !p.image.includes('digital.webp')
    ? p.image
    : undefined;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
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
  const image = productImage(product);
  const [chipA, chipB] = [product.highlights[0], product.highlights[1]];

  return (
    <div className="ix-wrap" style={accentVars(product)}>
      <IxMotion />

      {/* ---------- Hero: shared pattern ---------- */}
      <IxHero
        num={String(
          PRODUCTS.findIndex((p) => p.slug === product.slug) + 1,
        ).padStart(2, '0')}
        ghost={product.name}
        accent={product.accent}
        eyebrow={`${product.status} · ${product.tag}`}
        top={
          <Link
            href="/products"
            className="ix-link"
            style={{ marginBottom: 26 }}>
            <ArrowLeft size={15} strokeWidth={2.6} /> All Products
          </Link>
        }
        title={
          <>
            {product.name}
            <br />
            <span
              style={{
                background: `linear-gradient(92deg, ${product.accent}, ${product.accent2})`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                fontStyle: 'italic',
                paddingRight: '.09em',
              }}>
              {product.headline}
            </span>
          </>
        }
        sub={product.tagline}
        visual={
          image ? (
            <IxFrame
              src={image}
              alt={`${product.name} - ${product.tag}`}
              label={`${product.name} · ${product.tag}`}
              chips={[
                { title: chipA, style: { left: -18, top: 64 } },
                {
                  title: chipB,
                  style: { right: -14, bottom: 56, animationDelay: '1.4s' },
                },
              ]}
            />
          ) : (
            <div style={{ position: 'relative' }}>
              <div
                className="ix-frame"
                data-tilt
                style={{
                  minHeight: 520,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  textAlign: 'center',
                  padding: '48px 36px',
                  background: `linear-gradient(140deg, ${product.accent}14, #ffffff 55%, ${product.accent2}1f)`,
                }}>
                <span
                  aria-hidden="true"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), sans-serif',
                    fontSize: 'clamp(52px, 7vw, 84px)',
                    fontWeight: 700,
                    letterSpacing: '-.03em',
                    lineHeight: 1.02,
                    background: `linear-gradient(92deg, ${product.accent}, ${product.accent2})`,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}>
                  {product.name}
                </span>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: 800,
                    letterSpacing: '.16em',
                    textTransform: 'uppercase',
                    color: '#57536e',
                  }}>
                  {product.tag}
                </span>
                <span className="ix-tag">{product.status}</span>
              </div>
              <div className="ix-float-chip" style={{ left: -18, top: 64 }}>
                <span>{chipA}</span>
              </div>
              <div
                className="ix-float-chip"
                style={{ right: -14, bottom: 56, animationDelay: '1.4s' }}>
                <span>{chipB}</span>
              </div>
            </div>
          )
        }>
        <p
          className="ix-reveal ix-d2"
          style={{
            marginTop: 16,
            fontSize: 15,
            fontWeight: 700,
            color: '#35314f',
          }}>
          {product.audience}
        </p>
        <div className="ix-cta-row ix-reveal ix-d3">
          {product.primaryCta ? (
            <Link
              href={product.primaryCta.href}
              className="ix-btn ix-btn-primary">
              {product.primaryCta.label}{' '}
              <ArrowRight size={16} strokeWidth={2.6} />
            </Link>
          ) : (
            <Link href={enquireHref(product)} className="ix-btn ix-btn-primary">
              Enquire about {product.name}{' '}
              <ArrowRight size={16} strokeWidth={2.6} />
            </Link>
          )}
          <a href="#pricing" className="ix-btn ix-btn-ghost">
            {product.pricing ? 'See Pricing' : 'Pricing & Access'}
          </a>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {product.highlights.map((h) => (
            <span key={h} className="ix-chip">
              <Check
                size={15}
                strokeWidth={3}
                style={{ color: product.accent }}
              />
              {h}
            </span>
          ))}
        </div>
      </IxHero>

      <IxMarquee
        items={[
          { label: product.name, accent: product.accent },
          ...product.highlights.map((h) => ({
            label: h,
            accent: product.accent2,
          })),
          { label: product.tag, accent: product.accent },
        ]}
      />

      {/* ---------- Overview ---------- */}
      <section className="ix-section-sm ix-white">
        <div className="ix-container">
          <div className="ix-reveal" style={{ maxWidth: 880 }}>
            <span className="ix-secnum">Overview</span>
            <p
              style={{
                fontFamily: 'var(--font-space-grotesk), sans-serif',
                fontSize: 'clamp(21px, 2.6vw, 28px)',
                lineHeight: 1.5,
                fontWeight: 500,
                color: '#2c2747',
                margin: '20px 0 0',
              }}>
              {product.overview}
            </p>
          </div>
        </div>
      </section>

      {/* ---------- (01) Features ---------- */}
      <section className="ix-section">
        <div className="ix-container">
          <IxHead num="01" label="Features" title={product.featuresHeading} />
          <div className="ix-grid-3">
            {product.features.map((feature, i) => (
              <article
                key={feature.title}
                className={`ix-card ix-reveal ix-d${(i % 3) + 1}`}
                data-tilt>
                <div className="ix-icon">
                  <feature.icon size={25} strokeWidth={2.1} />
                </div>
                <h3 className="ix-h3">{feature.title}</h3>
                <p style={{ margin: 0 }}>{feature.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (02) How it works ---------- */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead num="02" label="How It Works" title={product.stepsHeading} />
          <div className="ix-steps">
            {product.steps.map((step, i) => (
              <div
                key={step.title}
                className={`ix-step ix-reveal ix-d${i + 1}`}>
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

      {/* ---------- (03) Pricing ---------- */}
      <section className="ix-section ix-tint" id="pricing">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Pricing"
            center
            title={
              product.pricing ? (
                <>
                  Simple pricing for{' '}
                  <span className="ix-grad">{product.name}</span>
                </>
              ) : (
                <>
                  Pricing for <span className="ix-grad">{product.name}</span>
                </>
              )
            }
            sub={
              product.pricing
                ? 'Published plans, no surprises - pick the tier that fits today and grow into the next.'
                : 'Shared on enquiry, based on your scope, size and deployment needs - no rigid or arbitrary tiers.'
            }
          />

          {product.pricing ? (
            <>
              <div className="ix-pricing">
                {product.pricing.map((tier, i) => (
                  <article
                    key={tier.plan}
                    className={`ix-plan ix-reveal ix-d${i + 1}${tier.featured ? ' ix-featured' : ''}`}>
                    {tier.featured && (
                      <span className="ix-plan-badge">Most Popular</span>
                    )}
                    <span
                      className="ix-tag"
                      style={
                        tier.featured
                          ? {
                              alignSelf: 'flex-start',
                              background: 'rgba(255,255,255,.16)',
                              color: '#fff',
                            }
                          : { alignSelf: 'flex-start' }
                      }>
                      {tier.plan}
                    </span>
                    <div className="ix-plan-price">
                      <strong>{tier.price}</strong>
                      {tier.period && <span>{tier.period}</span>}
                    </div>
                    <p
                      style={{
                        margin: '0 0 22px',
                        fontSize: 14.5,
                        fontWeight: 600,
                      }}>
                      {tier.note}
                    </p>
                    <ul className="ix-checks" style={{ marginBottom: 28 }}>
                      {tier.points.map((point) => (
                        <li key={point}>
                          <Check
                            size={16}
                            strokeWidth={3}
                            style={{
                              color: tier.featured ? '#fdba74' : product.accent,
                            }}
                          />
                          {point}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={enquireHref(product)}
                      className={`ix-btn ${tier.featured ? 'ix-btn-light' : 'ix-btn-ghost'}`}
                      style={{ marginTop: 'auto', justifyContent: 'center' }}>
                      {tier.price === 'Custom'
                        ? 'Talk to Us'
                        : `Start with ${tier.plan}`}
                      <ArrowRight size={16} strokeWidth={2.6} />
                    </Link>
                  </article>
                ))}
              </div>
              {product.pricingNote && (
                <p
                  className="ix-reveal"
                  style={{
                    textAlign: 'center',
                    maxWidth: 760,
                    margin: '36px auto 0',
                    fontSize: 15,
                    lineHeight: 1.7,
                    color: '#57536e',
                    fontWeight: 600,
                  }}>
                  {product.pricingNote}
                </p>
              )}
            </>
          ) : (
            <div
              className="ix-card ix-reveal"
              style={{ maxWidth: 960, margin: '0 auto', padding: 44 }}>
              <p
                style={{
                  fontSize: 16.5,
                  lineHeight: 1.72,
                  color: '#44405e',
                  margin: '0 0 30px',
                }}>
                Tell us about your setup and we will come back with a clear,
                scoped quote for {product.name} - including what is included,
                what it costs, and how onboarding works.
              </p>
              <div className="ix-grid-3" style={{ gap: 20, marginBottom: 34 }}>
                {[
                  [
                    '1 · Discovery',
                    'We understand your workflow, team size and requirements.',
                  ],
                  [
                    '2 · Clear proposal',
                    'A milestone-driven quote tailored to your deployment.',
                  ],
                  [
                    '3 · Ongoing support',
                    'Maintenance and engineering support scoped to your needs.',
                  ],
                ].map(([title, desc]) => (
                  <div
                    key={title}
                    style={{
                      background: `${product.accent}0d`,
                      border: `1px solid ${product.accent}26`,
                      borderRadius: 18,
                      padding: '20px 22px',
                    }}>
                    <strong
                      style={{
                        display: 'block',
                        fontFamily: 'var(--font-space-grotesk), sans-serif',
                        fontSize: 16,
                        color: '#17132b',
                        marginBottom: 7,
                      }}>
                      {title}
                    </strong>
                    <span
                      style={{
                        fontSize: 14,
                        lineHeight: 1.6,
                        color: '#57536e',
                      }}>
                      {desc}
                    </span>
                  </div>
                ))}
              </div>
              <div>
                <Link
                  href={enquireHref(product)}
                  className="ix-btn ix-btn-primary">
                  {product.primaryCta
                    ? `Enquire about ${product.name}`
                    : 'Request Pricing'}{' '}
                  <ArrowRight size={16} strokeWidth={2.6} />
                </Link>
              </div>
            </div>
          )}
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
                Questions about <span className="ix-grad">{product.name}</span>
              </>
            }
          />
          <IxFaq items={product.faqs} />
        </div>
      </section>

      {/* ---------- (05) Related ---------- */}
      <section className="ix-section">
        <div className="ix-container">
          <IxHead
            num="05"
            label="More From Orynez"
            title="Explore other products"
          />
          <div className="ix-grid-3">
            {related.map((p, i) => (
              <Link
                key={p.slug}
                href={`/products/${p.slug}`}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(p)}
                data-tilt>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                  {p.tag}
                </span>
                <h3 className="ix-h3" style={{ fontSize: 25 }}>
                  {p.name}
                </h3>
                <p className="ix-grow">{p.headline}</p>
                <span className="ix-link">
                  View Product <ArrowRight size={15} strokeWidth={2.6} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <IxCTA
        title={
          product.primaryCta ? (
            <>
              Start learning with{' '}
              <span style={{ color: '#fdba74' }}>{product.name}</span>
            </>
          ) : (
            <>
              Ready to see{' '}
              <span style={{ color: '#fdba74' }}>{product.name}</span> in
              action?
            </>
          )
        }
        sub={`${product.audience} Talk to the Orynez team and we will walk you through ${product.name} - features, pricing and how to get started.`}
        primaryLabel={
          product.primaryCta
            ? product.primaryCta.label
            : `Enquire about ${product.name}`
        }
        primaryHref={
          product.primaryCta ? product.primaryCta.href : enquireHref(product)
        }
        secondaryLabel="Explore All Products"
        secondaryHref="/products"
      />
    </div>
  );
}
