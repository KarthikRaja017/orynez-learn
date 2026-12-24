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

/** Product banners cleared for the website. Exact-path check so that
 *  orynez-learn.webp is not blocked by the old learn.webp exclusion. */
const productImage = (p: ProductInfo) =>
  p.image && p.image !== '/site/learn.webp' && p.image !== '/site/digital.webp'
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
              alt={product.imageAlt}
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
          {product.ctas.map((cta, ctaIndex) => (
            <Link
              key={cta.label}
              href={cta.href}
              className={
                ctaIndex === 0 ? 'ix-btn ix-btn-primary' : 'ix-btn ix-btn-ghost'
              }>
              {cta.label} <ArrowRight size={16} strokeWidth={2.6} />
            </Link>
          ))}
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

      {/* ---------- Get started ---------- */}
      <section className="ix-section ix-tint" id="get-started">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Get Started"
            center
            title={
              <>
                Start with <span className="ix-grad">{product.name}</span>
              </>
            }
            sub="Tell us about your setup and our team will walk you through the right fit and onboarding."
          />
          <div
            className="ix-cta-row ix-reveal"
            style={{ justifyContent: 'center' }}>
            {product.ctas.map((cta, ctaIndex) => (
              <Link
                key={cta.label}
                href={cta.href}
                className={
                  ctaIndex === 0
                    ? 'ix-btn ix-btn-primary'
                    : 'ix-btn ix-btn-ghost'
                }>
                {cta.label} <ArrowRight size={16} strokeWidth={2.6} />
              </Link>
            ))}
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
                <span className="ix-tag" style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
                  {p.status}
                </span>
                <span className="ix-link">
                  Explore {p.name} <ArrowRight size={15} strokeWidth={2.6} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <IxCTA
        title={
          product.slug === 'orynez-learn' ? (
            <>
              Start learning with{' '}
              <span style={{ color: '#fdba74' }}>{product.name}</span>
            </>
          ) : (
            <>
              Interested in{' '}
              <span style={{ color: '#fdba74' }}>{product.name}</span>?
            </>
          )
        }
        sub={`${product.audience} Status: ${product.status}. Talk to the Orynez team and we will walk you through ${product.name} and the next steps.`}
        primaryLabel={product.ctas[0].label}
        primaryHref={product.ctas[0].href}
        secondaryLabel="Explore All Products"
        secondaryHref="/products"
      />
    </div>
  );
}
