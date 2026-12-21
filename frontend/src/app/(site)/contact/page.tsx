'use client';

import React, { useState } from 'react';
import Link from 'next/link';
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
import { IxFaq, IxHead, IxHero, IxMotion } from '@/site/components/industrial';

const INQUIRY_OPTIONS = [
  'Custom Software',
  'Website Development',
  'Product Inquiry',
  'Digital Marketing',
  'Consulting',
  'Job Application',
];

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
    if (productParam) return 'Product Inquiry';
    if (!typeParam) return 'Custom Software';
    const raw = typeParam.trim();
    const match = INQUIRY_OPTIONS.find(
      (opt) => opt.toLowerCase() === raw.toLowerCase(),
    );
    if (match) return match;
    const lower = raw.toLowerCase();
    if (lower.includes('website') || lower.includes('web dev'))
      return 'Website Development';
    if (lower.includes('product') || lower.includes('saas'))
      return 'Product Inquiry';
    if (lower.includes('marketing') || lower.includes('growth'))
      return 'Digital Marketing';
    if (lower.includes('consult')) return 'Consulting';
    if (lower.includes('job') || lower.includes('career'))
      return 'Job Application';
    return 'Custom Software';
  })();

  const [inquiryType, setInquiryType] = useState<string>(initialInquiryType);
  const [selectedJob, setSelectedJob] = useState<string>(jobParam || '');
  const [selectedProduct, setSelectedProduct] = useState<string>(
    productParam || 'NahiQ',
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
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitSuccess(false);
    setSubmitError('');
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

    const GOOGLE_SHEET_URL =
      'https://script.google.com/macros/s/AKfycbykJmM6qBKLJG5CeAgROh48pbLj_Gl2-UQZ8jp3NDB7Dn9KSnIl1KTwif7f2oKSWIF_/exec';

    let detailValue = '';
    if (inquiryType === 'Product Inquiry') {
      detailValue = selectedProduct || 'NahiQ';
    } else if (inquiryType === 'Job Application') {
      detailValue = selectedJob || 'General Application';
    } else {
      const budgetSelect = (e.target as HTMLFormElement).elements.namedItem(
        'budgetSelect',
      ) as HTMLSelectElement | null;
      detailValue = budgetSelect?.value || '₹50,000 - ₹1,00,000';
    }

    const newLead = {
      id: Date.now().toString(),
      name: formData.name,
      email: formData.email,
      type: inquiryType,
      detail: detailValue,
      message: formData.message,
      date: new Date().toLocaleString(),
    };

    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead),
      });

      setFormData({ name: '', email: '', message: '', detail: '' });
      setIsSubmitting(false);
      setSubmitSuccess(true);
    } catch (error) {
      console.error('Google Sheets Error:', error);
      setSubmitError(
        'Your message could not be sent. Please email us directly at contact@orynez.com.',
      );
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText('contact@orynez.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const inquiryOptions = INQUIRY_OPTIONS;

  const faqs = [
    {
      q: 'What is your typical project timeline & engagement model?',
      a: 'Timelines depend on scope. After a discovery discussion we share a clear, milestone-driven plan and quote before work begins.',
    },
    {
      q: 'How fast do you respond to project inquiries?',
      a: 'We read every inquiry and reply as soon as we can during business hours. For anything urgent, email contact@orynez.com directly.',
    },
    {
      q: 'Do you provide post-launch support and maintenance?',
      a: 'Yes. We offer post-launch maintenance and support packages scoped to your product - ask us what fits your deployment.',
    },
    {
      q: 'Can I request a custom demo or free technical consultation?',
      a: "Absolutely. Select 'Consulting' or 'Custom Software' in the form, and our tech team will prepare a tailor-made roadmap session for your product idea.",
    },
  ];

  const quickLinks = [
    {
      label: 'Our Products',
      sub: 'NahiQ, Trivon, Rivaa & more',
      href: '/products',
      accent: '#7c3aed',
    },
    {
      label: 'Our Services',
      sub: 'Software, web & marketing',
      href: '/services',
      accent: '#f97316',
    },
    {
      label: 'Orynez Learn',
      sub: 'Practical tech education',
      href: '/learn',
      accent: '#0d9488',
    },
    {
      label: 'Careers',
      sub: 'Open positions & internships',
      href: '/careers',
      accent: '#db2777',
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
          label: 'Chennai, India · contact@orynez.com',
        }}
        eyebrow="Get in Touch · Let's Talk"
        title={
          <>
            Let&rsquo;s build something{' '}
            <span className="ix-grad">extraordinary</span>{' '}
            <span className="ix-outline">together.</span>
          </>
        }
        sub="Have a project in mind? Whether you need custom web applications, SaaS tools, digital marketing, or technical consulting - tell us about it below and we will reply by email.">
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
            sub="Fill out the form and we'll get back to you. Prefer email? Write to contact@orynez.com directly."
          />

          <div className="ix-grid-2" style={{ alignItems: 'start' }}>
            {/* FORM CARD */}
            <article
              className="ix-card ix-reveal ix-d1"
              style={accentVars('#7c3aed')}>
              <h3 className="ix-h3" style={{ fontSize: 26 }}>
                Send Us a Message
              </h3>
              <p>
                Fill out the form below and we&rsquo;ll get back to you with a
                detailed proposal.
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
                  <span>
                    Thank you! Your message has been sent successfully. We will
                    contact you shortly.
                  </span>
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
                  {submitError}{' '}
                  <a
                    href="mailto:contact@orynez.com"
                    style={{ color: '#7c3aed', fontWeight: 700 }}>
                    Email contact@orynez.com
                  </a>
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
                      placeholder="e.g. Sarah Jenkins"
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
                      placeholder="sarah@company.com"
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
                  {inquiryType === 'Product Inquiry' ? (
                    <>
                      <label htmlFor="contact-product">Select Product</label>
                      <select
                        name="productSelect"
                        id="contact-product"
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}>
                        <option value="NahiQ">
                          NahiQ (Restaurant Ordering)
                        </option>
                        <option value="Orynez Learn">
                          Orynez Learn (Learning Platform)
                        </option>
                        <option value="Rivaa">
                          Rivaa (Salon & Beauty ERP)
                        </option>
                        <option value="Orynez Daily">
                          Orynez Daily (Subscription Ordering)
                        </option>
                        <option value="Unifloq">
                          Unifloq (Business Operations)
                        </option>
                        <option value="Trivon">
                          Trivon (Smart PG Management)
                        </option>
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
                      <label htmlFor="contact-budget">
                        Estimated Budget Range
                      </label>
                      <select name="budgetSelect" id="contact-budget">
                        <option>₹50,000 - ₹1,00,000</option>
                        <option>₹1,00,000 - ₹5,00,000</option>
                        <option>₹5,00,000+</option>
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
                    placeholder="Tell us about your project requirements, target goals, or key questions..."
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
                    'Sending Proposal Request...'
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
                  <a href="mailto:contact@orynez.com" className="ix-link">
                    contact@orynez.com
                  </a>
                </p>
              </form>
            </article>

            {/* INFO CARDS */}
            <div style={{ display: 'grid', gap: 24 }}>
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
                  style={{ fontSize: 24, wordBreak: 'break-all' }}>
                  contact@orynez.com
                </h3>
                <p>
                  Reach our technical leads directly for urgent RFPs or
                  strategic partnerships.
                </p>
                <div className="ix-cta-row">
                  <a
                    href="mailto:contact@orynez.com"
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
                  Pine 1203, Krishnaveni Nagar, Vengavasal, Tamil Nadu 600126.
                  (Remote-first team operating globally).
                </p>
              </article>

              <article
                className="ix-card ix-reveal ix-d4"
                style={accentVars('#0d9488')}>
                <span
                  className="ix-tag"
                  style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                  Quick Links
                </span>
                <div style={{ display: 'grid', gap: 6 }}>
                  {quickLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                        padding: '12px 14px',
                        borderRadius: 14,
                        textDecoration: 'none',
                        border: '1px solid #f0ebfb',
                      }}>
                      <span>
                        <strong
                          style={{
                            display: 'block',
                            fontSize: 15,
                            color: '#17132b',
                          }}>
                          {link.label}
                        </strong>
                        <span
                          style={{
                            fontSize: 13,
                            color: '#7a7694',
                            fontWeight: 600,
                          }}>
                          {link.sub}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={18}
                        strokeWidth={2.4}
                        color={link.accent}
                        style={{ flex: 'none' }}
                      />
                    </Link>
                  ))}
                </div>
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
