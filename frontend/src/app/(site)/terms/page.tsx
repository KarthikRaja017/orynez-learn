import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IxCTA, IxHero, IxMarquee, IxMotion } from '@/site/components/industrial';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'The terms governing Orynez technical deliverables, intellectual property rights, milestone schedules, and service commitments.',
};

const accentVars = (accent: string) =>
  ({ '--ix-accent': accent, '--ix-soft': `${accent}14` }) as React.CSSProperties;

const SECTIONS = [
  { id: 'agreement', label: '1. Agreement & Acceptance', accent: '#7c3aed' },
  { id: 'services-scope', label: '2. Scope of Services & SOW', accent: '#f97316' },
  { id: 'intellectual-property', label: '3. Intellectual Property', accent: '#0d9488' },
  { id: 'client-responsibilities', label: '4. Client Obligations & UAT', accent: '#db2777' },
  { id: 'payment-milestones', label: '5. Fees & Net-15 Terms', accent: '#2563eb' },
  { id: 'confidentiality', label: '6. Confidentiality & NDAs', accent: '#7c3aed' },
  { id: 'warranties-disclaimers', label: '7. SLA & Bug Warranty', accent: '#f97316' },
  { id: 'limitation-liability', label: '8. Limitation of Liability', accent: '#0d9488' },
  { id: 'termination', label: '9. Contract Termination', accent: '#db2777' },
  { id: 'governing-law', label: '10. Governing Law', accent: '#2563eb' },
];

const SERVICE_SPECS = [
  {
    title: 'Custom Web & Software Applications',
    accent: '#7c3aed',
    rows: [
      ['Warranty Period', 'Warranty period as agreed in your statement of work'],
      ['IP Transfer', '100% Exclusive IP Transfer upon final payment'],
      ['Target Availability', 'Uptime target as agreed in your statement of work'],
      ['P1 Critical Response', 'Response times as agreed in your support plan'],
    ],
  },
  {
    title: 'Proprietary SaaS & Platform Engineering',
    accent: '#f97316',
    rows: [
      ['Warranty Period', 'Warranty period as agreed in your statement of work'],
      ['IP Transfer', 'Custom modules transferred; core platform background IP licensed'],
      ['Target Availability', 'Uptime target as agreed in your statement of work'],
      ['P1 Critical Response', 'Response times as agreed in your support plan'],
    ],
  },
  {
    title: 'Enterprise Infrastructure & Cloud Strategy',
    accent: '#0d9488',
    rows: [
      ['Warranty Period', 'Warranty period as agreed in your statement of work'],
      ['IP Transfer', '100% Dedicated Infrastructure code & Terraform scripts transferred'],
      ['Target Availability', 'Uptime target as agreed in your statement of work'],
      ['P1 Critical Response', 'Response times as agreed in your support plan'],
    ],
  },
];

const anchor: React.CSSProperties = { scrollMarginTop: 168 };

