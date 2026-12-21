'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Award,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Hash,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { fmtDate } from '@/lib/api';
import { IMAGES } from '@/lib/images';
import { Logo, OrynezWebsiteLink } from '@/components/layout';
import { Avatar, Button, ButtonLink, FadeIn } from '@/components/ui';
import {
  CertificateArt,
  ConfettiBurst,
  EmptyCertArt,
  Float,
  OrbitDecor,
  SuccessArt,
} from '@/components/illustrations';

type VerifyResult = {
  student_name: string;
  course_title: string;
  completion_percent: number;
  issued_at: string;
};

export default function VerifyPage({ initialId = '' }: { initialId?: string }) {
  const [id, setId] = useState(initialId);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const autoRan = useRef(false);

  const verify = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      const certId = id.trim();
      if (!certId) {
        setError('Enter a certificate ID to verify it.');
        setResult(null);
        setChecked(true);
        return;
      }
      setBusy(true);
      setError('');
      setResult(null);
      try {
        const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const r = await fetch(
          `${API}/api/public/certificates/verify/${encodeURIComponent(certId)}`,
        );
        const j = await r.json();
        if (!r.ok) throw new Error('Certificate not found');
        if (j.data && j.data.valid === false) {
          throw new Error(
            'This certificate has been revoked and is no longer valid.',
          );
        }
        setResult(j.data as VerifyResult);
      } catch (err) {
        setError(
          err instanceof Error && err.message.includes('revoked')
            ? err.message
            : 'No certificate matches that ID. Check the ID and try again.',
        );
      } finally {
        setBusy(false);
        setChecked(true);
      }
    },
    [id],
  );

  useEffect(() => {
    if (initialId && !autoRan.current) {
      autoRan.current = true;
      void verify();
    }
    // Auto-verify once on mount when an ID arrives in the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-portal relative min-h-screen overflow-x-clip text-slate-900">
      <div
        aria-hidden
        className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40"
      />

      <header className="relative border-b border-line bg-white/85 shadow-card backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6">
          <Logo size="md" />
          <ButtonLink
            href="/login"
            size="sm"
            className="sm:!px-5 sm:!py-2.5 sm:!text-sm">
            Sign in
          </ButtonLink>
        </div>
      </header>

      <main className="relative mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        {/* ---------- Hero banner ---------- */}
        <FadeIn>
          <div className="ring-gradient relative overflow-hidden rounded-3xl shadow-pop">
            <Image
              src={IMAGES.graduation}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover opacity-15"
              priority
            />
            <div aria-hidden className="absolute inset-0 bg-rainbow-soft" />
            <OrbitDecor className="pointer-events-none absolute -right-8 -top-8 w-56 opacity-70" />
            <div className="relative flex items-center justify-between gap-4 p-5 sm:p-7">
              <div className="min-w-0">
                <span className="border border-line bg-white shadow-card inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-600">
                  <ShieldCheck className="h-3.5 w-3.5" /> Public verification
                </span>
                <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Verify a <span className="gradient-text">certificate</span>
                </h1>
                <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-slate-600">
                  Enter the unique ID printed on an Orynez Learn certificate to
                  confirm it was genuinely issued.
                </p>
              </div>
              <div className="hidden w-36 shrink-0 sm:block">
                <Float>
                  <CertificateArt className="h-auto w-full" />
                </Float>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* ---------- Search card ---------- */}
        <FadeIn delay={0.08}>
          <form
            onSubmit={verify}
            className="border border-line bg-white/95 shadow-card mt-5 rounded-2xl p-5 shadow-lift sm:p-6">
            <label
              htmlFor="cert-id"
              className="text-sm font-bold text-slate-800">
              Certificate ID
            </label>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                <input
                  id="cert-id"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  placeholder="e.g. OL-2026-ABC123"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Certificate ID"
                  className="h-11 w-full rounded-xl border border-line bg-slate-50 pl-11 pr-3.5 font-mono text-sm font-semibold tracking-wide text-slate-900 outline-none transition placeholder:font-sans placeholder:text-slate-500 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                loading={busy}
                className="shrink-0">
                {!busy && <Search className="h-4.5 w-4.5" />}
                {busy ? 'Verifying…' : 'Verify'}
              </Button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[13px] text-slate-500">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              Verification shows only the certificate facts - no student account
              information is exposed.
            </p>
          </form>
        </FadeIn>

        {/* ---------- Result: valid ---------- */}
        {checked && result && (
          <FadeIn delay={0.05}>
            <section
              aria-live="polite"
              className="relative mt-5 overflow-hidden rounded-3xl border border-emerald-200 bg-emerald-50 p-5 shadow-lift sm:p-6">
              <ConfettiBurst />
              <div
                aria-hidden
                className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-emerald-300/30 blur-3xl"
              />
              <div className="relative flex flex-wrap items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lift">
                  <BadgeCheck className="h-8 w-8" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-2xl font-extrabold text-emerald-700">
                    Valid certificate
                  </h2>
                  <p className="text-sm text-slate-600">
                    This certificate was issued by Orynez Learn.
                  </p>
                </div>
                <div className="hidden w-28 shrink-0 md:block">
                  <SuccessArt className="h-auto w-full" />
                </div>
              </div>

              <dl className="relative mt-5 grid gap-3 sm:grid-cols-2">
                <div className="border border-line bg-white shadow-card rounded-2xl p-4">
                  <dt className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                    <User className="h-3.5 w-3.5" /> Recipient
                  </dt>
                  <dd className="mt-2 flex items-center gap-2.5">
                    <Avatar name={result.student_name} size={34} />
                    <span className="min-w-0 truncate font-display text-lg font-bold text-slate-900">
                      {result.student_name}
                    </span>
                  </dd>
                </div>
                <div className="border border-line bg-white shadow-card rounded-2xl p-4">
                  <dt className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                    <BookOpen className="h-3.5 w-3.5" /> Course
                  </dt>
                  <dd className="mt-2 font-display text-lg font-bold leading-snug text-slate-900">
                    {result.course_title}
                  </dd>
                </div>
                <div className="border border-line bg-white shadow-card rounded-2xl p-4">
                  <dt className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                    <Award className="h-3.5 w-3.5" /> Completion
                  </dt>
                  <dd className="mt-2 font-display text-lg font-bold text-slate-900">
                    {Math.round(result.completion_percent)}%
                    <span className="ml-2 text-sm font-semibold text-emerald-600">
                      of the course
                    </span>
                  </dd>
                </div>
                <div className="border border-line bg-white shadow-card rounded-2xl p-4">
                  <dt className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                    <CalendarDays className="h-3.5 w-3.5" /> Issued
                  </dt>
                  <dd className="mt-2 font-display text-lg font-bold text-slate-900">
                    {fmtDate(result.issued_at)}
                  </dd>
                </div>
              </dl>

              <p className="relative mt-5 break-all text-center font-mono text-xs tracking-wide text-slate-400">
                Certificate ID · {id.trim()}
              </p>
            </section>
          </FadeIn>
        )}

        {/* ---------- Result: invalid ---------- */}
        {checked && !result && error && (
          <FadeIn delay={0.05}>
            <section
              role="alert"
              className="mt-5 flex flex-col items-center rounded-3xl border border-rose-200 bg-rose-50 px-6 py-8 text-center shadow-lift">
              <div className="w-full max-w-[190px]">
                <EmptyCertArt className="h-auto w-full" />
              </div>
              <span className="mt-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-gradient text-white shadow-card">
                <ShieldAlert className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-xl font-extrabold text-rose-700">
                Certificate not verified
              </h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-rose-700">
                {error}
              </p>
            </section>
          </FadeIn>
        )}

        {/* ---------- How it works strip ---------- */}
        {!checked && (
          <FadeIn delay={0.16}>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: Hash,
                  tile: 'bg-violet-gradient',
                  title: 'Find the ID',
                  body: 'It is printed on the certificate, below the completion date.',
                },
                {
                  icon: Search,
                  tile: 'bg-blue-gradient',
                  title: 'Enter & verify',
                  body: 'Paste the ID above - no account or sign-in is needed.',
                },
                {
                  icon: BadgeCheck,
                  tile: 'bg-teal-gradient',
                  title: 'See the facts',
                  body: 'Recipient, course, completion and issue date, straight from our records.',
                },
              ].map((s) => (
                <div
                  key={s.title}
                  className="border border-line bg-white shadow-card card-hover rounded-2xl p-5">
                  <span
                    className={`${s.tile} inline-flex rounded-2xl p-2.5 text-white shadow-card`}>
                    <s.icon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-3 font-display text-base font-bold text-slate-900">
                    {s.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {s.body}
                  </p>
                </div>
              ))}
            </div>
          </FadeIn>
        )}

        <p className="mt-8 text-center text-xs text-slate-500">
          Orynez Learn · Learn. Grow. Achieve. · Powered{' '}
          <OrynezWebsiteLink className="text-xs" />
        </p>
      </main>
    </div>
  );
}
