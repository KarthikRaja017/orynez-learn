"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight, Award, BookOpen, CheckCircle2, Clock, Flame, Megaphone,
  Play, PlayCircle, Sparkles, Trophy,
} from "lucide-react";
import { api } from "@/lib/api";
import { courseImage, IMAGES } from "@/lib/images";
import { Shell } from "@/components/layout";
import {
  Badge, ButtonLink, Card, EmptyState, ErrorState, FadeIn, ProgressBar,
  ProgressRing, Skeleton, SkeletonCards, Stagger, StaggerItem, StatCard,
} from "@/components/ui";
import { EmptyCoursesArt, HeroScene, OrbitDecor } from "@/components/illustrations";

type DashCourse = {
  id: string;
  course_id: string;
  title: string;
  thumbnail_url?: string | null;
  instructor_name?: string | null;
  episode_count: number;
  total_episodes: number;
  completed_episodes: number;
  progress_percent: number;
};
type Recommended = {
  id: string;
  title: string;
  thumbnail_url?: string | null;
  episode_count: number;
  difficulty?: string | null;
};
type Dashboard = {
  user: { full_name: string };
  overall_progress: number;
  total_courses: number;
  completed_courses: number;
  in_progress_courses: number;
  completed_episodes: number;
  courses: DashCourse[];
  recommended_courses?: Recommended[];
  announcements?: Array<{ id: string; title: string; message: string }>;
  recent_activity?: Array<{ id: string; activity_type: string; description: string }>;
};

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function statusBadge(pct: number) {
  if (pct >= 100) return <Badge tone="green" dot>Completed</Badge>;
  if (pct > 0) return <Badge tone="violet" dot>In progress</Badge>;
  return <Badge tone="dark" dot>Not started</Badge>;
}

