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

/** Product banners cleared for the website. Exact-path check so that
 *  orynez-learn.webp is not blocked by the old learn.webp exclusion. */
const productImage = (p: ProductInfo) =>
  p.image && p.image !== '/site/learn.webp' && p.image !== '/site/digital.webp'
    ? p.image
    : undefined;

export default function ProductsPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        center
        ghost="Products"
        eyebrow="Our Products"
        title={
          <>
            Software we built.
            <br />
            <span className="ix-grad">Products you&rsquo;ll love.</span>
          </>
        }
        sub="Beyond client work, Orynez builds its own suite of products - designed to solve real problems for restaurants, learners, paying guest (PG) properties, salons and teams.">
        <div className="ix-chips ix-reveal ix-d4">
          {PRODUCTS.map((p) => (
            <a
              key={p.slug}
              href={`#${p.slug}`}
              className="ix-chip"
              style={accentVars(p)}>
              <span className="ix-dot" />
              {p.name}
            </a>
          ))}
        </div>
      </IxHero>

      <IxMarquee
        items={PRODUCTS.map((p) => ({
          label: `${p.name} - ${p.tag}`,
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
                Our products. <span className="ix-outline">One team</span>{' '}
                behind them.
              </>
            }
            sub="Honest status labels everywhere, and a clear enquiry path for every product."
          />

          <div className="ix-showcase">
            {PRODUCTS.map((p, i) => {
              const image = productImage(p);
              return (
                <article
                  key={p.slug}
                  id={p.slug}
                  className={`ix-showcase-row ix-reveal${i % 2 ? ' ix-flip' : ''}`}
                  style={accentVars(p)}>
                  <div className="ix-showcase-media">
                    {image ? (
                      <img
                        src={image}
                        alt={p.imageAlt}
                        loading="lazy"
                        width={1200}
                        height={750}
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="ix-showcase-fallback"
                        style={{
                          background: `linear-gradient(135deg, ${p.accent}, ${p.accent2})`,
                        }}>
                        {p.name}
                      </div>
                    )}
                    <span className="ix-showcase-status">{p.status}</span>
                  </div>

                  <div className="ix-showcase-body">
                    <span className="ix-tag">{p.tag}</span>
                    <h2 className="ix-h3 ix-showcase-name">
                      <Link href={`/products/${p.slug}`}>{p.name}</Link>
                    </h2>
                    <p className="ix-showcase-headline" style={{ color: p.accent }}>
                      {p.headline}
                    </p>
                    <p className="ix-showcase-overview">{p.overview}</p>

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

                    <div className="ix-cta-row" style={{ marginTop: 26 }}>
                      {p.ctas.map((cta, ctaIndex) => (
                        <Link
                          key={cta.label}
                          href={cta.href}
                          className={
                            ctaIndex === 0
                              ? 'ix-btn ix-btn-primary'
                              : 'ix-btn ix-btn-ghost'
                          }>
                          {cta.label}{' '}
                          <ArrowRight size={16} strokeWidth={2.6} />
                        </Link>
                      ))}
                    </div>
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
        sub="Tell us about your restaurant, paying guest (PG) property, salon or team - we will point you to the right Orynez product and walk you through the next steps."
        primaryLabel="Talk to the Orynez Team"
        primaryHref="/contact"
      />
    </div>
  );
}
