import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  FileText,
  Megaphone,
  Search,
  Share2,
} from 'lucide-react';
import {
  IxCTA,
  IxFaq,
  IxFrame,
  IxHead,
  IxHero,
  IxMarquee,
  IxMotion,
} from '@/site/components/industrial';

const CONTACT_HREF = '/contact?type=Digital Marketing';

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

const CAPABILITIES = [
  {
    icon: Search,
    tag: 'Organic Search',
    accent: '#7c3aed',
    title: 'Search Engine Optimization (SEO)',
    desc: 'Technical, on-page, and keyword work that helps your website show up for the searches your customers actually make.',
    points: [
      'Technical Site & Core Web Vitals Audit',
      'Keyword Intent & Competitor Mapping',
      'On-Page & Schema Markup Optimization',
      'Content & Internal Linking Strategy',
    ],
  },
  {
    icon: Share2,
    tag: 'Brand Engagement',
    accent: '#db2777',
    title: 'Social Media Management',
    desc: 'Content creation, community management, and profile optimization across LinkedIn, Instagram, X (Twitter), and Facebook.',
    points: [
      'Content Calendar & Visual Branding',
      'Audience Targeting & Growth',
      'Short-Form Video & Visual Posts',
      'Community & Message Management',
    ],
  },
  {
    icon: Megaphone,
    tag: 'Targeted Growth',
    accent: '#ea580c',
    title: 'Digital Campaign Management',
    desc: 'Google Ads, Meta Ads, and LinkedIn campaign management with clear tracking, so spend is tied to measurable outcomes.',
    points: [
      'Audience & Demographic Targeting',
      'Ad Copywriting & Creative Design',
      'Conversion Tracking & Attribution',
      'Ongoing Bid & Budget Optimization',
    ],
  },
  {
    icon: FileText,
    tag: 'Brand Authority',
    accent: '#0f766e',
    title: 'Content Strategy & Copywriting',
    desc: 'SEO-aligned content including articles, case studies, newsletter campaigns, and brand messaging.',
    points: [
      'Industry Article Writing',
      'Thought Leadership Content',
      'Email Newsletter Campaigns',
      'Conversion-Focused Copywriting',
    ],
  },
];

const PROCESS = [
  {
    title: 'Brand & Market Audit',
    desc: 'We analyze your current search presence, social footprint, target customer, and competitors.',
  },
  {
    title: 'Strategic Growth Blueprint',
    desc: 'A tailored multi-channel strategy covering SEO keywords, ad budgets, content themes, and the metrics we will track.',
  },
  {
    title: 'Creative Execution & Campaign Launch',
    desc: 'Crafting ad creatives, publishing SEO content, setting up conversion tracking, and launching campaigns.',
  },
  {
    title: 'Analytics & Conversion Optimization',
    desc: 'Reviewing performance data to refine targeting, landing page copy, and conversion paths.',
  },
  {
    title: 'Monthly Reporting & Scaling',
    desc: 'Clear performance reports covering traffic, leads, and acquisition costs - with next steps for scaling what works.',
  },
];

const CHANNELS = [
  { name: 'Google Search & Ads', accent: '#2563eb' },
  { name: 'Meta Ads', accent: '#7c3aed' },
  { name: 'LinkedIn', accent: '#0f766e' },
  { name: 'Instagram', accent: '#db2777' },
  { name: 'Facebook', accent: '#2563eb' },
  { name: 'X (Twitter)', accent: '#35314f' },
  { name: 'Email Newsletters', accent: '#ea580c' },
  { name: 'Website & Landing Pages', accent: '#7c3aed' },
];

const MEASURED = [
  'Organic search rankings and traffic',
  'Qualified lead count',
  'Cost-per-acquisition (CPA)',
  'Return on ad spend (ROAS)',
  'Website conversion rates',
  'Social engagement and reach',
];

