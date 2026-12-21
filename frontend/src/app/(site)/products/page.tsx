import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { PRODUCTS, type ProductInfo } from '@/site/products-data';
import {
  IxCTA,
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

export default function ProductsPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        center
        num="01"
        ghost="Products"
        image={{
          src: '/site/apps.webp',
          alt: 'Orynez product suite',
          label: '6 products · one ecosystem',
        }}
        eyebrow="Our Products"
        title={
          <>
            Software we built.
            <br />
            <span className="ix-grad">Products you&rsquo;ll love.</span>
          </>
        }
        sub="Beyond client work, Orynez builds its own suite of products - designed to solve real problems for restaurants, learners, PGs, salons and teams.">
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <a href="#suite" className="ix-btn ix-btn-primary">
            Explore the Suite <ArrowRight size={16} strokeWidth={2.6} />
          </a>
          <Link href="/contact" className="ix-btn ix-btn-ghost">
            Talk to Us
          </Link>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {PRODUCTS.map((p) => (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              className="ix-chip"
              style={accentVars(p)}>
              <span className="ix-dot" />
              {p.name}
            </Link>
          ))}
        </div>
      </IxHero>

      <IxMarquee
        items={PRODUCTS.map((p) => ({
          label: `${p.name} - ${p.tag}`,
          href: `/products/${p.slug}`,
          accent: p.accent,
        }))}
      />

      <section className="ix-section" id="suite">
        <div className="ix-container">
          <IxHead
            num="01"
            label="The Suite"
            title={
              <>
                Six products. <span className="ix-outline">One team</span>{' '}
                behind them.
              </>
            }
            sub="Published pricing where it exists, honest status labels everywhere - and a clear enquiry path for early-access products."
          />

          <div className="ix-grid-3">
            {PRODUCTS.map((p, i) => {
              const image = productImage(p);
              const firstTier = p.pricing?.[0];
              return (
                <article
                  key={p.slug}
                  className={`ix-card ix-reveal ix-d${(i % 3) + 1}`}
                  style={accentVars(p)}
                  data-tilt>
                  <div className="ix-card-media" data-plx-img>
                    {image ? (
                      <img
                        src={image}
                        alt={`${p.name} - ${p.tag}`}
                        loading="lazy"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        style={{
                          height: 200,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                          textAlign: 'center',
                          padding: '0 24px',
                          background: `linear-gradient(135deg, ${p.accent}, ${p.accent2})`,
                        }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-space-grotesk), sans-serif',
                            fontSize: 34,
                            fontWeight: 700,
                            letterSpacing: '-.02em',
                            color: '#fff',
                            lineHeight: 1.1,
                          }}>
                          {p.name}
                        </span>
                        <span
                          style={{
                            fontSize: 11.5,
                            fontWeight: 800,
                            letterSpacing: '.14em',
                            textTransform: 'uppercase',
                            color: 'rgba(255,255,255,.85)',
                          }}>
                          {p.tag}
                        </span>
                      </div>
                    )}
                    <span
                      className="ix-tag"
                      style={{
                        position: 'absolute',
                        top: 14,
                        left: 14,
                        background: 'rgba(255,255,255,.94)',
                        boxShadow: '0 10px 22px -14px rgba(23,19,43,.5)',
                      }}>
                      {p.status}
                    </span>
                  </div>

                  <span
                    className="ix-tag"
                    style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
                    {p.tag}
                  </span>
                  <h2
                    className="ix-h3"
                    style={{ fontSize: 27, marginBottom: 6 }}>
                    {p.name}
                  </h2>
                  <p
                    style={{
                      fontWeight: 700,
                      color: p.accent,
                      marginBottom: 10,
                    }}>
                    {p.headline}
                  </p>
                  <p>{p.overview}</p>

                  <ul className="ix-checks">
                    {p.cardPoints.map((point) => (
                      <li key={point}>
                        <Check
                          size={16}
                          strokeWidth={3}
                          style={{ color: p.accent }}
                        />
                        {point}
                      </li>
                    ))}
                  </ul>

                  <div className="ix-price">
                    {firstTier ? (
                      <>
                        <strong>
                          {firstTier.price}
                          {firstTier.period}
                        </strong>
                        <span>starting plan · {firstTier.plan}</span>
                      </>
                    ) : (
                      <>
                        <strong style={{ fontSize: 18 }}>
                          Pricing on enquiry
                        </strong>
                        <span>scoped to your setup</span>
                      </>
                    )}
                  </div>

                  <div
                    className="ix-cta-row"
                    style={{ marginTop: 22, gap: 10 }}>
                    <Link
                      href={`/products/${p.slug}`}
                      className="ix-btn ix-btn-primary"
                      style={{ padding: '12px 20px', fontSize: 14.5 }}>
                      View Product <ArrowRight size={15} strokeWidth={2.6} />
                    </Link>
                    <Link
                      href={enquireHref(p)}
                      className="ix-btn ix-btn-ghost"
                      style={{ padding: '12px 20px', fontSize: 14.5 }}>
                      Enquire
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <IxCTA
        title={
          <>
            Not sure which product{' '}
            <span style={{ color: '#fdba74' }}>fits you?</span>
          </>
        }
        sub="Tell us about your restaurant, PG, salon, store or team - we will point you to the right Orynez product and walk you through pricing and onboarding."
        primaryLabel="Talk to the Orynez Team"
        primaryHref="/contact"
        secondaryLabel="See Our Services"
        secondaryHref="/services"
      />
    </div>
  );
}
