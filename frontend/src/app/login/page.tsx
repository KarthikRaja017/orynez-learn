"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle, ArrowRight, Award, BarChart3, BookOpen, CheckCircle2,
  GraduationCap, Lock, Mail, ShieldCheck,
} from "lucide-react";
import { login } from "@/lib/api";
import { IMAGES } from "@/lib/images";
import { FullLogo, Logo, OrynezWebsiteLink } from "@/components/layout";
import { Button, FadeIn, Input, PasswordInput } from "@/components/ui";
import { Float, LoginArt, OrbitDecor } from "@/components/illustrations";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ART_BULLETS = [
  { icon: BookOpen, tile: "bg-violet-gradient", title: "Guided courses", body: "Chapters and episodes in a clear order, assigned to your learning path." },
  { icon: BarChart3, tile: "bg-blue-gradient", title: "Visible progress", body: "Pick up exactly where you left off — every episode is tracked." },
  { icon: Award, tile: "bg-orange-gradient", title: "Verified certificates", body: "Complete a course and earn a certificate anyone can verify online." },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function validate(): boolean {
    let ok = true;
    if (!email.trim()) {
      setEmailError("Email is required.");
      ok = false;
    } else if (!EMAIL_RE.test(email.trim())) {
      setEmailError("Enter a valid email address.");
      ok = false;
    } else {
      setEmailError("");
    }
    if (!password) {
      setPasswordError("Password is required.");
      ok = false;
    } else {
      setPasswordError("");
    }
    return ok;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      router.push(
        user.roles.includes("STUDENT") &&
          !user.roles.includes("SUPER_ADMIN") &&
          !user.roles.includes("ADMIN")
          ? "/dashboard"
          : "/admin",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-portal relative min-h-dvh overflow-x-clip text-slate-900 lg:h-dvh lg:overflow-hidden">
      <div aria-hidden className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40" />

      <div className="relative grid min-h-dvh lg:h-full lg:min-h-0 lg:grid-cols-[1.05fr_1fr]">
        {/* ---------- Left art panel (desktop) ---------- */}
        <section className="bg-rainbow-soft relative hidden overflow-hidden border-r border-line lg:flex lg:min-h-0 lg:flex-col lg:justify-between lg:p-8 xl:p-10">
          <Image
            src={IMAGES.students}
            alt=""
            fill
            sizes="55vw"
            className="object-cover opacity-10"
          />
          <div aria-hidden className="bg-rainbow-soft absolute inset-0 opacity-80" />
          <OrbitDecor className="pointer-events-none absolute -right-16 top-16 w-72 opacity-50" />

          {/* Full supplied logo on its deep-violet panel (white wordmark) */}
          <div className="relative">
            <FullLogo className="w-[300px] xl:w-[330px]" />
          </div>

          <div className="relative mt-4 max-w-xl">
            <FadeIn>
              <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 xl:text-5xl">
                Learn. <span className="gradient-text">Grow.</span>
                <br />
                Achieve.
              </h1>
              <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600">
                Your courses, progress and certificates — all in one beautiful place.
              </p>
            </FadeIn>
            <FadeIn delay={0.12} className="mt-3 max-w-[360px]">
              <Float><LoginArt className="h-auto max-h-[180px] w-full xl:max-h-[230px]" /></Float>
            </FadeIn>
          </div>

          <ul className="relative mt-4 grid gap-2.5 lg:grid-cols-3">
            {ART_BULLETS.map((b) => (
              <li key={b.title} className="card-hover rounded-2xl border border-line bg-white p-3 shadow-card hover:shadow-lift">
                <span className={`${b.tile} inline-flex rounded-xl p-2 text-white shadow-card`}>
                  <b.icon className="h-4.5 w-4.5" />
                </span>
                <p className="mt-2 text-[13px] font-extrabold leading-snug text-slate-900">{b.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-slate-600">{b.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Right form panel ---------- */}
        <section className="flex min-h-0 flex-col px-4 py-4 sm:px-8 lg:py-6">
          <div className="flex items-center justify-between gap-3">
            <span className="lg:hidden">
              <Logo size="lg" />
            </span>
            <span className="hidden lg:block" />
            <Link
              href="/verify"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
            >
              <ShieldCheck className="h-4 w-4" /> Verify a certificate
            </Link>
          </div>

          <div className="mx-auto w-full max-w-[168px] pt-2 lg:hidden"><Float><LoginArt className="h-auto w-full" /></Float></div>
          <div className="flex min-h-0 flex-1 items-center justify-center py-4">
            <FadeIn className="w-full max-w-md">
              <div className="ring-gradient rounded-[1.75rem] p-6 shadow-pop sm:p-7">
                <div className="flex items-center gap-3.5">
                  <span className="bg-brand-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-glow">
                    <GraduationCap className="h-6.5 w-6.5" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold leading-tight text-slate-900">Welcome back</h2>
                    <p className="text-sm text-slate-500">Sign in to continue learning</p>
                  </div>
                </div>

                <form onSubmit={submit} noValidate className="mt-5 space-y-3.5">
                  <Input
                    label="Email"
                    tone="light"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError("");
                    }}
                    onBlur={() => {
                      if (email.trim() && !EMAIL_RE.test(email.trim())) {
                        setEmailError("Enter a valid email address.");
                      }
                    }}
                    placeholder="you@example.com"
                    error={emailError || undefined}
                    icon={<Mail className="h-4 w-4" />}
                  />
                  <PasswordInput
                    label="Password"
                    tone="light"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError("");
                    }}
                    placeholder="Enter your password"
                    error={passwordError || undefined}
                  />

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                    >
                      <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-500" />
                      <span>{error}</span>
                    </div>
                  )}

                  <Button type="submit" size="lg" loading={busy} className="w-full">
                    {!busy && <Lock className="h-4.5 w-4.5" />}
                    {busy ? "Signing in…" : "Sign in"}
                    {!busy && <ArrowRight className="h-4.5 w-4.5" />}
                  </Button>
                </form>

                <ul className="mt-4 space-y-1 text-xs font-medium text-slate-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    Students land on their dashboard; admins on the console.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    Your account is created by your administrator.
                  </li>
                </ul>
              </div>

              <p className="mt-4 text-center text-xs text-slate-500">
                Forgot your password? Contact your administrator to reset it.
              </p>
            </FadeIn>
          </div>

          <p className="text-center text-xs text-slate-500">
            Orynez Learn · Learn. Grow. Achieve. · Powered <OrynezWebsiteLink className="text-xs" />
          </p>
        </section>
      </div>
    </div>
  );
}
