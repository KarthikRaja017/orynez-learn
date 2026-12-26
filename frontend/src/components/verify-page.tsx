'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Hash,
  Loader2,
  Lock,
  LogIn,
  Search,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { fmtDate } from '@/lib/api';
import { ORYNEZ_LEARN_MARK_3D } from '@/lib/brand';
import { OrynezWebsiteLink } from '@/components/layout';
import { Avatar } from '@/components/ui';
import { ConfettiBurst } from '@/components/illustrations';

type VerifyResult = {
  certificate_id?: string;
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
    <>
      {/* Shared /login ambient studio lighting, shards & flowing SVG waves */}
      <div className="ol-bg" aria-hidden="true" />
      <div className="ol-vignette" aria-hidden="true" />
      <span className="ol-shard ol-shard-tr" aria-hidden="true" />
      <span className="ol-shard ol-shard-bl" aria-hidden="true" />

      <div className="ol-waves" aria-hidden="true">
        <svg
          className="ol-wave-layer ol-wave-back"
          viewBox="0 0 2880 220"
          preserveAspectRatio="none">
          <path
            d="M0,128 C240,58 480,198 720,128 C960,58 1200,198 1440,128 C1680,58 1920,198 2160,128 C2400,58 2640,198 2880,128 L2880,220 L0,220 Z"
            fill="rgba(167,139,250,.38)"
          />
        </svg>
        <svg
          className="ol-wave-layer ol-wave-mid"
          viewBox="0 0 2880 220"
          preserveAspectRatio="none">
          <path
            d="M0,162 C260,102 500,214 720,162 C940,110 1180,214 1440,162 C1700,110 1940,214 2160,162 C2380,110 2620,214 2880,162 L2880,220 L0,220 Z"
            fill="rgba(124,58,237,.44)"
          />
        </svg>
        <svg
          className="ol-wave-layer ol-wave-shine"
          viewBox="0 0 2880 220"
          preserveAspectRatio="none">
          <path
            d="M0,150 C240,84 480,206 720,150 C960,94 1200,206 1440,150 C1680,94 1920,206 2160,150 C2400,94 2640,206 2880,150 L2880,166 C2640,222 2400,110 2160,166 C1920,222 1680,110 1440,166 C1200,222 960,110 720,166 C480,222 240,100 0,166 Z"
            fill="rgba(255,255,255,.38)"
          />
        </svg>
        <svg
          className="ol-wave-layer ol-wave-front"
          viewBox="0 0 2880 220"
          preserveAspectRatio="none">
          <path
            d="M0,192 C300,152 540,224 720,192 C900,160 1140,224 1440,192 C1740,160 1980,224 2160,192 C2340,160 2580,224 2880,192 L2880,220 L0,220 Z"
            fill="rgba(109,40,217,.58)"
          />
        </svg>
      </div>

      {/* Header matching /login with crisp dark 3D Orynez Learn lockup */}
      <header className="ol-header ol-rise" style={{ animationDelay: '0.02s' }}>
        <Link href="/" className="ol-brand" aria-label="Orynez Learn home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ORYNEZ_LEARN_MARK_3D}
            alt=""
            className="ol-logomark"
            draggable={false}
          />
          <span className="ol-brand-text">
            <span className="ol-wordmark">Orynez</span>
            <span className="ol-wordmark-sub">Learn</span>
          </span>
        </Link>

        <nav className="ol-nav-actions" aria-label="Verification links">
          <Link href="/" className="ol-pill-link ol-hide-sm">
            <ArrowLeft className="h-3.5 w-3.5 text-violet-700" />
            Back to website
          </Link>
          <Link href="/login" className="ol-pill-link">
            <LogIn className="h-3.5 w-3.5 text-violet-700" />
            Sign in
          </Link>
        </nav>
      </header>

      <main className="ov-main">
        {/* Hero */}
        <section className="ov-hero">
          <span
            className="ol-eyebrow ol-rise"
            style={{ animationDelay: '0.08s' }}>
            <span className="ol-spark" aria-hidden="true">
              ✦
            </span>
            Public Verification · Orynez Learn
          </span>

          <h1 className="ov-h1 ol-clip-rise">
            Verify a <span className="ol-grad">certificate</span>
            <span className="ol-dot">.</span>
          </h1>

          <p className="ov-sub ol-rise" style={{ animationDelay: '0.24s' }}>
            Enter the unique ID printed on an Orynez Learn certificate to
            confirm it was genuinely issued.
          </p>
        </section>

        {/* Glass search card */}
        <form
          onSubmit={verify}
          className="ol-card ov-search-card ol-rise"
          style={{ animationDelay: '0.32s' }}>
          <label
            htmlFor="cert-id"
            className="block text-sm font-bold text-[#14102e]">
            Certificate ID
          </label>
          <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-violet-600" />
              <input
                id="cert-id"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="e.g. OL-2026-ABC123"
                autoComplete="off"
                spellCheck={false}
                aria-label="Certificate ID"
                className="ov-input"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="ol-submit ov-search-btn">
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Verifying…
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Verify
                </>
              )}
            </button>
          </div>
          <p className="mt-3.5 flex items-center gap-1.5 text-[13px] font-medium text-[#57536e]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-violet-600" />
            Verification shows only the certificate facts - no student account
            information is exposed.
          </p>
        </form>

        {/* Result: valid */}
        {checked && result && (
          <section aria-live="polite" className="ov-result-valid ol-rise">
            <ConfettiBurst />
            <div className="relative flex flex-wrap items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
                <BadgeCheck className="h-8 w-8" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="ol-display text-2xl font-bold text-emerald-800">
                  Valid certificate
                </h2>
                <p className="text-sm font-medium text-emerald-700">
                  This certificate was genuinely issued by Orynez Learn.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified
              </span>
            </div>

            <dl className="relative mt-5 grid gap-3 sm:grid-cols-2">
              <div className="ov-fact-card">
                <dt className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                  <User className="h-3.5 w-3.5" /> Recipient
                </dt>
                <dd className="mt-2 flex items-center gap-2.5">
                  <Avatar name={result.student_name} size={34} />
                  <span className="ol-display min-w-0 truncate text-lg font-bold text-[#14102e]">
                    {result.student_name}
                  </span>
                </dd>
              </div>
              <div className="ov-fact-card">
                <dt className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                  <BookOpen className="h-3.5 w-3.5" /> Course
                </dt>
                <dd className="ol-display mt-2 text-lg font-bold leading-snug text-[#14102e]">
                  {result.course_title}
                </dd>
              </div>
              <div className="ov-fact-card">
                <dt className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                  <Award className="h-3.5 w-3.5" /> Completion
                </dt>
                <dd className="ol-display mt-2 text-lg font-bold text-[#14102e]">
                  {Math.round(result.completion_percent)}%
                  <span className="ml-2 text-sm font-semibold text-emerald-600">
                    of the course
                  </span>
                </dd>
              </div>
              <div className="ov-fact-card">
                <dt className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                  <CalendarDays className="h-3.5 w-3.5" /> Issued
                </dt>
                <dd className="ol-display mt-2 text-lg font-bold text-[#14102e]">
                  {fmtDate(result.issued_at)}
                </dd>
              </div>
            </dl>

            <p className="relative mt-5 break-all text-center font-mono text-xs font-semibold tracking-wide text-emerald-800/70">
              Certificate ID · {result.certificate_id || id.trim()}
            </p>
          </section>
        )}

        {/* Result: invalid */}
        {checked && !result && error && (
          <section role="alert" className="ov-result-invalid ol-rise">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ORYNEZ_LEARN_MARK_3D}
              alt=""
              className="ov-mark-mini opacity-80"
              draggable={false}
            />
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-lg">
              <ShieldAlert className="h-6 w-6" />
            </span>
            <h2 className="ol-display mt-4 text-xl font-bold text-rose-800">
              Certificate not verified
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm font-medium leading-relaxed text-rose-700">
              {error}
            </p>
          </section>
        )}

        {/* 3-step guide cards */}
        {!checked && (
          <div className="ov-steps ol-rise" style={{ animationDelay: '0.42s' }}>
            {[
              {
                icon: Hash,
                bg: 'linear-gradient(135deg, #5b21b6, #7c3aed)',
                title: 'Find the ID',
                body: 'Printed on every certificate, right below the completion date.',
              },
              {
                icon: Search,
                bg: 'linear-gradient(135deg, #2563eb, #4f46e5)',
                title: 'Enter & verify',
                body: 'Paste the ID above - no account or sign-in is required.',
              },
              {
                icon: BadgeCheck,
                bg: 'linear-gradient(135deg, #0d9488, #10b981)',
                title: 'See the facts',
                body: 'Recipient, course, completion and issue date straight from our records.',
              },
            ].map((s) => (
              <div key={s.title} className="ov-step-card">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md"
                  style={{ background: s.bg }}>
                  <s.icon className="h-5 w-5" />
                </span>
                <h2 className="ol-display mt-3.5 text-[16px] font-bold text-[#14102e]">
                  {s.title}
                </h2>
                <p className="mt-1 text-[13.5px] leading-relaxed text-[#57536e]">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="ol-footer">
        Orynez Learn · Learn. Grow. Achieve. · Powered{' '}
        <OrynezWebsiteLink className="text-xs" />
      </footer>
    </>
  );
}