const FAQS = [
  {
    q: 'How fast can I see results from SEO and digital marketing?',
    a: 'Paid campaigns can start bringing traffic once they are live, while organic SEO builds over time as search engines index and rank your content. We set expectations for your market during the audit, and report progress monthly.',
  },
  {
    q: 'Do you manage social media accounts end-to-end?',
    a: 'Yes. We can handle strategy, graphic creation, captions, hashtag research, posting schedules, and community interaction - scoped to the channels you need.',
  },
  {
    q: 'How do you measure marketing campaign success?',
    a: 'We track tangible business metrics: organic search rankings, qualified lead count, cost-per-acquisition (CPA), return on ad spend (ROAS), and website conversion rates.',
  },
  {
    q: 'Can you work with our existing internal team?',
    a: 'Absolutely. We can run your digital marketing end-to-end or collaborate as an extension of your internal team.',
  },
];

const RELATED = [
  {
    title: 'Website Development',
    tag: 'Performance & SEO',
    accent: '#7c3aed',
    href: '/services/website-development',
    desc: 'Modern, responsive websites that give your business a professional presence online.',
  },
  {
    title: 'Web & Software Applications',
    tag: 'Custom Architecture',
    accent: '#0f766e',
    href: '/services/web-applications',
    desc: 'Custom software, SaaS platforms and dashboards shaped around your workflows.',
  },
  {
    title: 'All Services',
    tag: 'Build. Grow. Learn.',
    accent: '#ea580c',
    href: '/services',
    desc: 'See everything Orynez offers, from websites to tech education.',
  },
];

