'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { login } from '@/lib/api';
import { Logo, OrynezWebsiteLink } from '@/components/layout';
import { Button, FadeIn, Input, PasswordInput } from '@/components/ui';
import { Float, LoginArt, OrbitDecor } from '@/components/illustrations';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBER_KEY = 'ol_remember_email';

const FEATURES = [
  {
    icon: BookOpen,
    tile: 'bg-violet-gradient',
    title: 'Guided courses',
    body: 'Chapters & episodes in a clear order',
  },
  {
    icon: BarChart3,
    tile: 'bg-blue-gradient',
    title: 'Visible progress',
    body: 'Pick up exactly where you left off',
  },
  {
    icon: Award,
    tile: 'bg-orange-gradient',
    title: 'Verified certificates',
    body: 'Anyone can verify them online',
  },
];

export default function LoginPage() {
  const router = useRouter();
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
    // localStorage only exists client-side; hydrate the remembered email once.
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEmail(saved);
      setRemember(true);
    }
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
      if (remember) localStorage.setItem(REMEMBER_KEY, email.trim());
      else localStorage.removeItem(REMEMBER_KEY);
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
    <div className="relative min-h-dvh overflow-x-clip bg-white text-slate-900 lg:h-dvh lg:overflow-hidden">
      <div className="relative grid min-h-dvh lg:h-full lg:min-h-0 lg:grid-cols-[1.08fr_1fr]">
        {/* ---------- Left showcase panel (desktop) ---------- */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-brand-50 via-white to-sky-50 lg:flex lg:min-h-0 lg:flex-col lg:justify-between lg:px-10 lg:py-6 xl:px-14">
          <div
            aria-hidden
            className="bg-dotgrid pointer-events-none absolute inset-0 opacity-50"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-brand-200/50 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-sky-200/60 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0 right-1/4 h-56 w-56 rounded-full bg-orange-200/40 blur-3xl"
          />
          <OrbitDecor className="pointer-events-none absolute -right-10 top-24 w-64 opacity-60" />

          {/* Modest logo - standard header size, never a hero billboard */}
          <div className="relative flex items-center justify-between">
            <Logo size="md" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-brand-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Student &amp; admin portal
            </span>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <FadeIn>
              <h1 className="font-display text-[40px] font-extrabold leading-[1.06] tracking-tight xl:text-5xl">
                Learn. <span className="gradient-text">Grow.</span> Achieve.
              </h1>
              <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600">
                Your courses, progress and certificates - all in one beautiful
                place.
              </p>
            </FadeIn>

            <FadeIn delay={0.12} className="relative mt-5">
              <Float>
                <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-gradient-to-br from-white to-brand-50/70 shadow-lift">
                  <div className="relative flex h-[218px] items-center justify-center xl:h-[242px]">
                    <LoginArt className="h-auto w-[470px] max-w-none shrink-0 xl:w-[510px]" />
                  </div>
                  <span className="absolute left-3 top-5 hidden items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-lift ring-1 ring-line xl:flex">
                    <span className="bg-teal-gradient grid h-8 w-8 place-items-center rounded-xl text-white">
                      <TrendingUp className="h-4 w-4" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[13px] font-extrabold text-slate-900">
                        Progress tracked
                      </span>
                      <span className="block text-[11px] font-semibold text-slate-500">
                        Every episode counts
                      </span>
                    </span>
                  </span>
                  <span className="absolute bottom-5 right-3 hidden items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-lift ring-1 ring-line xl:flex">
                    <span className="bg-orange-gradient grid h-8 w-8 place-items-center rounded-xl text-white">
                      <Award className="h-4 w-4" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[13px] font-extrabold text-slate-900">
                        Certificate ready
                      </span>
                      <span className="block text-[11px] font-semibold text-slate-500">
                        Verifiable online
                      </span>
                    </span>
                  </span>
                </div>
              </Float>
            </FadeIn>
          </div>

          <ul className="relative mx-auto grid w-full max-w-xl gap-2.5 sm:grid-cols-3">
            {FEATURES.map((f, i) => (
              <li key={f.title}>
                <FadeIn delay={0.18 + i * 0.07} className="h-full">
                  <div className="card-hover h-full rounded-2xl border border-line bg-white/90 p-3 shadow-card backdrop-blur hover:shadow-lift">
                    <span
                      className={`${f.tile} inline-flex rounded-xl p-2 text-white shadow-card`}>
                      <f.icon className="h-4.5 w-4.5" />
                    </span>
                    <p className="mt-2 text-[13px] font-extrabold leading-snug text-slate-900">
                      {f.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-slate-600">
                      {f.body}
                    </p>
                  </div>
                </FadeIn>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Right form panel ---------- */}
        <section className="bg-portal relative flex min-h-dvh flex-col lg:min-h-0">
          <div
            aria-hidden
            className="bg-dotgrid pointer-events-none absolute inset-0 opacity-40"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-brand-200/40 blur-3xl lg:hidden"
          />

          <div className="relative flex items-center justify-between gap-3 px-4 pt-4 sm:px-8 lg:pt-6">
            <span className="lg:hidden">
              <Logo size="md" />
            </span>
            <span className="hidden lg:block" />
            <Link
              href="/verify"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-white/70 px-3 py-1.5 text-[13px] font-bold text-slate-600 ring-1 ring-line transition hover:text-brand-700 hover:ring-brand-200 sm:text-sm">
              <ShieldCheck className="h-4 w-4 text-brand-600" /> Verify a
              certificate
            </Link>
          </div>

          {/* Mobile headline */}
          <div className="relative px-4 pt-5 text-center sm:px-8 lg:hidden">
            <h1 className="font-display text-[28px] font-extrabold leading-tight tracking-tight">
              Learn. <span className="gradient-text">Grow.</span> Achieve.
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Your courses, progress and certificates in one place.
            </p>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-5 sm:px-8">
            <FadeIn className="w-full max-w-[430px]">
              <motion.div
                key={shake}
                animate={shake ? { x: [0, -9, 9, -6, 6, 0] } : { x: 0 }}
                transition={{ duration: 0.4 }}>
                <div className="ring-gradient rounded-[1.75rem] p-6 shadow-pop sm:p-8">
                  <div className="flex items-center gap-3.5">
                    <span className="bg-brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-glow">
                      <GraduationCap className="h-7 w-7" />
                    </span>
                    <div>
                      <h2 className="font-display text-[22px] font-extrabold leading-tight text-slate-900">
                        Welcome back
                      </h2>
                      <p className="text-sm font-medium text-slate-500">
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
                      className="h-12 rounded-2xl text-[15px]"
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
                        className="h-12 rounded-2xl text-[15px]"
                      />
                      {capsLock && !passwordError && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-amber-600">
                          <AlertCircle className="h-3.5 w-3.5" /> Caps Lock is
                          on
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <label className="group flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-600">
                        <input
                          type="checkbox"
                          checked={remember}
                          onChange={(e) => setRemember(e.target.checked)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden
                          className={`grid h-5 w-5 place-items-center rounded-md ring-1 transition peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100 ${
                            remember
                              ? 'bg-brand-gradient text-white ring-brand-500'
                              : 'bg-white text-transparent ring-line group-hover:ring-brand-300'
                          }`}>
                          <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                        </span>
                        Remember my email
                      </label>
                      <span className="text-right text-[13px] font-semibold text-slate-500">
                        Forgot password?
                        <span className="block font-medium text-slate-400">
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

                    <Button
                      type="submit"
                      size="lg"
                      loading={busy && !done}
                      disabled={done}
                      className="h-12 w-full rounded-2xl text-[15px]">
                      {done ? (
                        <>
                          <Check className="h-5 w-5" strokeWidth={3} /> Welcome
                          back!
                        </>
                      ) : busy ? (
                        'Signing in…'
                      ) : (
                        <>
                          <Lock className="h-4.5 w-4.5" /> Sign in{' '}
                          <ArrowRight className="h-4.5 w-4.5" />
                        </>
                      )}
                    </Button>
                  </form>

                  <div className="mt-5 flex items-center gap-3" aria-hidden>
                    <span className="h-px flex-1 bg-line" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      Secure sign-in
                    </span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                  <p className="mt-3.5 flex items-start gap-2 text-[13px] font-medium leading-relaxed text-slate-600">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    Students land on their dashboard, admins on the console.
                    Accounts are created by your administrator - there is no
                    public sign-up.
                  </p>
                </div>
              </motion.div>
            </FadeIn>
          </div>

          <p className="relative px-4 pb-5 text-center text-xs font-medium text-slate-500">
            Orynez Learn
            <span className="hidden sm:inline"> · Learn. Grow. Achieve.</span> ·
            Powered <OrynezWebsiteLink className="text-xs" />
          </p>
        </section>
      </div>
    </div>
  );
}
