'use client';
import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Award,
  BadgeCheck,
  Ban,
  BookOpen,
  Copy,
  Download,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api, fmtDate } from '@/lib/api';
import { IMAGES } from '@/lib/images';
import { Shell, PageHeader, BrandLockup } from '@/components/layout';
import {
  Button,
  ButtonLink,
  EmptyState,
  ErrorState,
  FadeIn,
  Skeleton,
  Stagger,
  StaggerItem,
} from '@/components/ui';
import { useToast } from '@/components/toast';
import {
  CertificateArt,
  ConfettiBurst,
  EmptyCertArt,
  Float,
  OrbitDecor,
  TrophyArt,
} from '@/components/illustrations';

export type Certificate = {
  id: string;
  certificate_id: string;
  student_name: string;
  course_title: string;
  issued_at: string;
  status?: string;
  template_name?: string | null;
  template_file_url?: string | null;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
export function templateDownloadUrl(cert: Certificate): string | null {
  if (!cert.template_file_url) return null;
  return cert.template_file_url.startsWith('http')
    ? cert.template_file_url
    : `${API_BASE}${cert.template_file_url}`;
}

/**
 * Premium printable-looking certificate.
 * White stock, violet→blue gradient frame, gold seal with ribbons,
 * logo, recipient, course, issue date, certificate ID and verify line.
 */
export function CertificateCard({ cert }: { cert: Certificate }) {
  return (
    <div className="bg-rainbow-gradient rounded-3xl p-[3px] shadow-pop transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-white text-center text-slate-900">
        {/* faint watermark + corner flourishes */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.05]">
          <Award className="h-72 w-72 text-brand-700" />
        </div>
        <div
          aria-hidden
          className="bg-brand-gradient absolute left-0 top-0 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-15 blur-xl"
        />
        <div
          aria-hidden
          className="absolute bottom-0 right-0 h-24 w-24 translate-x-1/2 translate-y-1/2 rounded-full bg-accent-400 opacity-15 blur-xl"
        />

        <div className="relative m-3 rounded-[1.4rem] border border-brand-200 px-5 py-8 sm:m-4 sm:px-8 sm:py-10">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-1.5 rounded-[1.15rem] border border-brand-100"
          />

          <div className="relative">
            <div className="flex justify-center">
              <BrandLockup size="lg" />
            </div>

            <p className="gradient-text-light mt-5 text-[11px] font-extrabold uppercase tracking-[0.34em] sm:text-xs">
              Certificate of Completion
            </p>
            <div
              aria-hidden
              className="mx-auto mt-3 flex max-w-[190px] items-center gap-2">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-brand-400" />
              <Sparkles className="h-3.5 w-3.5 text-brand-500" />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-brand-400" />
            </div>

            <p className="mt-6 text-sm text-slate-500">
              This certificate is proudly presented to
            </p>
            <p className="mt-2 break-words font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {cert.student_name}
            </p>

            <p className="mt-5 text-sm text-slate-500">
              for successfully completing
            </p>
            <p className="gradient-text-light mx-auto mt-1.5 max-w-md break-words font-display text-xl font-extrabold leading-snug sm:text-2xl">
              {cert.course_title}
            </p>

            {/* seal & authorized signature row */}
            <div className="mx-auto mt-7 grid max-w-lg grid-cols-1 items-end gap-6 min-[480px]:grid-cols-[1fr_auto_1fr]">
              <div className="text-center min-[480px]:text-left">
                <div className="flex h-14 items-end justify-center border-b border-dashed border-slate-300 pb-1 min-[480px]:justify-start">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/brand_assets/founder-signature.png?v=2"
                    alt="Authorized signature"
                    className="max-h-14 w-auto object-contain"
                    draggable={false}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-600">
                  Authorized Signatory
                </p>
                <p className="text-[10.5px] font-medium text-slate-400">
                  Founder · Orynez Learn
                </p>
              </div>

              <div className="relative mx-auto h-24 w-24 shrink-0" aria-hidden>
                <span className="absolute left-1/2 top-14 h-12 w-5 -translate-x-[130%] rotate-[18deg] rounded-b-md bg-gradient-to-b from-brand-600 to-brand-800" />
                <span className="absolute left-1/2 top-14 h-12 w-5 translate-x-[30%] -rotate-[18deg] rounded-b-md bg-gradient-to-b from-accent-500 to-accent-600" />
                <span className="absolute inset-x-0 top-0 mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 shadow-lift ring-4 ring-amber-100">
                  <span className="flex h-[54px] w-[54px] items-center justify-center rounded-full border-2 border-dashed border-white/70 text-white">
                    <Award className="h-7 w-7" />
                  </span>
                </span>
              </div>

              <div className="text-center min-[480px]:text-right">
                <div className="flex h-14 items-end justify-center border-b border-dashed border-slate-300 pb-1 min-[480px]:justify-end">
                  <span className="font-display text-sm font-bold text-brand-700">
                    {fmtDate(cert.issued_at)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-600">
                  Date Issued
                </p>
                <p className="text-[10.5px] font-medium text-slate-400">
                  Verified Online
                </p>
              </div>
            </div>

            <dl className="mx-auto mt-4 grid max-w-lg grid-cols-1 gap-4 border-t border-slate-200 pt-5 text-left min-[480px]:grid-cols-3">
              <div>
                <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                  Completion date
                </dt>
                <dd className="mt-1 text-sm font-extrabold">
                  {fmtDate(cert.issued_at)}
                </dd>
              </div>
              <div className="min-[480px]:text-center">
                <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                  Certificate ID
                </dt>
                <dd className="mt-1 break-all font-mono text-[13px] font-bold">
                  {cert.certificate_id}
                </dd>
              </div>
              <div className="min-[480px]:text-right">
                <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                  Status
                </dt>
                <dd
                  className={`mt-1 inline-flex items-center gap-1 text-sm font-extrabold ${
                    cert.status === 'revoked'
                      ? 'text-rose-600'
                      : 'text-emerald-600'
                  }`}>
                  {cert.status === 'revoked' ? (
                    <>
                      <Ban className="h-4.5 w-4.5" /> Revoked
                    </>
                  ) : (
                    <>
                      <BadgeCheck className="h-4.5 w-4.5" /> Verified
                    </>
                  )}
                </dd>
              </div>
            </dl>

            <p className="mt-6 break-all text-xs leading-relaxed text-slate-400">
              Orynez Learn · Learn. Grow. Achieve.
              <span className="block">
                Verify this certificate at{' '}
                <span className="font-bold text-brand-600">
                  /verify/{cert.certificate_id}
                </span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CertificatesPage() {
  const toast = useToast();
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api('/api/student/certificates')
      .then((d) => setCerts(d as Certificate[]))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  async function copyId(cert: Certificate) {
    try {
      await navigator.clipboard.writeText(cert.certificate_id);
      toast.success('Certificate ID copied', cert.certificate_id);
    } catch {
      toast.error(
        'Could not copy',
        'Copy the ID from the certificate manually.',
      );
    }
  }

  return (
    <Shell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <PageHeader
            tone="light"
            eyebrow="Student portal"
            title="My Certificates"
            subtitle="Certificates you have earned. Share the ID with anyone - they can verify it online in seconds."
          />
        </div>
        <Float className="hidden w-36 shrink-0 sm:block lg:w-44">
          <CertificateArt className="h-auto w-full" />
        </Float>
      </div>

      {loading ? (
        <div
          className="grid gap-6 lg:grid-cols-2"
          aria-busy="true"
          aria-label="Loading certificates">
          <Skeleton tone="light" className="h-[380px] !rounded-2xl" />
          <Skeleton
            tone="light"
            className="hidden h-[380px] !rounded-2xl lg:block"
          />
        </div>
      ) : error ? (
        <ErrorState tone="light" message={error} onRetry={load} />
      ) : certs.length === 0 ? (
        <div className="grid items-stretch gap-5 lg:grid-cols-[1.2fr_1fr]">
          <EmptyState
            tone="light"
            illustration={<EmptyCertArt className="h-auto w-full" />}
            title="No certificates yet"
            body="Complete a course to 100% and your verified Orynez Learn certificate will appear here, ready to share."
            action={
              <ButtonLink href="/my-courses">
                <BookOpen className="h-4 w-4" /> Continue a course
              </ButtonLink>
            }
          />
          <div className="ring-gradient relative overflow-hidden rounded-2xl shadow-card">
            <Image
              src={IMAGES.graduation}
              alt="Graduates celebrating"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover opacity-15"
            />
            <div aria-hidden className="absolute inset-0 bg-rainbow-soft" />
            <OrbitDecor className="pointer-events-none absolute -right-8 -top-8 w-48 opacity-70" />
            <div className="relative flex h-full min-h-[240px] flex-col justify-end p-5">
              <div className="mb-2 w-32">
                <Float>
                  <TrophyArt className="h-auto w-full" />
                </Float>
              </div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Your first certificate is close
              </h2>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-600">
                Every finished episode moves you closer. Finish a course and
                earn a certificate with a unique, verifiable ID.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <FadeIn>
            <div className="bg-rainbow-soft mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-line p-5 shadow-card">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lift">
                <Award className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-extrabold leading-tight text-slate-900">
                  {certs.length} certificate{certs.length === 1 ? '' : 's'}{' '}
                  earned
                </p>
                <p className="text-sm text-slate-600">
                  Each one carries a unique ID that employers can verify on the
                  public verification page.
                </p>
              </div>
              <ButtonLink href="/verify" variant="light" className="shrink-0">
                <ShieldCheck className="h-4 w-4" /> Verify a certificate
              </ButtonLink>
            </div>
          </FadeIn>

          <Stagger className="grid items-start gap-6 xl:grid-cols-2">
            {certs.map((c, i) => (
              <StaggerItem key={c.id}>
                <div className="relative">
                  {i === 0 && <ConfettiBurst />}
                  <CertificateCard cert={c} />
                </div>
                {c.status === 'revoked' && (
                  <p className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 ring-1 ring-inset ring-rose-200">
                    <Ban className="h-4 w-4 shrink-0" />
                    This certificate has been revoked and no longer verifies.
                    Contact your administrator if this is a mistake.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap justify-end gap-2.5">
                  {templateDownloadUrl(c) && c.status !== 'revoked' && (
                    <ButtonLink
                      href={templateDownloadUrl(c) as string}
                      variant="light">
                      <Download className="h-4 w-4" /> Download certificate
                    </ButtonLink>
                  )}
                  <Button variant="ghost" onClick={() => copyId(c)}>
                    <Copy className="h-4 w-4" /> Copy ID
                  </Button>
                  <ButtonLink
                    href={`/verify/${c.certificate_id}`}
                    variant="light">
                    <ShieldCheck className="h-4 w-4" /> Verify online
                    <ExternalLink className="h-3.5 w-3.5" />
                  </ButtonLink>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </>
      )}
    </Shell>
  );
}
