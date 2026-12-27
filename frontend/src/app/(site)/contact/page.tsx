'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { IxFaq, IxHead, IxHero, IxMarquee, IxMotion } from '@/site/components/industrial';
import { GOOGLE_SHEET_URL, getSheetTimestamp } from '@/site/config';

const INQUIRY_OPTIONS = [
  'Sales / Hire us',
  'Learning / Course access',
  'Partnerships',
  'Support',
  'Product enquiry',
];

/* Only the five approved products. */
const PRODUCT_OPTIONS = [
  { value: 'NahiQ', label: 'NahiQ (Restaurant Ordering Platform)' },
  { value: 'Orynez Learn', label: 'Orynez Learn (Learning Management System)' },
  { value: 'Rivaa', label: 'Rivaa (Salon & Beauty ERP)' },
  { value: 'Unifloq', label: 'Unifloq (All-in-One Operations Platform)' },
  { value: 'Trivon', label: 'Trivon (Smart PG Management)' },
];

const DETAIL_OPTIONS: Record<string, { label: string; options: string[] }> = {
  'Sales / Hire us': {
    label: 'Preferred Timeline',
    options: [
      'Start within 2 weeks',
      'Start within 1 to 2 months',
      'Flexible timeline',
    ],
  },
  'Learning / Course access': {
    label: 'Learning Enquiry Type',
    options: [
      'Python Programming course access',
      'Upcoming workshop interest',
      'General Orynez Learn enquiry',
    ],
  },
  Partnerships: {
    label: 'Partnership Type',
    options: [
      'Business partnership',
      'Technology partnership',
      'Education partnership',
      'Other partnership',
    ],
  },
  Support: {
    label: 'Support Type',
    options: [
      'Product support',
      'Course access help',
      'Website or service support',
      'Other support',
    ],
  },
};

const accentVars = (accent: string) =>
  ({
    '--ix-accent': accent,
    '--ix-soft': `${accent}14`,
  }) as React.CSSProperties;