function CourseCard({ c }: { c: DashCourse }) {
  const pct = Math.round(c.progress_percent);
  return (
    <Link
      href={`/learn/${c.course_id}`}
      className="glass card-hover group block overflow-hidden rounded-3xl shadow-card hover:shadow-lift"
    >
      <div className="relative h-40 overflow-hidden">
        <Image
          src={c.thumbnail_url || courseImage(c.course_id)}
          alt={c.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-transparent to-ink-900/20" />
        <span className="absolute left-3 top-3">{statusBadge(c.progress_percent)}</span>
        <span className="glass-strong absolute bottom-3 right-3 rounded-full px-2.5 py-1 text-xs font-extrabold text-white">
          {pct}%
        </span>
        <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-700 shadow-lift transition group-hover:scale-110">
          <Play className="ml-0.5 h-4.5 w-4.5" />
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-display text-[17px] font-bold leading-snug">{c.title}</h3>
        <p className="mt-1 truncate text-[13px] text-slate-400">
          {c.instructor_name || "Orynez Faculty"} · {c.episode_count} episodes
        </p>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={c.progress_percent} tone="dark" className="flex-1" />
          <span className="shrink-0 text-xs font-bold text-slate-300">
            {c.completed_episodes}/{c.total_episodes} done
          </span>
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-300 transition group-hover:gap-2.5 group-hover:text-brand-200">
          {pct >= 100 ? "Review course" : pct > 0 ? "Continue learning" : "Start course"}
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

function SectionTitle({
  title, sub, action,
}: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-xl font-extrabold tracking-tight">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-slate-400">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export default function StudentDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    setData(null);
    api("/api/student/dashboard")
      .then((d) => setData(d as Dashboard))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  if (error) {
    return (
      <Shell>
        <ErrorState tone="dark" message={error} onRetry={load} />
      </Shell>
    );
  }

  if (!data) {
    return (
      <Shell>
        <div aria-busy="true" aria-label="Loading your dashboard" className="space-y-6">
          <Skeleton tone="dark" className="h-56 w-full !rounded-[2rem]" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} tone="dark" className="h-36" />
            ))}
          </div>
          <SkeletonCards count={4} tone="dark" />
        </div>
      </Shell>
    );
  }

  const cont =
    data.courses.find((c) => c.progress_percent > 0 && c.progress_percent < 100) ||
    data.courses.find((c) => c.progress_percent < 100) ||
    data.courses[0];
  const firstName = data.user.full_name.split(/\s+/)[0] || data.user.full_name;
  const overall = Math.round(data.overall_progress);

  return (
    <Shell>
      {/* ---------- Hero greeting band ---------- */}
      <FadeIn>
        <section className="ring-gradient relative overflow-hidden rounded-[2rem] shadow-pop">
          <Image
            src={IMAGES.hero}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-30"
            priority
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink-900/95 via-brand-900/70 to-brand-600/30" />
          <OrbitDecor className="pointer-events-none absolute -right-10 -top-10 w-72 opacity-80" />
          <div className="relative grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:p-10">
            <div className="min-w-0">
              <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand-200">
                <Sparkles className="h-3.5 w-3.5" /> Student portal
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                {greeting()}, <span className="gradient-text">{firstName}</span>
              </h1>
              <p className="mt-2.5 max-w-xl leading-relaxed text-slate-300">
                {data.total_courses === 0
                  ? "Your courses will appear here as soon as your administrator assigns them."
                  : overall >= 100
                    ? "Outstanding — you have completed everything assigned to you. Time to collect your certificates."
                    : `You are ${overall}% through your learning journey. One more episode today keeps the momentum going.`}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {cont ? (
                  <Link
                    href={`/learn/${cont.course_id}`}
                    className="inline-flex max-w-full items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-brand-700 shadow-lift transition hover:bg-brand-50"
                  >
                    <Play className="h-4.5 w-4.5 shrink-0" />
                    <span className="truncate">
                      {cont.progress_percent > 0 ? "Continue" : "Start"}: {cont.title}
                    </span>
                  </Link>
                ) : (
                  <ButtonLink href="/my-courses" size="lg">
                    <BookOpen className="h-5 w-5" /> Browse my courses
                  </ButtonLink>
                )}
                <ButtonLink href="/certificates" variant="light" size="lg">
                  <Award className="h-5 w-5" /> My certificates
                </ButtonLink>
              </div>
            </div>
            <div className="relative mx-auto hidden w-full max-w-[380px] md:block">
              <HeroScene className="animate-float h-auto w-full" />
            </div>
          </div>
        </section>
      </FadeIn>

      {/* ---------- Stat cards ---------- */}
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StaggerItem>
          <StatCard
            tone="dark"
            accent="violet"
            icon={<BookOpen className="h-5.5 w-5.5" />}
            value={data.total_courses}
            label="My courses"
            sub="Assigned to you"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            tone="dark"
            accent="emerald"
            icon={<CheckCircle2 className="h-5.5 w-5.5" />}
            value={data.completed_courses}
            label="Completed"
            sub="Courses finished"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            tone="dark"
            accent="blue"
            icon={<Clock className="h-5.5 w-5.5" />}
            value={data.in_progress_courses}
            label="In progress"
            sub="Keep the streak alive"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            tone="dark"
            accent="amber"
            icon={<PlayCircle className="h-5.5 w-5.5" />}
            value={data.completed_episodes}
            label="Episodes done"
            sub="Lessons completed"
          />
        </StaggerItem>
      </Stagger>

      <div className="mt-10 grid items-start gap-8 xl:grid-cols-3">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0 xl:col-span-2">
          <FadeIn delay={0.05}>
            <SectionTitle
              title="Continue learning"
              sub="Jump straight back into your courses."
              action={
                data.courses.length > 0 ? (
                  <ButtonLink href="/my-courses" variant="dark-ghost" size="sm">
                    View all courses <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                ) : undefined
              }
            />
            {data.courses.length === 0 ? (
              <EmptyState
                tone="dark"
                illustration={<EmptyCoursesArt className="h-auto w-full" />}
                title="No courses yet"
                body="Your administrator will assign courses to you. Check back soon — or peek at your notifications for updates."
                action={
                  <ButtonLink href="/notifications" variant="light">
                    Check notifications
                  </ButtonLink>
                }
              />
            ) : (
              <Stagger className="grid gap-5 sm:grid-cols-2">
                {data.courses.slice(0, 4).map((c) => (
                  <StaggerItem key={c.id}>
                    <CourseCard c={c} />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </FadeIn>

          {data.recommended_courses && data.recommended_courses.length > 0 && (
            <FadeIn delay={0.1} className="mt-10">
              <SectionTitle
                title="Recommended for you"
                sub="More courses picked to extend your learning."
              />
              <div className="grid gap-5 sm:grid-cols-2">
                {data.recommended_courses.map((c) => (
                  <article
                    key={c.id}
                    className="glass card-hover group overflow-hidden rounded-3xl shadow-card"
                  >
                    <div className="relative h-36 overflow-hidden">
                      <Image
                        src={c.thumbnail_url || courseImage(c.id)}
                        alt={c.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-900/80 to-transparent" />
                      {c.difficulty && (
                        <span className="absolute left-3 top-3">
                          <Badge tone="dark">{c.difficulty}</Badge>
                        </span>
                      )}
                      <span className="glass-strong absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-white">
                        <Sparkles className="h-3.5 w-3.5 text-brand-300" /> Recommended
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-[17px] font-bold leading-snug">{c.title}</h3>
                      <p className="mt-1 text-[13px] text-slate-400">
                        {c.episode_count} episodes
                        {c.difficulty ? ` · ${c.difficulty}` : ""}
                      </p>
                      <p className="mt-3 text-[13px] leading-relaxed text-slate-500">
                        Ask your administrator to enrol you in this course.
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </FadeIn>
          )}
        </div>

        {/* ---------- Side column ---------- */}
        <div className="min-w-0 space-y-8">
          <FadeIn delay={0.08}>
            <SectionTitle title="Overall progress" />
            <Card tone="dark" className="relative overflow-hidden p-6">
              <OrbitDecor className="pointer-events-none absolute -right-12 -top-12 w-48 opacity-60" />
              <div className="relative flex flex-col items-center text-center">
                <ProgressRing value={data.overall_progress} size={132} tone="dark" label="complete" />
                <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-slate-300">
                  <Flame className="h-4.5 w-4.5 text-amber-400" />
                  {data.completed_episodes} episode{data.completed_episodes === 1 ? "" : "s"} completed
                </p>
                <p className="mt-1 text-[13px] text-slate-400">
                  {data.completed_courses} of {data.total_courses} course
                  {data.total_courses === 1 ? "" : "s"} finished
                </p>
                <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
                  <ButtonLink href="/my-courses" variant="light" size="sm">
                    <BookOpen className="h-4 w-4" /> My courses
                  </ButtonLink>
                  <ButtonLink href="/certificates" variant="light" size="sm">
                    <Trophy className="h-4 w-4" /> Certificates
                  </ButtonLink>
                </div>
              </div>
            </Card>
          </FadeIn>

          {data.announcements && data.announcements.length > 0 && (
            <FadeIn delay={0.12}>
              <SectionTitle title="Announcements" />
              <div className="space-y-3">
                {data.announcements.map((a) => (
                  <article key={a.id} className="glass card-hover flex gap-3.5 rounded-3xl p-4">
                    <span className="bg-brand-gradient-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-brand-300 ring-1 ring-inset ring-white/10">
                      <Megaphone className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold leading-snug">{a.title}</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{a.message}</p>
                    </div>
                  </article>
                ))}
              </div>
            </FadeIn>
          )}

          {data.recent_activity && data.recent_activity.length > 0 && (
            <FadeIn delay={0.16}>
              <SectionTitle title="Recent activity" />
              <Card tone="dark" className="p-5">
                <ol className="relative space-y-5 border-l border-white/10 pl-6">
                  {data.recent_activity.slice(0, 6).map((a) => (
                    <li key={a.id} className="relative">
                      <span
                        aria-hidden
                        className="bg-brand-gradient absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-ink-900"
                      />
                      <p className="text-sm leading-relaxed text-slate-300">
                        <span className="font-extrabold capitalize text-white">
                          {a.activity_type.replace(/_/g, " ").toLowerCase()}
                        </span>{" "}
                        — {a.description}
                      </p>
                    </li>
                  ))}
                </ol>
              </Card>
            </FadeIn>
          )}
        </div>
      </div>
    </Shell>
  );
}