export default function TermsPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />
      <IxHero
        center num="08" ghost="Terms"
        image={{ src: '/site/service.webp', alt: 'Orynez terms of service', label: 'Master Services Agreement' }}
        eyebrow="Master Services Agreement"
        title={<>Terms &amp; <span className="ix-grad">Conditions</span></>}
        sub="The formal legal contract governing technical deliverables, intellectual property rights, milestone schedules, and service level commitments across Orynez.">
        <div className="ix-chips ix-reveal ix-d3">
          <span className="ix-chip" style={accentVars('#7c3aed')}>
            <span className="ix-dot" />Effective Date: October 2026
          </span>
          <span className="ix-chip" style={accentVars('#f97316')}>
            <span className="ix-dot" />IP transfer on final payment
          </span>
          <a className="ix-chip" style={accentVars('#0d9488')} href="mailto:contact@orynez.com">
            <span className="ix-dot" />contact@orynez.com
          </a>
        </div>
      </IxHero>

      <IxMarquee items={SECTIONS.map((s) => ({ label: s.label, href: `#${s.id}`, accent: s.accent }))} />

      <section className="ix-section">
        <div className="ix-container">
          <nav
            aria-label="Terms and conditions contents"
            style={{
              position: 'sticky', top: 84, zIndex: 5, display: 'flex', gap: 10,
              overflowX: 'auto', padding: '12px 4px', marginBottom: 28,
              background: 'rgba(251,251,254,.88)', backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)', borderRadius: 18, scrollbarWidth: 'none',
            }}>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="ix-chip"
                style={{ ...accentVars(s.accent), whiteSpace: 'nowrap', flex: 'none' }}>
                <span className="ix-dot" />{s.label}
              </a>
            ))}
          </nav>

          <div className="ix-prose">
            <div className="ix-prose-card ix-reveal">
              <section id="agreement" style={anchor}>
                <h2 style={{ marginTop: 0 }}>1. Agreement &amp; Acceptance of Terms</h2>
                <p>
                  These Terms and Conditions (&quot;Terms&quot; or &quot;Agreement&quot;)
                  constitute a legally binding contract between you, whether individually or on
                  behalf of an organization (&quot;Client&quot;, &quot;User&quot;, or
                  &quot;you&quot;), and Orynez (&quot;Company&quot;, &quot;we&quot;,
                  &quot;us&quot;, or &quot;our&quot;), governing access to{' '}
                  <Link href="/">orynez.com</Link>, custom software development deliverables,
                  SaaS platforms, and advisory services.
                </p>
                <p>
                  Execution of a Statement of Work (SOW), Master Services Agreement (MSA), or
                  digital invoice authorization constitutes binding acceptance of these Terms.
                </p>
              </section>

              <h3 style={{ marginTop: 40 }}>Service Engagement Types</h3>
              <p>
                Warranty, IP transfer, availability and response commitments for each
                engagement type, as agreed in your statement of work or support plan:
              </p>
              <div className="ix-grid-3" style={{ marginTop: 22 }}>
                {SERVICE_SPECS.map((spec) => (
                  <div key={spec.title} className="ix-card" data-tilt
                    style={{ ...accentVars(spec.accent), padding: 24 }}>
                    <h3 className="ix-h3" style={{ fontSize: 18 }}>{spec.title}</h3>
                    <div style={{ display: 'grid', gap: 14 }}>
                      {spec.rows.map(([label, value]) => (
                        <div key={label}>
                          <span className="ix-tag">{label}</span>
                          <p style={{ margin: '8px 0 0', fontWeight: 600, color: '#35314f' }}>{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <section id="services-scope" style={anchor}>
                <h2>2. Scope of Services &amp; SOW Mechanics</h2>
                <p>
                  Orynez delivers full-stack web applications, mobile engineering, cloud
                  devsecops, AI integrations, and UI/UX design. Technical scope is defined
                  through individualized Statements of Work (SOW):
                </p>
                <ul>
                  <li><strong>Milestones &amp; Acceptance Criteria:</strong> SOW documents delineate functional specifications, sprint timelines, acceptance criteria, and project deliverables.</li>
                  <li><strong>Formal Change Requests (CR):</strong> Any feature request outside agreed SOW scope requires a Change Request detailing impact on budget and delivery timeline.</li>
                </ul>
              </section>

              <section id="intellectual-property" style={anchor}>
                <h2>3. Intellectual Property Rights &amp; 100% Transfer</h2>
                <p>We uphold unambiguous, client-first IP ownership terms:</p>
                <div style={{
                  background: 'linear-gradient(135deg,#f7f3ff,#ecfdf5)',
                  border: '1px solid #e9defc', borderLeft: '4px solid #0d9488',
                  borderRadius: 18, padding: '24px 26px', margin: '24px 0',
                }}>
                  <h3 style={{ marginTop: 0 }}>Client Code &amp; Asset Transfer Guarantee</h3>
                  <p style={{ margin: 0 }}>
                    Upon complete settlement of milestone invoices, 100% of custom application
                    source code, databases, design files, and technical documentation created
                    specifically for the Client transfer fully and exclusively to the Client.
                  </p>
                </div>
                <ul>
                  <li><strong>Custom Deliverables:</strong> All work product engineered for the Client is considered work-for-hire and assigned completely to the Client upon final payment.</li>
                  <li><strong>Orynez Pre-Existing Background IP:</strong> Orynez retains title to pre-existing internal frameworks, utility modules, and SaaS libraries. The Client receives a perpetual, worldwide, non-exclusive, royalty-free license to use incorporated background IP.</li>
                </ul>
              </section>

              <section id="client-responsibilities" style={anchor}>
                <h2>4. Client Obligations &amp; User Acceptance Testing (UAT)</h2>
                <p>Timely software execution depends on active client participation:</p>
                <ul>
                  <li><strong>Asset &amp; Credential Provision:</strong> Providing necessary API keys, brand guidelines, content assets, and domain DNS access within scheduled timelines.</li>
                  <li><strong>Designated Product Owner:</strong> Appointing an authorized Product Owner to conduct sprint demos and sign off on milestone acceptances.</li>
                  <li><strong>UAT Acceptance Window:</strong> Client has 10 business days post-milestone handover to complete User Acceptance Testing (UAT) and submit unified feedback.</li>
                </ul>
              </section>

              <section id="payment-milestones" style={anchor}>
                <h2>5. Fees, Invoicing &amp; Net-15 Terms</h2>
                <p>Financial terms are specified in the applicable Statement of Work or invoice:</p>
                <ul>
                  <li><strong>Payment Due Dates:</strong> Invoices are payable Net 15 days from issuance date unless otherwise agreed in writing.</li>
                  <li><strong>Late Payment Charges:</strong> Overdue invoices accrue interest at 1.5% per month or the statutory maximum permissible under applicable law.</li>
                  <li><strong>Work Suspension Rights:</strong> Orynez reserves the right to pause active sprint development or cloud deployment if invoices remain unpaid past 30 days.</li>
                </ul>
              </section>

              <section id="confidentiality" style={anchor}>
                <h2>6. Confidentiality &amp; Mutual Non-Disclosure</h2>
                <p>
                  Both parties agree to treat technical source code, trade secrets, financial
                  terms, and customer data with strict confidentiality. Confidential information
                  shall not be disclosed to third parties without prior written consent, except
                  as required by law.
                </p>
              </section>

              <section id="warranties-disclaimers" style={anchor}>
                <h2>7. Service SLA &amp; 30-Day Bug Warranty</h2>
                <p>We stand behind our software engineering craftsmanship:</p>
                <ul>
                  <li><strong>30-Day Post-Launch Bug Guarantee:</strong> Orynez provides a 30-day complementary bug-fix warranty post production launch to resolve functional deviations from approved SOW specs.</li>
                  <li><strong>SLA Commitments:</strong> Maintained systems carry a uptime target agreed in the applicable statement of work, backed by monitoring.</li>
                </ul>
              </section>

              <section id="limitation-liability" style={anchor}>
                <h2>8. Limitation of Liability</h2>
                <p>
                  To the maximum extent permitted by law, neither party shall be liable for
                  indirect, incidental, special, or consequential damages. Orynez&apos;s
                  aggregate liability under any contract shall not exceed the total fees paid by
                  the Client to Orynez in the preceding 6 months.
                </p>
              </section>

              <section id="termination" style={anchor}>
                <h2>9. Contract Termination</h2>
                <p>
                  Either party may terminate an active MSA with 30 days written notice. Upon
                  termination, the Client shall settle payment for all completed milestone
                  deliverables and incurred pro-rated expenses up to the termination date.
                </p>
              </section>

              <section id="governing-law" style={anchor}>
                <h2>10. Governing Law &amp; Dispute Resolution</h2>
                <p>
                  These Terms are governed by and construed under applicable corporate and
                  commercial contract laws. Any disputes shall first undergo good-faith
                  executive negotiation before formal arbitration.
                </p>
                <p>
                  Need custom enterprise MSA terms? Talk to us about tailored Master Services
                  Agreements, custom SLAs, and enterprise vendor terms at{' '}
                  <a href="mailto:contact@orynez.com">contact@orynez.com</a>, or through our{' '}
                  <Link href="/contact">contact page</Link>.
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>

      <IxCTA
        title={<>Need custom enterprise <span className="ix-grad">MSA terms?</span></>}
        sub="Talk to us about tailored Master Services Agreements, custom SLAs, and enterprise vendor terms for your engagement."
        primaryLabel="Email contact@orynez.com"
        primaryHref="mailto:contact@orynez.com"
        secondaryLabel="Talk to Our Team"
        secondaryHref="/contact"
      />
    </div>
  );
}
