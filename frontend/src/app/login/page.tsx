'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { login } from '@/lib/api';
import { OrynezWebsiteLink } from '@/components/layout';
import { Input, PasswordInput } from '@/components/ui';
import { ORYNEZ_LEARN_MARK_3D } from '@/lib/brand';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBER_KEY = 'ol_remember_email';

const PARTICLES = [
  { x: 10, y: 20, s: 8, d: 0, t: 7 },
  { x: 20, y: 74, s: 6, d: 1.5, t: 8.5 },
  { x: 34, y: 14, s: 5, d: 2.6, t: 6.5 },
  { x: 64, y: 18, s: 7, d: 0.9, t: 9 },
  { x: 78, y: 72, s: 6, d: 2.1, t: 7.5 },
  { x: 88, y: 30, s: 8, d: 1.2, t: 8 },
  { x: 48, y: 86, s: 5, d: 3.1, t: 6.8 },
  { x: 14, y: 50, s: 5, d: 3.6, t: 9.2 },
];

export default function LoginPage() {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setEmail(saved);
        setRemember(true);
      }
    } catch {
      // Ignore storage access errors (e.g. restricted private browsing).
    }
  }, []);

  // Subtle mouse-parallax on the 3D mark stage & floating glass chips (fine pointers only)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }
    const onMove = (e: MouseEvent) => {
      const r = stage.getBoundingClientRect();
      const nx = Math.max(
        -1,
        Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2),
      );
      const ny = Math.max(
        -1,
        Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2),
      );
      stage.style.setProperty('--mx', nx.toFixed(3));
      stage.style.setProperty('--my', ny.toFixed(3));
    };
    const onLeave = () => {
      stage.style.setProperty('--mx', '0');
      stage.style.setProperty('--my', '0');
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  function validate(): boolean {
    let ok = true;
    if (!email.trim()) {
      setEmailError('Email is required.');
      ok = false;
    } else if (!EMAIL_RE.test(email.trim())) {
      setEmailError('Enter a valid email address.');
      ok = false;
    } else {
      setEmailError('');
    }
    if (!password) {
      setPasswordError('Password is required.');
      ok = false;
    } else {
      setPasswordError('');
    }
    if (!ok) setShake((s) => s + 1);
    return ok;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      try {
        if (remember) localStorage.setItem(REMEMBER_KEY, email.trim());
        else localStorage.removeItem(REMEMBER_KEY);
      } catch {
        // Ignore storage access errors.
      }
      setDone(true);
      router.push(
        user.roles.includes('STUDENT') &&
          !user.roles.includes('SUPER_ADMIN') &&
          !user.roles.includes('ADMIN')
          ? '/dashboard'
          : '/admin',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setShake((s) => s + 1);
      setBusy(false);
    }
  }

  return (
    <>
      {/* Website ambient studio lighting, shards & flowing SVG waves */}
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

      {/* Header with crisp Orynez Learn logo lockup (LMS only) */}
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

        <nav className="ol-nav-actions" aria-label="Login links">
          <Link href="/" className="ol-pill-link ol-hide-sm">
            <ArrowLeft className="h-3.5 w-3.5 text-violet-600" />
            Back to website
          </Link>
          <Link href="/verify" className="ol-pill-link">
            <ShieldCheck className="h-4 w-4 text-violet-600" />
            Verify a certificate
          </Link>
        </nav>
      </header>

      {/* Main split hero + glass login card */}
      <main className="ol-main">
        {/* Left showcase: website hero typography + 3D Orynez mark */}
        <section className="ol-copy">
          <span
            className="ol-eyebrow ol-rise"
            style={{ animationDelay: '0.08s' }}>
            <span className="ol-spark" aria-hidden="true">
              ✦
            </span>
            Student &amp; Admin Portal · Orynez Learn
          </span>

          <h1 className="ol-h1 ol-clip-rise">
            Learn. Grow. <span className="ol-grad">Achieve</span>
            <span className="ol-dot">.</span>
          </h1>

          <p className="ol-sub ol-rise" style={{ animationDelay: '0.26s' }}>
            Practical video courses, guided chapters, progress tracking and
            verified certificates - all in one focused workspace.
          </p>

          {/* 3D glossy Orynez logo stage (desktop) */}
          <div
            ref={stageRef}
            className="ol-stage ol-rise"
            style={{ animationDelay: '0.36s' }}
            aria-hidden="true">
            <div className="ol-rays">
              <i />
            </div>

            <div className="ol-particles">
              {PARTICLES.map((pt, i) => (
                <span
                  key={i}
                  className="ol-particle"
                  style={{
                    left: `${pt.x}%`,
                    top: `${pt.y}%`,
                    width: pt.s,
                    height: pt.s,
                    animationDelay: `${pt.d}s`,
                    animationDuration: `${pt.t}s`,
                  }}
                />
              ))}
            </div>

            <div className="ol-mark-shadow" />

            <div className="ol-mark">
              <div className="ol-mark-sway">
                <div className="ol-mark-spin">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ORYNEZ_LEARN_MARK_3D}
                    alt="Orynez Learn"
                    className="ol-mark-img"
                    draggable={false}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ORYNEZ_LEARN_MARK_3D}
                    alt=""
                    aria-hidden="true"
                    className="ol-mark-img ol-mark-sweep"
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right glass sign-in card */}
        <section
          className="ol-card-wrap ol-rise"
          style={{ animationDelay: '0.22s' }}>
          <motion.div
            key={shake}
            animate={shake ? { x: [0, -9, 9, -6, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.4 }}>
            <div className="ol-card">
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-[0_12px_26px_-10px_rgba(109,40,217,0.6)]"
                  style={{
                    background: 'linear-gradient(135deg, #6d28d9, #9333ea)',
                  }}>
                  <GraduationCap className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="ol-display text-[23px] font-bold leading-tight text-[#100b24]">
                    Welcome back
                  </h2>
                  <p className="text-sm font-medium text-[#57536e]">
                    Sign in to continue learning
                  </p>
                </div>
              </div>

              <form onSubmit={submit} noValidate className="mt-6 space-y-4">
                <Input
                  label="Email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                    if (error) setError('');
                  }}
                  onBlur={() => {
                    if (email.trim() && !EMAIL_RE.test(email.trim())) {
                      setEmailError('Enter a valid email address.');
                    }
                  }}
                  placeholder="you@example.com"
                  error={emailError || undefined}
                  icon={<Mail className="h-4.5 w-4.5" />}
                  className="h-12 rounded-2xl bg-white/90 text-[15px]"
                />
                <div>
                  <PasswordInput
                    label="Password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError('');
                      if (error) setError('');
                    }}
                    onKeyUp={(e) =>
                      setCapsLock(e.getModifierState?.('CapsLock') ?? false)
                    }
                    onBlur={() => setCapsLock(false)}
                    placeholder="Enter your password"
                    error={passwordError || undefined}
                    className="h-12 rounded-2xl bg-white/90 text-[15px]"
                  />
                  {capsLock && !passwordError && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-amber-600">
                      <AlertCircle className="h-3.5 w-3.5" /> Caps Lock is on
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-start justify-between gap-2.5 sm:flex-nowrap sm:items-center">
                  <label className="group flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap text-sm font-semibold text-[#4c4668]">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setRemember(checked);
                        if (!checked) {
                          try {
                            localStorage.removeItem(REMEMBER_KEY);
                          } catch {
                            // Ignore storage access errors.
                          }
                        }
                      }}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={`grid h-5 w-5 place-items-center rounded-md ring-1 transition peer-focus-visible:ring-4 peer-focus-visible:ring-violet-100 ${
                        remember
                          ? 'bg-gradient-to-br from-violet-700 to-purple-500 text-white ring-violet-600'
                          : 'bg-white text-transparent ring-violet-200 group-hover:ring-violet-400'
                      }`}>
                      <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                    </span>
                    Remember my email
                  </label>
                  <span className="text-right text-[13px] font-semibold text-[#57536e]">
                    Forgot password?
                    <span className="block text-[12px] font-medium text-slate-400">
                      Ask your administrator
                    </span>
                  </span>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      role="alert"
                      className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                      <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-500" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={busy || done}
                  className="ol-submit">
                  {done ? (
                    <>
                      <Check className="h-5 w-5" strokeWidth={3} /> Welcome
                      back!
                    </>
                  ) : busy ? (
                    <>
                      <Loader2
                        className="h-4.5 w-4.5 animate-spin"
                        aria-hidden
                      />
                      Signing in…
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Sign in
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-5 flex items-center gap-3" aria-hidden>
                <span className="h-px flex-1 bg-violet-100" />
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Secure sign-in
                </span>
                <span className="h-px flex-1 bg-violet-100" />
              </div>

              <p className="mt-3.5 flex items-start gap-2 text-[13px] font-medium leading-relaxed text-[#57536e]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                Students land on their dashboard, admins on the console.
                Accounts are created by your administrator - there is no public
                sign-up.
              </p>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="ol-footer">
        Orynez Learn - Learn. Grow. Achieve. <br /> Powered{' '}
        <OrynezWebsiteLink className="text-xs" />
      </footer>
    </>
  );
}
