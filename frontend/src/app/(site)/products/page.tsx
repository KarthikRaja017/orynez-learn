import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { PRODUCTS, type ProductInfo } from '@/site/products-data';

const accentVars = (p: ProductInfo) =>
  ({ '--px-accent': p.accent, '--px-accent2': p.accent2 }) as React.CSSProperties;

const enquireHref = (p: ProductInfo) =>
  `/contact?type=Product Inquiry&product=${encodeURIComponent(p.name)}`;

export default function ProductsPage() {
  return (
    <div className="px">
      <section className="px-hero">
        <div className="container">
          <span className="px-eyebrow reveal-up">Our Products</span>
          <h1 className="reveal-up stagger-1">
            Software we built.
            <br />
            <span className="px-grad">Products you&rsquo;ll love.</span>
          </h1>
          <p className="px-hero-sub reveal-up stagger-2">
            Beyond client work, Orynez builds its own suite of products — designed to solve
            real problems for restaurants, learners, PGs, salons and teams.
          </p>
          <div className="px-hero-chips reveal-up stagger-3">
            {PRODUCTS.map((p) => (
              <Link key={p.slug} href={`/products/${p.slug}`} className="px-hero-chip" style={accentVars(p)}>
                <span className="px-dot" />
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-list-section">
        <div className="container">
          <div className="px-grid">
            {PRODUCTS.map((p, i) => (
              <article
                key={p.slug}
                className={`px-card reveal-up stagger-${(i % 2) + 1}`}
                style={accentVars(p)}>
                <div className="px-card-media">
                  <span className="px-status">{p.status}</span>
                  {p.image ? (
                    <img src={p.image} alt={`${p.name} — ${p.tag}`} loading="lazy" />
                  ) : (
                    <div className="px-media-monogram" aria-hidden="true">
                      <span className="px-mono-name">{p.name}</span>
                      <span className="px-mono-tag">{p.tag}</span>
                    </div>
                  )}
                </div>
                <div className="px-card-body">
                  <span className="px-card-tag">{p.tag}</span>
                  <h2>{p.name}</h2>
                  <p className="px-card-headline">{p.headline}</p>
                  <p className="px-card-desc">{p.overview}</p>
                  <ul className="px-checks">
                    {p.cardPoints.map((point) => (
                      <li key={point}>
                        <span className="px-check">
                          <Check size={12} strokeWidth={3.2} />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <div className="px-card-actions">
                    <Link href={`/products/${p.slug}`} className="px-btn px-btn-primary">
                      View Product <ArrowRight size={16} strokeWidth={2.6} />
                    </Link>
                    <Link href={enquireHref(p)} className="px-btn px-btn-ghost-light">
                      Enquire
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