export default function DigitalMarketingPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        num="02"
        ghost="Growth"
        eyebrow="Core Service · Digital Marketing"
        title={
          <>
            Reach the right audience at{' '}
            <span className="ix-grad">the right time.</span>
          </>
        }
        sub="Digital marketing is not just about impressions - it is about connecting your business with customers actively looking for what you offer, through SEO, targeted advertising, and clear creative content."
        visual={
          <IxFrame
            src="/site/hero.webp"
            alt="Digital marketing by Orynez - reaching customers across social and search channels"
            label="Orynez · Digital Marketing"
            chips={[
              {
                title: 'SEO & Content',
                sub: 'Found on search',
                style: { left: -18, top: 44 },
              },
              {
                title: 'Campaigns & Social',
                sub: 'Tracked and reported',
                style: { right: -14, bottom: 40, animationDelay: '1.4s' },
              },
            ]}
          />
        }>
        <div className="ix-cta-row ix-reveal ix-d3" style={{ marginTop: 34 }}>
          <Link href={CONTACT_HREF} className="ix-btn ix-btn-primary">
            Get a Growth Audit <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <a href="#capabilities" className="ix-btn ix-btn-ghost">
            Marketing Capabilities
          </a>
        </div>
        <div className="ix-chips ix-reveal ix-d4">
          {CAPABILITIES.map((c) => (
            <span
              key={c.title}
              className="ix-chip"
              style={accentVars(c.accent)}>
              <span className="ix-dot" />
              {c.title}
            </span>
          ))}
        </div>
        <p className="ix-reveal ix-d4" style={{ marginTop: 26 }}>
          <Link href="/services" className="ix-link">
            <ArrowLeft size={15} strokeWidth={2.6} /> All Services
          </Link>
        </p>
      </IxHero>

      <IxMarquee
        items={CAPABILITIES.map((c) => ({ label: c.title, accent: c.accent }))}
      />

      {/* ---------- (01) Capabilities ---------- */}
      <section className="ix-section" id="capabilities">
        <div className="ix-container">
          <IxHead
            num="01"
            label="Marketing Capabilities"
            title={
              <>
                Growth capabilities,{' '}
                <span className="ix-outline">measured</span>{' '}
                <span className="ix-grad">properly.</span>
              </>
            }
            sub="Comprehensive marketing support to strengthen your online presence and customer acquisition."
          />
          <div className="ix-grid-2">
            {CAPABILITIES.map((c, i) => (
              <article
                key={c.title}
                className={`ix-card ix-reveal ix-d${(i % 2) + 1}`}
                style={accentVars(c.accent)}
                data-tilt>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 14,
                  }}>
                  <div className="ix-icon">
                    <c.icon size={25} strokeWidth={2.1} />
                  </div>
                  <span className="ix-tag" style={{ alignSelf: 'flex-start' }}>
                    {c.tag}
                  </span>
                </div>
                <h3 className="ix-h3" style={{ fontSize: 25 }}>
                  {c.title}
                </h3>
                <p>{c.desc}</p>
                <ul className="ix-checks" style={{ marginBottom: 0 }}>
                  {c.points.map((point) => (
                    <li key={point}>
                      <Check
                        size={16}
                        strokeWidth={3}
                        style={{ color: c.accent }}
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- (02) Process ---------- */}
      <section className="ix-section ix-white">
        <div className="ix-container">
          <IxHead
            num="02"
            label="Strategy Framework"
            title={
              <>
                Our 5-step marketing{' '}
                <span className="ix-grad">growth blueprint.</span>
              </>
            }
            sub="A structured roadmap so your marketing budget is spent deliberately, with reporting at every stage."
          />
          <div className="ix-steps ix-steps-5">
            {PROCESS.map((step, i) => (
              <div
                key={step.title}
                className={`ix-step ix-reveal ix-d${Math.min(i + 1, 4)}`}>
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

      {/* ---------- (03) Channels + measurement ---------- */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="03"
            label="Channels & Measurement"
            title={
              <>
                Where we work, and{' '}
                <span className="ix-grad">what we report.</span>
              </>
            }
            sub="Channels are chosen around your audience and budget - and every engagement is tracked against business metrics, not vanity numbers."
          />
          <div className="ix-grid-2">
            <article
              className="ix-card ix-reveal ix-d1"
              style={accentVars('#ea580c')}
              data-tilt>
              <span
                className="ix-tag"
                style={{ alignSelf: 'flex-start', marginBottom: 20 }}>
                Channels We Work Across
              </span>
              <div className="ix-chips" style={{ marginTop: 0 }}>
                {CHANNELS.map((channel) => (
                  <span
                    key={channel.name}
                    className="ix-chip"
                    style={accentVars(channel.accent)}>
                    <span className="ix-dot" />
                    {channel.name}
                  </span>
                ))}
              </div>
              <p style={{ margin: '24px 0 0' }}>
                Not every channel fits every business. The audit decides where
                your audience actually is, and we focus there first.
              </p>
            </article>
            <article
              className="ix-card ix-reveal ix-d2"
              style={accentVars('#7c3aed')}
              data-tilt>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 14,
                }}>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 20 }}>
                  What We Measure
                </span>
                <span className="ix-icon" style={{ marginBottom: 0 }}>
                  <BarChart3 size={25} strokeWidth={2.1} />
                </span>
              </div>
              <ul className="ix-checks" style={{ gap: 14, marginBottom: 26 }}>
                {MEASURED.map((item) => (
                  <li key={item} style={{ fontSize: 15 }}>
                    <Check
                      size={17}
                      strokeWidth={3}
                      style={{ color: '#7c3aed' }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href={CONTACT_HREF}
                className="ix-link"
                style={{ marginTop: 'auto' }}>
                Start Campaign <ArrowRight size={15} strokeWidth={2.6} />
              </Link>
            </article>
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
                Questions about{' '}
                <span className="ix-grad">digital marketing</span>
              </>
            }
          />
          <IxFaq items={FAQS} />
        </div>
      </section>

      {/* ---------- (05) Related ---------- */}
      <section className="ix-section">
        <div className="ix-container">
          <IxHead num="05" label="Related Services" title="Keep exploring" />
          <div className="ix-grid-3">
            {RELATED.map((r, i) => (
              <Link
                key={r.href}
                href={r.href}
                className={`ix-card ix-reveal ix-d${i + 1}`}
                style={accentVars(r.accent)}
                data-tilt>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                  {r.tag}
                </span>
                <h3 className="ix-h3" style={{ fontSize: 24 }}>
                  {r.title}
                </h3>
                <p className="ix-grow">{r.desc}</p>
                <span className="ix-link">
                  Explore <ArrowRight size={15} strokeWidth={2.6} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <IxCTA
        title={
          <>
            Ready to be found by{' '}
            <span style={{ color: '#fdba74' }}>the right customers?</span>
          </>
        }
        sub="Tell us about your business, your audience, and where you want to grow - we will start with an audit and a clear plan."
        primaryLabel="Get a Growth Audit"
        primaryHref={CONTACT_HREF}
        secondaryLabel="All Services"
        secondaryHref="/services"
      />
    </div>
  );
}
