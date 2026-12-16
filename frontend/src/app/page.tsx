import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight, Award, BadgeCheck, BarChart3, Bell, BookOpen, Bookmark,
  CheckCircle2, ClipboardCheck, GraduationCap, Layers, MonitorPlay,
  NotebookPen, PlayCircle, ShieldCheck, Sparkles, Trophy,
} from "lucide-react";
import { IMAGES } from "@/lib/images";
import { Logo } from "@/components/layout";
import { ButtonLink } from "@/components/ui";
import {
  HeroScene, OrbitDecor, SuccessArt, TrophyArt, QuizArt, EmptyNotesArt,
} from "@/components/illustrations";

/* ============================================================
   ORYNEZ LEARN — public landing (server component)
   Premium dark marketing page. Capability copy only — no
   invented user counts, ratings or outcome numbers.
   ============================================================ */

const FEATURES = [
  {
    icon: Layers,
    title: "Structured curriculum",
    body: "Every course is organised into chapters and episodes, so learners always know what comes next — no guessing, no gaps.",
  },
  {
    icon: MonitorPlay,
    title: "Video learning, anywhere",
    body: "Watch lessons on any device and resume exactly where you left off. Your place is saved automatically, every time.",
  },
  {
    icon: ClipboardCheck,
    title: "Quizzes that check understanding",
    body: "Built-in assessments after lessons help learners confirm what they have actually absorbed before moving on.",
  },
  {
    icon: BarChart3,
    title: "Progress you can see",
    body: "Episode-by-episode tracking rolls up into a clear overall progress view for every enrolled course.",
  },
  {
    icon: NotebookPen,
    title: "Notes & bookmarks",
    body: "Capture a thought at the exact moment in a lesson, bookmark key moments, and jump straight back to them later.",
  },
  {
    icon: Bell,
    title: "Stay in the loop",
    body: "Announcements and notifications keep learners updated on new episodes, assignments and earned certificates.",
  },
];

const STEPS = [
  {
    n: "01",
    icon: GraduationCap,
    title: "Get enrolled",
    body: "Your administrator creates your account and assigns the courses that match your learning path. Sign in and everything is waiting for you.",
    art: <SuccessArt className="h-auto w-full" />,
  },
  {
    n: "02",
    icon: PlayCircle,
    title: "Learn episode by episode",
    body: "Work through guided chapters at your own pace — watch, take notes, bookmark moments and test yourself with quizzes along the way.",
    art: <QuizArt className="h-auto w-full" />,
  },
  {
    n: "03",
    icon: Trophy,
    title: "Earn a verified certificate",
    body: "Complete a course and receive an Orynez Learn certificate with a unique ID anyone can verify online in seconds.",
    art: <TrophyArt className="h-auto w-full" />,
  },
];

const SHOWCASE = [
  {
    img: IMAGES.coding,
    tag: "Technology",
    title: "Build real, job-ready skills",
    body: "Hands-on, expert-led lessons that take you from fundamentals to confident, practical ability.",
  },
  {
    img: IMAGES.classroom,
    tag: "Guided learning",
    title: "A curriculum with a clear path",
    body: "Chapters and episodes in a deliberate order, so each lesson builds on the one before it.",
  },
  {
    img: IMAGES.team,
    tag: "For teams",
    title: "Learning that scales with you",
    body: "One platform for individual learners and whole cohorts — assignments, announcements and reporting included.",
  },
  {
    img: IMAGES.graduation,
    tag: "Achievement",
    title: "Proof of what you learned",
    body: "Finish a course and earn a certificate with a verifiable ID you can share with employers.",
  },
];

const CAPABILITY_BAND = [
  { icon: BookOpen, label: "Chapter & episode structure" },
  { icon: PlayCircle, label: "Resume where you left off" },
  { icon: ClipboardCheck, label: "Quizzes & assessments" },
  { icon: Bookmark, label: "Notes & bookmarks" },
  { icon: Award, label: "Verified certificates" },
  { icon: ShieldCheck, label: "Role-based access" },
];