function ContactFormContent() {
  const searchParams = useSearchParams();
  const jobParam = searchParams.get('job');
  const productParam = searchParams.get('product');
  const typeParam = searchParams.get('type') || searchParams.get('service');
  const industryParam = searchParams.get('industry');
  const subjectParam = searchParams.get('subject');

  const initialInquiryType = (() => {
    if (jobParam) return 'Job Application';
    if (productParam) return 'Product enquiry';
    const subject = (subjectParam || '').replace(/\+/g, ' ').toLowerCase();
    if (
      subject.includes('learn') ||
      subject.includes('workshop') ||
      subject.includes('course')
    )
      return 'Learning / Course access';
    if (!typeParam) return 'Sales / Hire us';
    const raw = typeParam.trim();
    const match = INQUIRY_OPTIONS.find(
      (opt) => opt.toLowerCase() === raw.toLowerCase(),
    );
    if (match) return match;
    const lower = raw.toLowerCase();
    if (lower.includes('job') || lower.includes('career'))
      return 'Job Application';
    if (lower.includes('product') || lower.includes('saas'))
      return 'Product enquiry';
    if (
      lower.includes('learn') ||
      lower.includes('course') ||
      lower.includes('workshop')
    )
      return 'Learning / Course access';
    if (lower.includes('partner')) return 'Partnerships';
    if (lower.includes('support')) return 'Support';
    /* Legacy service links (Custom Software, Website Development,
       Digital Marketing, Consulting) route to Sales. */
    return 'Sales / Hire us';
  })();

  const [inquiryType, setInquiryType] = useState<string>(initialInquiryType);
  const [selectedJob, setSelectedJob] = useState<string>(jobParam || '');
  const [selectedProduct, setSelectedProduct] = useState<string>(
    PRODUCT_OPTIONS.some((opt) => opt.value === productParam)
      ? (productParam as string)
      : 'NahiQ',
  );
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: industryParam
      ? `Inquiring about custom solutions for ${industryParam}.`
      : subjectParam
        ? `Inquiring regarding: ${subjectParam.replace(/\+/g, ' ')}.`
        : '',
    detail: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [showEmailFallback, setShowEmailFallback] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitSuccess('');
    setSubmitError('');
    setShowEmailFallback(false);
    if (formData.name.trim().length < 2) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (formData.message.trim().length < 10) {
      setSubmitError(
        'Please add a few details (at least 10 characters) so we can help.',
      );
      return;
    }
    setIsSubmitting(true);

    let detailValue = '';
    if (inquiryType === 'Product enquiry') {
      detailValue = selectedProduct || 'NahiQ';
    } else if (inquiryType === 'Job Application') {
      detailValue = selectedJob || 'General Application';
    } else {
      const detailSelect = (e.target as HTMLFormElement).elements.namedItem(
        'detailSelect',
      ) as HTMLSelectElement | null;
      detailValue =
        detailSelect?.value ||
        DETAIL_OPTIONS[inquiryType]?.options[0] ||
        inquiryType;
    }

    const { date, time, submittedAt } = getSheetTimestamp();
    const newLead = {
      sheet: 'Contact Form',
      id: Date.now().toString(),
      name: formData.name.trim(),
      email: formData.email.trim(),
      type: inquiryType,
      detail: detailValue,
      message: formData.message.trim(),
      date,
      time,
      submittedAt,
    };

    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(newLead),
      });

      setFormData({ name: '', email: '', message: '', detail: '' });
      setIsSubmitting(false);
      setSubmitSuccess(
        `Thank you. Your ${inquiryType} message has been sent successfully. We will reply to your email address.`,
      );
    } catch (error) {
      console.error('Google Sheets Error:', error);
      setSubmitError(
        'Your message could not be sent. Please try again, or email us directly.',
      );
      setShowEmailFallback(true);
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText('orynez.team@gmail.com');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setSubmitError(
        'Copying did not work in this browser. Please email us directly.',
      );
      setShowEmailFallback(true);
    }
  };

  /* Job Application only appears when arriving from a careers link, so the
     public routing categories stay the five listed above. */
  const inquiryOptions =
    initialInquiryType === 'Job Application'
      ? [...INQUIRY_OPTIONS, 'Job Application']
      : INQUIRY_OPTIONS;

  const faqs = [
    {
      q: 'What is your typical project timeline & engagement model?',
      a: 'Timelines depend on scope. After a discovery discussion we share a clear, milestone-driven plan and quote before work begins.',
    },
    {
      q: 'How fast do you respond to project inquiries?',
      a: 'We read every inquiry and reply as soon as we can during business hours. For anything urgent, email orynez.team@gmail.com directly.',
    },
    {
      q: 'Do you provide post-launch support and maintenance?',
      a: 'Yes. We offer post-launch maintenance and support packages scoped to your product - ask us what fits your deployment.',
    },
    {
      q: 'Can I request a custom demo or free technical consultation?',
      a: "Yes. Select 'Sales / Hire us' for a project or consultation, 'Product enquiry' for a product demo, or 'Learning / Course access' for courses and workshops, and tell us what you need.",
    },
  ];


  return (
    <div className="ix-wrap">
      <IxMotion />

      <IxHero
        center
        num="07"
        ghost="Hello"
        image={{
          src: '/site/we.webp',
          alt: 'The Orynez team',
          label: 'Chennai, India · orynez.team@gmail.com',
        }}
        eyebrow="Get in Touch · Let's Talk"
        title={
          <>
            Let&rsquo;s build something{' '}
            <span className="ix-grad">extraordinary</span>{' '}
            <span className="ix-outline">together.</span>
          </>
        }
        sub="Choose the right route below: Sales / Hire us, Learning / Course access, Partnerships, Support, or Product enquiry. Tell us what you need and we will reply by email.">
        <div className="ix-chips ix-reveal ix-d3">
          {inquiryOptions.map((opt, i) => (
            <button
              key={opt}
              type="button"
              className="ix-chip"
              style={{
                ...accentVars(
                  [
                    '#7c3aed',
                    '#f97316',
                    '#0d9488',
                    '#db2777',
                    '#2563eb',
                    '#9333ea',
                  ][i],
                ),
                cursor: 'pointer',
                fontFamily: 'inherit',
                ...(inquiryType === opt
                  ? {
                      borderColor: '#7c3aed',
                      background: '#f1eaff',
                      color: '#4c1d95',
                    }
                  : {}),
              }}
              onClick={() => setInquiryType(opt)}>
              <span className="ix-dot" />
              {opt}
            </button>
          ))}
        </div>
      </IxHero>
      <IxMarquee items={[{label:"Sales / Hire us"},{label:"Learning / Course access"},{label:"Partnerships"},{label:"Support"},{label:"Product enquiry"},{label:"Chennai, India"}]} />

      {/* (01) Form + info */}
      <section className="ix-section" style={{ paddingTop: 72 }}>
        <div className="ix-container">
          <IxHead
            num="01"
            label="Send a Message"
            title={
              <>
                Tell us what you&rsquo;re{' '}
                <span className="ix-outline">working on.</span>
              </>
            }
            sub="Fill out the form and we'll get back to you. Prefer email? Write to orynez.team@gmail.com directly."
          />

          <div className="ix-contact-grid">
            {/* FORM CARD */}
            <article
              className="ix-card ix-contact-form-card ix-reveal ix-d1"
              style={accentVars('#7c3aed')}>
              <h3 className="ix-h3" style={{ fontSize: 26 }}>
                Send Us a Message
              </h3>
              <p>
                Fill out the form below and we&rsquo;ll reply by email. For
                course access, tell us which course or workshop you mean.
              </p>

              {submitSuccess && (
                <div
                  role="status"
                  style={{
                    padding: '16px 20px',
                    borderRadius: 14,
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    color: '#065f46',
                    fontSize: 14,
                    fontWeight: 600,
                    marginBottom: 24,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}>
                  <CheckCircle2
                    size={19}
                    strokeWidth={2.4}
                    style={{ flex: 'none' }}
                  />
                  <span>{submitSuccess}</span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  style={{
                    marginBottom: 24,
                    padding: '14px 18px',
                    borderRadius: 14,
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#991b1b',
                    fontSize: 14,
                    fontWeight: 600,
                  }}>
                  {submitError}
                  {showEmailFallback && (
                    <>
                      {' '}
                      <a
                        href="mailto:orynez.team@gmail.com"
                        style={{ color: '#7c3aed', fontWeight: 700 }}>
                        Email orynez.team@gmail.com
                      </a>
                    </>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="ix-form">
                {/* INQUIRY TYPE SELECT DROPDOWN */}
                <div className="ix-field">
                  <label htmlFor="contact-inquiry">
                    What can we help you with?
                  </label>
                  <select
                    name="inquirySelect"
                    id="contact-inquiry"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}>
                    {inquiryOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ix-form-2">
                  <div className="ix-field">
                    <label htmlFor="contact-name">Your Full Name</label>
                    <input
                      type="text"
                      id="contact-name"
                      placeholder="Your name"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="ix-field">
                    <label htmlFor="contact-email">Email Address</label>
                    <input
                      type="email"
                      id="contact-email"
                      placeholder="you@company.com"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* DYNAMIC FIELD BASED ON INQUIRY TYPE */}
                <div className="ix-field">
                  {inquiryType === 'Product enquiry' ? (
                    <>
                      <label htmlFor="contact-product">Select Product</label>
                      <select
                        name="productSelect"
                        id="contact-product"
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}>
                        {PRODUCT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </>
                  ) : inquiryType === 'Job Application' ? (
                    <>
                      <label htmlFor="contact-job">Select Position</label>
                      <select
                        value={selectedJob}
                        name="jobSelect"
                        id="contact-job"
                        onChange={(e) => setSelectedJob(e.target.value)}>
                        <option value="">Choose a position...</option>
                        <option>Senior Full Stack Engineer</option>
                        <option>UI/UX Product Designer</option>
                        <option>Backend Specialist (Node/Go)</option>
                        <option>Full Stack Developer Intern</option>
                        <option>Digital Marketing Specialist</option>
                      </select>
                    </>
                  ) : (
                    <>
                      <label htmlFor="contact-detail">
                        {DETAIL_OPTIONS[inquiryType]?.label || 'Details'}
                      </label>
                      <select
                        name="detailSelect"
                        id="contact-detail"
                        key={inquiryType}
                        defaultValue={
                          inquiryType === 'Learning / Course access' &&
                          (subjectParam || '')
                            .replace(/\+/g, ' ')
                            .toLowerCase()
                            .includes('workshop')
                            ? 'Upcoming workshop interest'
                            : undefined
                        }>
                        {(DETAIL_OPTIONS[inquiryType]?.options || []).map(
                          (opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ),
                        )}
                      </select>
                    </>
                  )}
                </div>

                <div className="ix-field">
                  <label htmlFor="contact-message">
                    Project Details & Goals
                  </label>
                  <textarea
                    id="contact-message"
                    placeholder="Tell us what you need: your project, course access request, partnership, support issue, or product question..."
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <button
                  type="submit"
                  className="ix-btn ix-btn-primary"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    opacity: isSubmitting ? 0.7 : 1,
                    cursor: isSubmitting ? 'wait' : 'pointer',
                  }}
                  disabled={isSubmitting}>
                  {isSubmitting ? (
                    'Sending your message...'
                  ) : (
                    <>
                      Send Message <Send size={16} strokeWidth={2.6} />
                    </>
                  )}
                </button>
                <p
                  style={{
                    margin: 0,
                    fontSize: 13.5,
                    color: '#7a7694',
                    textAlign: 'center',
                  }}>
                  Prefer email? Write to{' '}
                  <a href="mailto:orynez.team@gmail.com" className="ix-link">
                    orynez.team@gmail.com
                  </a>
                </p>
              </form>
            </article>

            {/* INFO CARDS */}
            <div className="ix-contact-side">
              <article
                className="ix-card ix-reveal ix-d2"
                style={accentVars('#7c3aed')}>
                <div className="ix-icon">
                  <Mail size={24} strokeWidth={2.2} />
                </div>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
                  Direct Email
                </span>
                <h3
                  className="ix-h3"
                  style={{ fontSize: 'clamp(17px, 4.6vw, 24px)', overflowWrap: 'anywhere' }}>
                  orynez.team@gmail.com
                </h3>
                <p>
                  Reach us directly for sales, learning, partnerships, support
                  or product enquiries.
                </p>
                <div className="ix-cta-row">
                  <a
                    href="mailto:orynez.team@gmail.com"
                    className="ix-btn ix-btn-primary"
                    style={{ padding: '12px 22px' }}>
                    Email Us <ArrowUpRight size={15} strokeWidth={2.6} />
                  </a>
                  <button
                    type="button"
                    onClick={copyToClipboard}
                    className="ix-btn ix-btn-ghost"
                    style={{
                      padding: '12px 22px',
                      fontFamily: 'inherit',
                      ...(copiedEmail
                        ? {
                            background: '#ecfdf5',
                            borderColor: '#a7f3d0',
                            color: '#065f46',
                          }
                        : {}),
                    }}>
                    {copiedEmail ? (
                      <>
                        Copied <Check size={15} strokeWidth={3} />
                      </>
                    ) : (
                      <>
                        Copy Email <Copy size={15} strokeWidth={2.4} />
                      </>
                    )}
                  </button>
                </div>
              </article>

              <article
                className="ix-card ix-reveal ix-d3"
                style={accentVars('#f97316')}>
                <div className="ix-icon">
                  <MapPin size={24} strokeWidth={2.2} />
                </div>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
                  Headquarters
                </span>
                <h3 className="ix-h3" style={{ fontSize: 24 }}>
                  Chennai, India
                </h3>
                <p style={{ margin: 0 }}>
                  Chennai, Tamil Nadu, India. Remote-first team operating globally.
                </p>
              </article>

            </div>
          </div>
        </div>
      </section>

      {/* (02) FAQ */}
      <section className="ix-section ix-tint">
        <div className="ix-container">
          <IxHead
            num="02"
            label="Common Questions"
            title={
              <>
                Everything you <span className="ix-grad">need to know.</span>
              </>
            }
            center
          />
          <IxFaq items={faqs} />
        </div>
      </section>
    </div>
  );
}

export default function ContactPage() {
  return (
    <React.Suspense
      fallback={
        <div
          className="ix-wrap"
          style={{ padding: '200px 24px 140px', textAlign: 'center' }}>
          <span className="ix-eyebrow">Contact</span>
          <p className="ix-sub" style={{ margin: '20px auto 0' }}>
            Loading contact page…
          </p>
        </div>
      }>
      <ContactFormContent />
    </React.Suspense>
  );
}
