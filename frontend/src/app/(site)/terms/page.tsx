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
  { id: 'payment-milestones', label: '5. Fees, Taxes & Refunds', accent: '#2563eb' },
  { id: 'confidentiality', label: '6. Confidentiality & NDAs', accent: '#7c3aed' },
  { id: 'warranties-disclaimers', label: '7. Warranty & Support', accent: '#f97316' },
  { id: 'limitation-liability', label: '8. Limitation of Liability', accent: '#0d9488' },
  { id: 'termination', label: '9. Contract Termination', accent: '#db2777' },
  { id: 'governing-law', label: '10. Governing Law & Grievance', accent: '#2563eb' },
];

const SERVICE_SPECS = [
  {
    title: 'Custom Web & Software Applications',
    accent: '#7c3aed',
    rows: [
      ['Warranty Period', 'Warranty period as agreed in your statement of work'],
      ['IP Transfer', 'Custom deliverables assigned on final payment, as agreed in the SOW'],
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
      ['IP Transfer', 'Dedicated infrastructure code transferred as agreed in the SOW'],
      ['Target Availability', 'Uptime target as agreed in your statement of work'],
      ['P1 Critical Response', 'Response times as agreed in your support plan'],
    ],
  },
];

const anchor: React.CSSProperties = { scrollMarginTop: 148 };