export default function Home() {
  return (
    <div className="bg-portal min-h-screen overflow-x-clip text-white">
      <div aria-hidden className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40" />

      {/* ---------- Sticky glass nav ---------- */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo className="h-10 sm:h-11" />
          <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-3">
            <Link
              href="#how-it-works"
              className="hidden rounded-xl px-3 py-2 text-sm font-bold text-slate-300 transition hover:bg-white/10 hover:text-white md:block"
            >
              How it works
            </Link>
            <Link
              href="#features"
              className="hidden rounded-xl px-3 py-2 text-sm font-bold text-slate-300 transition hover:bg-white/10 hover:text-white md:block"
            >
              Features
            </Link>
            <ButtonLink href="/verify" variant="light" size="sm" className="sm:!px-4 sm:!py-2.5 sm:!text-sm">
              <BadgeCheck className="h-4 w-4" /> Verify certificate
            </ButtonLink>
            <ButtonLink href="/login" size="sm" className="sm:!px-5 sm:!py-2.5 sm:!text-sm">
              Sign in <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </nav>
        </div>
      </header>

      <main className="relative">
        {/* ---------- Hero ---------- */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:pb-24 lg:pt-20">
          <div>
            <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-brand-300">
              <Sparkles className="h-3.5 w-3.5" /> Powered by Orynez
            </span>
            <h1 className="mt-6 font-display text-[44px] font-extrabold leading-[1.04] tracking-tight sm:text-6xl xl:text-[72px]">
              Learn. <span className="gradient-text">Grow.</span>
              <br />
              Achieve.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
              Orynez Learn is a modern learning platform with expert-led video courses,
              guided chapters, quizzes and verified certificates — built for learners
              who want real, visible progress.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/login" size="lg">
                Start learning <ArrowRight className="h-5 w-5" />
              </ButtonLink>
              <ButtonLink href="/verify" variant="light" size="lg">
                <ShieldCheck className="h-5 w-5" /> Verify a certificate
              </ButtonLink>
            </div>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-400">
              {["Progress saved automatically", "Certificates verifiable online", "Learn on any device"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero illustration + photo collage */}
          <div className="relative mx-auto w-full max-w-[560px]">
            <div aria-hidden className="absolute -inset-8 rounded-full bg-brand-600/25 blur-3xl" />
            <div className="ring-gradient relative overflow-hidden rounded-[2rem] shadow-pop">
              <Image
                src={IMAGES.hero}
                alt="Students learning together with laptops"
                width={1200}
                height={800}
                priority
                className="h-64 w-full object-cover sm:h-80"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-ink-900/10 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold leading-tight">Your learning, one place</p>
                  <p className="text-sm text-slate-300">Courses, progress &amp; certificates</p>
                </div>
                <span className="glass-strong hidden shrink-0 items-center gap-2 rounded-2xl px-3 py-2 text-xs font-bold sm:flex">
                  <BarChart3 className="h-4 w-4 text-brand-300" /> Progress tracked
                </span>
              </div>
            </div>
            <div className="glass-strong relative z-10 mx-auto -mt-14 w-[88%] rounded-[1.75rem] p-2 shadow-pop sm:-mt-20">
              <HeroScene className="animate-float h-auto w-full" />
            </div>
            <div className="glass-strong absolute -right-2 top-6 hidden items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-lift sm:flex lg:-right-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                <Award className="h-5 w-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-extrabold">Verified certificate</span>
                <span className="block text-xs text-slate-400">Unique ID, checked online</span>
              </span>
            </div>
          </div>
        </section>

        {/* ---------- Capability band ---------- */}
        <section aria-label="Platform capabilities" className="border-y border-white/10 bg-white/[0.03]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-8 sm:px-6 md:grid-cols-3 xl:grid-cols-6">
            {CAPABILITY_BAND.map((c) => (
              <div key={c.label} className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-brand-300 ring-1 ring-inset ring-white/10">
                  <c.icon className="h-5 w-5" />
                </span>
                <p className="text-sm font-bold leading-snug text-slate-200">{c.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-400">How it works</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-[40px] sm:leading-tight">
              From sign-in to certificate, <span className="gradient-text">in three steps</span>
            </h2>
            <p className="mt-4 text-slate-400">
              No complicated setup. Your courses are assigned to you, your progress is
              tracked for you, and your achievement is provable by anyone.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <article key={s.n} className="glass card-hover relative overflow-hidden rounded-3xl p-6">
                <OrbitDecor className="pointer-events-none absolute -right-10 -top-10 w-44 opacity-50" />
                <div className="relative">
                  <div className="mx-auto max-w-[220px]">{s.art}</div>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="bg-brand-gradient flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-glow">
                      <s.icon className="h-5 w-5" />
                    </span>
                    <span className="gradient-text font-display text-sm font-extrabold tracking-widest">STEP {s.n}</span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Showcase imagery ---------- */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-400">Inside the platform</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-[40px] sm:leading-tight">
                Built for every kind of learner
              </h2>
            </div>
            <ButtonLink href="/login" variant="light">
              Open your dashboard <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {SHOWCASE.map((c) => (
              <article key={c.title} className="glass card-hover group overflow-hidden rounded-3xl">
                <div className="relative h-44 overflow-hidden">
                  <Image
                    src={c.img}
                    alt={c.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-900/70 to-transparent" />
                  <span className="glass-strong absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-200">
                    {c.tag}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold leading-snug">{c.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{c.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Features ---------- */}
        <section id="features" className="scroll-mt-24 border-y border-white/10 bg-white/[0.02]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:py-24">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-400">Features</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-[40px] sm:leading-tight">
                Everything you need to <span className="gradient-text">keep learning</span>
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-slate-400">
                Orynez Learn brings courses, assessments, notes and certificates together
                in one focused portal — so learners spend their time learning, not
                hunting for links and files.
              </p>
              <div className="relative mt-8 hidden max-w-md lg:block">
                <div className="ring-gradient overflow-hidden rounded-3xl shadow-lift">
                  <Image
                    src={IMAGES.online}
                    alt="Learner watching a lesson on a laptop"
                    width={1000}
                    height={640}
                    className="h-60 w-full object-cover"
                  />
                </div>
                <div className="glass-strong absolute -bottom-6 -right-4 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-pop">
                  <span className="bg-brand-gradient flex h-10 w-10 items-center justify-center rounded-xl text-white">
                    <NotebookPen className="h-5 w-5" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-sm font-extrabold">Notes at the exact moment</span>
                    <span className="block text-xs text-slate-400">Saved with the lesson timestamp</span>
                  </span>
                </div>
              </div>
              <div className="mx-auto mt-8 max-w-[240px] lg:hidden">
                <EmptyNotesArt className="h-auto w-full" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <article key={f.title} className="glass card-hover rounded-3xl p-5">
                  <span className="bg-brand-gradient-soft inline-flex rounded-2xl p-2.5 text-brand-300 ring-1 ring-inset ring-white/10">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{f.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Certificate verification band ---------- */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="ring-gradient relative overflow-hidden rounded-[2rem] shadow-pop">
            <Image
              src={IMAGES.caps}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-25"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink-900 via-ink-900/85 to-brand-900/40" />
            <div className="relative grid items-center gap-10 p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:p-14">
              <div>
                <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-300">
                  <BadgeCheck className="h-3.5 w-3.5" /> Public verification
                </span>
                <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Every certificate can be <span className="gradient-text">verified in seconds</span>
                </h2>
                <p className="mt-4 max-w-xl leading-relaxed text-slate-300">
                  Each Orynez Learn certificate carries a unique ID. Employers and
                  institutions can enter it on our public verification page to confirm
                  the recipient, the course and the completion date — no account needed,
                  and no private student information exposed.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href="/verify" size="lg">
                    <ShieldCheck className="h-5 w-5" /> Verify a certificate
                  </ButtonLink>
                  <ButtonLink href="/login" variant="light" size="lg">
                    Sign in to learn
                  </ButtonLink>
                </div>
              </div>
              <div className="mx-auto w-full max-w-[340px]">
                <TrophyArt className="animate-float-slow h-auto w-full" />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- CTA band ---------- */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <div className="bg-brand-gradient relative overflow-hidden rounded-[2rem] px-7 py-12 text-center shadow-glow sm:px-10 lg:py-16">
            <OrbitDecor className="pointer-events-none absolute -left-8 -top-8 w-64 opacity-70" />
            <OrbitDecor className="pointer-events-none absolute -bottom-10 -right-8 w-64 rotate-180 opacity-70" />
            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-inset ring-white/30">
                <GraduationCap className="h-8 w-8" />
              </span>
              <h2 className="mt-6 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Your next lesson is waiting
              </h2>
              <p className="mx-auto mt-3 max-w-lg leading-relaxed text-brand-100">
                Sign in to pick up exactly where you left off — your courses, notes,
                progress and certificates are all in one place.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-[15px] font-bold text-brand-700 shadow-lift transition hover:bg-brand-50"
                >
                  Sign in to Orynez Learn <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/verify"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-[15px] font-bold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <BadgeCheck className="h-4 w-4" /> Verify a certificate
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="relative border-t border-white/10 bg-ink-950/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo className="h-11" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              A modern learning management platform by Orynez — expert-led video
              courses, guided chapters, quizzes, progress tracking and verified
              certificates.
            </p>
            <p className="gradient-text mt-4 font-display text-sm font-extrabold tracking-wide">
              Learn. Grow. Achieve.
            </p>
          </div>
          <nav aria-label="Platform">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-slate-300">
              <li><Link href="#how-it-works" className="transition hover:text-white">How it works</Link></li>
              <li><Link href="#features" className="transition hover:text-white">Features</Link></li>
              <li><Link href="/login" className="transition hover:text-white">Sign in</Link></li>
            </ul>
          </nav>
          <nav aria-label="Learners">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">Learners</h3>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-slate-300">
              <li><Link href="/dashboard" className="transition hover:text-white">Student dashboard</Link></li>
              <li><Link href="/my-courses" className="transition hover:text-white">My courses</Link></li>
              <li><Link href="/certificates" className="transition hover:text-white">My certificates</Link></li>
            </ul>
          </nav>
          <nav aria-label="Verification">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">Verification</h3>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-slate-300">
              <li><Link href="/verify" className="transition hover:text-white">Verify a certificate</Link></li>
              <li className="text-slate-400">Enter the certificate ID to confirm it was issued by Orynez Learn.</li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:px-6">
            <p>© {new Date().getFullYear()} Orynez Learn. All rights reserved.</p>
            <p>Powered by Orynez</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
