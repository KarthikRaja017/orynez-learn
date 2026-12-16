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
import { Logo } from "@/components/layout";
import { Button, FadeIn, Input, PasswordInput } from "@/components/ui";
import { HeroScene, OrbitDecor } from "@/components/illustrations";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ART_BULLETS = [
  { icon: BookOpen, title: "Guided courses", body: "Chapters and episodes in a clear order, assigned to your learning path." },
  { icon: BarChart3, title: "Visible progress", body: "Pick up exactly where you left off — every episode is tracked." },
  { icon: Award, title: "Verified certificates", body: "Complete a course and earn a certificate anyone can verify online." },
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
    <div className="bg-portal relative min-h-screen overflow-x-clip text-white">
      <div aria-hidden className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40" />

      <div className="relative grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        {/* ---------- Left art panel (desktop) ---------- */}
        <section className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
          <Image
            src={IMAGES.students}
            alt=""
            fill
            sizes="55vw"
            className="object-cover opacity-20"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-brand-900/70 via-ink-900/80 to-ink-950/90" />
          <OrbitDecor className="pointer-events-none absolute -right-16 top-24 w-96 opacity-80" />

          <div className="relative">
            <Logo className="h-12" />
          </div>

          <div className="relative max-w-xl">
            <FadeIn>
              <h1 className="font-display text-5xl font-extrabold leading-[1.06] tracking-tight xl:text-6xl">
                Learn. <span className="gradient-text">Grow.</span>
                <br />
                Achieve.
              </h1>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-slate-300">
                Your courses, progress and certificates — all in one beautiful place.
              </p>
            </FadeIn>
            <FadeIn delay={0.12} className="mt-8 max-w-[460px]">
              <HeroScene className="animate-float h-auto w-full" />
            </FadeIn>
          </div>

          <ul className="relative grid gap-3 xl:grid-cols-3">
            {ART_BULLETS.map((b) => (
              <li key={b.title} className="glass rounded-2xl p-4">
                <span className="bg-brand-gradient-soft inline-flex rounded-xl p-2 text-brand-300 ring-1 ring-inset ring-white/10">
                  <b.icon className="h-4.5 w-4.5" />
                </span>
                <p className="mt-2.5 text-sm font-extrabold">{b.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{b.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Right form panel ---------- */}
        <section className="flex flex-col px-4 py-6 sm:px-8 lg:py-10">
          <div className="flex items-center justify-between gap-3">
            <span className="lg:hidden">
              <Logo className="h-11" />
            </span>
            <span className="hidden lg:block" />
            <Link
              href="/verify"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <ShieldCheck className="h-4 w-4" /> Verify a certificate
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center py-10">
            <FadeIn className="w-full max-w-md">
              <div className="ring-gradient rounded-[2rem] p-7 shadow-pop sm:p-9">
                <div className="flex items-center gap-3.5">
                  <span className="bg-brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-glow">
                    <GraduationCap className="h-6.5 w-6.5" />
                  </span>
                  <div>
                    <h2 className="font-display text-[22px] font-extrabold leading-tight">Welcome back</h2>
                    <p className="text-sm text-slate-400">Sign in to continue learning</p>
                  </div>
                </div>

                <form onSubmit={submit} noValidate className="mt-7 space-y-4">
                  <Input
                    label="Email"
                    tone="dark"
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
                    tone="dark"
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
                      className="flex items-start gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200"
                    >
                      <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-400" />
                      <span>{error}</span>
                    </div>
                  )}

                  <Button type="submit" size="lg" loading={busy} className="w-full">
                    {!busy && <Lock className="h-4.5 w-4.5" />}
                    {busy ? "Signing in…" : "Sign in"}
                    {!busy && <ArrowRight className="h-4.5 w-4.5" />}
                  </Button>
                </form>

                <ul className="mt-6 space-y-1.5 text-[13px] font-medium text-slate-400">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    Students land on their dashboard; admins on the console.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    Your account is created by your administrator.
                  </li>
                </ul>
              </div>

              <p className="mt-6 text-center text-xs text-slate-500">
                Forgot your password? Contact your administrator to reset it.
              </p>
            </FadeIn>
          </div>

          <p className="text-center text-xs text-slate-500">
            Orynez Learn · Learn. Grow. Achieve. · Powered by Orynez
          </p>
        </section>
      </div>
    </div>
  );
}