export default function TermsPage() {
  return (
    <div className="ix-wrap">
      <IxMotion />
      <IxHero
        center num="08" ghost="Terms"
        image={{ src: '/site/service.webp', alt: 'Orynez terms of service', label: 'Master Services Agreement' }}
        eyebrow="Orynez, Chennai, India"
        title={<>Terms &amp; <span className="ix-grad">Conditions</span></>}
        sub="The terms for using orynez.com and engaging Orynez for software, products and services. A signed proposal, statement of work or product terms may add to these terms for a specific engagement.">
        <div className="ix-chips ix-reveal ix-d3">
          <span className="ix-chip" style={accentVars('#7c3aed')}>
            <span className="ix-dot" />Last Updated: 23 December 2026
          </span>
          <span className="ix-chip" style={accentVars('#f97316')}>
            <span className="ix-dot" />IP transfer on final payment
          </span>
          <a className="ix-chip" style={accentVars('#0d9488')} href="mailto:orynez.team@gmail.com">
            <span className="ix-dot" />orynez.team@gmail.com
          </a>
        </div>
      </IxHero>

      <IxMarquee items={SECTIONS.map((s) => ({ label: s.label, href: `#${s.id}`, accent: s.accent }))} />

      <section className="ix-section">
        <div className="ix-container">
          <nav
            aria-label="Terms and conditions contents"
            style={{
              position: 'sticky', top: 72, zIndex: 5, display: 'flex', gap: 10,
              maxWidth: '100%',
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
                  Using this website means you accept the website terms here.
                  Engaging Orynez for paid work is governed by the accepted
                  proposal, Statement of Work (SOW), Master Services Agreement
                  (MSA) or product terms for that engagement, together with
                  these Terms. If there is a conflict, the signed engagement
                  document prevails for that engagement. Nothing in these
                  Terms limits rights that cannot be excluded under Indian
                  law, including consumer rights where they apply.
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
                <h2>3. Intellectual Property Rights</h2>
                <p>We uphold unambiguous, client-first IP ownership terms:</p>
                <div style={{
                  background: 'linear-gradient(135deg,#f7f3ff,#ecfdf5)',
                  border: '1px solid #e9defc', borderLeft: '4px solid #0d9488',
                  borderRadius: 18, padding: '24px 26px', margin: '24px 0',
                }}>
                  <h3 style={{ marginTop: 0 }}>Client Code &amp; Asset Transfer</h3>
                  <p style={{ margin: 0 }}>
                    On complete settlement of the agreed invoices, custom
                    application source code, design files and documentation
                    created specifically for the Client under an SOW are
                    assigned to the Client, except Orynez background IP,
                    third-party and open-source components, which remain under
                    their own licences.
                  </p>
                </div>
                <ul>
                  <li><strong>Custom Deliverables:</strong> Custom deliverables identified in the SOW are assigned to the Client on final payment for those deliverables.</li>
                  <li><strong>Orynez Pre-Existing Background IP:</strong> Orynez retains title to pre-existing internal frameworks, utility modules, and SaaS libraries. The Client receives a perpetual, worldwide, non-exclusive, royalty-free license to use incorporated background IP.</li>
                </ul>
              </section>

              <section id="client-responsibilities" style={anchor}>
                <h2>4. Client Obligations &amp; User Acceptance Testing (UAT)</h2>
                <p>Timely software execution depends on active client participation:</p>
                <ul>
                  <li><strong>Assets &amp; Access:</strong> Providing brand guidelines, content assets and required access through a secure method agreed with us. Do not send passwords or secret keys through ordinary email or chat.</li>
                  <li><strong>Designated Product Owner:</strong> Appointing an authorized Product Owner to conduct sprint demos and sign off on milestone acceptances.</li>
                  <li><strong>UAT Acceptance Window:</strong> Client has 10 business days post-milestone handover to complete User Acceptance Testing (UAT) and submit unified feedback.</li>
                </ul>
              </section>

              <section id="payment-milestones" style={anchor}>
                <h2>5. Fees, Taxes, Invoicing &amp; Refunds</h2>
                <p>Fees, milestones and payment schedules are specified in the applicable proposal, SOW, invoice or product checkout:</p>
                <ul>
                  <li><strong>Taxes:</strong> Fees are exclusive of GST and other applicable taxes unless stated otherwise. Tax invoices will be issued as required by Indian law.</li>
                  <li><strong>Payment due dates:</strong> Invoices are payable by the due date stated on the invoice or SOW.</li>
                  <li><strong>Late payment:</strong> Overdue amounts may attract interest as agreed in the SOW or permitted by law. After reasonable written notice, Orynez may pause work or suspend services for materially overdue invoices.</li>
                  <li><strong>Refunds:</strong> Fees for work already performed and accepted milestones are not refundable. Prepaid amounts for work not yet performed will be refunded or adjusted on a pro-rata basis, subject to the SOW and applicable law. Where a product is sold online, the price, taxes, delivery or access terms and refund or cancellation terms shown at checkout apply, consistent with the Consumer Protection Act, 2019 and the Consumer Protection (E-Commerce) Rules, 2020 where applicable.</li>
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
                <h2>7. Warranty, Support &amp; Availability</h2>
                <p>We stand behind our software engineering craftsmanship:</p>
                <ul>
                  <li><strong>Bug-fix warranty:</strong> The warranty period and scope are as agreed in the SOW, covering functional deviations from the approved specifications. New features and changes outside scope are handled through change requests.</li>
                  <li><strong>Availability:</strong> Any uptime or response-time commitment applies only where expressly agreed in the SOW or support plan. Third-party hosting and services are subject to their providers terms and availability.</li>
                </ul>
              </section>

              <section id="limitation-liability" style={anchor}>
                <h2>8. Limitation of Liability</h2>
                <p>
                  To the maximum extent permitted by law, neither party is
                  liable for indirect or consequential loss. Subject to the
                  SOW, Orynez&apos;s aggregate liability under an engagement is
                  limited to the fees paid for that engagement in the preceding
                  6 months. This limit does not apply to fraud, wilful
                  misconduct, death or personal injury caused by negligence,
                  infringement of the other party&apos;s intellectual property,
                  or liability that cannot be limited under Indian law.
                </p>
              </section>

              <section id="termination" style={anchor}>
                <h2>9. Contract Termination</h2>
                <p>
                  Termination rights and notice periods are as stated in the
                  MSA or SOW. On termination, the Client pays for completed
                  and accepted work and approved expenses up to the termination
                  date, and prepaid unused amounts are dealt with under
                  Section 5. Confidentiality, intellectual property, payment
                  for completed work and governing law survive termination.
                </p>
              </section>

              <section id="governing-law" style={anchor}>
                <h2>10. Governing Law, Disputes &amp; Grievance</h2>
                <p>
                  These Terms are governed by the laws of India. The parties
                  will first attempt good-faith negotiation for 30 days. If a
                  dispute is not resolved, it will be subject to the exclusive
                  jurisdiction of the competent courts at Chennai, Tamil Nadu,
                  unless the signed engagement document provides for
                  arbitration seated in Chennai under the Arbitration and
                  Conciliation Act, 1996.
                </p>
                <p>
                  For questions or grievances about these Terms or an Orynez
                  product or service, contact our Grievance Officer at{' '}
                  <a href="mailto:orynez.team@gmail.com?subject=Grievance">orynez.team@gmail.com</a>.
                  Orynez, Chennai, Tamil Nadu, India. We aim to acknowledge a
                  grievance within 48 hours and resolve it within 30 days, or
                  sooner where law requires.
                </p>
                <p>
                  Note for final publication: our registered office address,
                  GST and CIN details, if applicable, are to be confirmed and
                  added after review by Indian legal counsel. These Terms
                  should receive final legal review before being relied on as
                  a complete contract template.
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>

      <IxCTA
        title={<>Need custom enterprise <span className="ix-grad">MSA terms?</span></>}
        sub="Talk to us about tailored Master Services Agreements, custom SLAs, and enterprise vendor terms for your engagement."
        primaryLabel="Email orynez.team@gmail.com"
        primaryHref="mailto:orynez.team@gmail.com"
        secondaryLabel="Talk to Our Team"
        secondaryHref="/contact"
      />
    </div>
  );
}
