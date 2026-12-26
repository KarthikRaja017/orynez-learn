'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Megaphone,
  Play,
  PlayCircle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { api } from '@/lib/api';
import { ORYNEZ_LEARN_MARK_3D } from '@/lib/brand';
import { courseImage } from '@/lib/images';
import { Shell } from '@/components/layout';
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  FadeIn,
  ProgressBar,
  ProgressRing,
  Skeleton,
  SkeletonCards,
  Stagger,
  StaggerItem,
  StatCard,
} from '@/components/ui';
import {
  CertificateArt,
  EmptyCoursesArt,
  Float,
  OrbitDecor,
} from '@/components/illustrations';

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
type ContinueWatching = {
  episode_id: string;
  course_id: string;
  episode_title: string;
  course_title: string;
  thumbnail_url?: string | null;
  progress_seconds: number;
  resume_seconds: number;
  duration_seconds: number;
  percent: number;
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
  continue_watching?: ContinueWatching[];
  recommended_courses?: Recommended[];
  announcements?: Array<{ id: string; title: string; message: string }>;
  recent_activity?: Array<{
    id: string;
    activity_type: string;
    description: string;
  }>;
};

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Deterministic vibrant identity per course (gradient band, tint, play + CTA). */
const COURSE_GRADIENTS = [
  'bg-violet-gradient',
  'bg-blue-gradient',
  'bg-teal-gradient',
  'bg-orange-gradient',
  'bg-pink-gradient',
  'bg-green-gradient',
  'bg-rainbow-gradient',
];
function courseGradient(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return COURSE_GRADIENTS[h % COURSE_GRADIENTS.length];
}

function statusBadge(pct: number) {
  if (pct >= 100)
    return (
      <Badge tone="green" dot>
        Completed
      </Badge>
    );
  if (pct > 0)
    return (
      <Badge tone="violet" dot>
        In progress
      </Badge>
    );
  return (
    <Badge tone="orange" dot>
      Not started
    </Badge>
  );
}

function CourseCard({ c }: { c: DashCourse }) {
  const pct = Math.round(c.progress_percent);
  return (
    <Link
      href={`/learn/${c.course_id}`}
      className="card-hover lms-bento-card group flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="relative h-44 shrink-0 overflow-hidden bg-[#1b1240]">
        <Image
          src={c.thumbnail_url || courseImage(c.course_id)}
          alt={c.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#120b2d]/80 via-[#1b1240]/20 to-transparent"
        />
        <span className="absolute left-3.5 top-3.5">
          {statusBadge(c.progress_percent)}
        </span>
        <span className="lms-tabular absolute bottom-3.5 right-3.5 rounded-full border border-white/25 bg-[#120b2d]/65 px-2.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
          {pct}%
        </span>
        <span className="absolute bottom-3.5 left-3.5 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white shadow-lift backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-brand-600 group-hover:border-brand-400">
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-display text-[18px] font-bold leading-snug tracking-[-0.015em] text-[#14102e]">
          {c.title}
        </h3>
        <p className="mt-1 truncate text-[13px] font-medium text-slate-500">
          {c.instructor_name || 'Orynez Faculty'} · {c.episode_count} episodes
        </p>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar
            value={c.progress_percent}
            tone="light"
            className="flex-1"
          />
          <span className="lms-tabular shrink-0 text-xs font-bold text-slate-600">
            {c.completed_episodes}/{c.total_episodes} done
          </span>
        </div>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-brand-700 transition-all group-hover:gap-2.5 group-hover:text-brand-600">
          {pct >= 100
            ? 'Review course'
            : pct > 0
              ? 'Continue learning'
              : 'Start course'}
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(r).padStart(2, '0')}`;
}

function ContinueWatchingCard({ item }: { item: ContinueWatching }) {
  const grad = courseGradient(item.course_id + item.course_title);
  const pct = Math.min(100, Math.max(0, Math.round(item.percent)));
  return (
    <Link
      href={`/watch/${item.episode_id}`}
      className="card-hover group block w-[260px] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-white shadow-card hover:shadow-lift sm:w-[300px]">
      <div className={`${grad} relative h-32 overflow-hidden`}>
        <Image
          src={item.thumbnail_url || courseImage(item.course_id)}
          alt=""
          fill
          sizes="300px"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden
          className={`${grad} absolute inset-0 opacity-25 mix-blend-multiply transition duration-500 group-hover:opacity-10`}
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span
            className={`${grad} flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lift transition duration-300 group-hover:scale-110`}>
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </span>
        <span className="absolute bottom-2.5 right-2.5 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-extrabold tabular-nums text-white backdrop-blur">
          Resume at {fmtClock(item.resume_seconds)}
          {item.duration_seconds > 0
            ? ` / ${fmtClock(item.duration_seconds)}`
            : ''}
        </span>
        {/* watched progress along the thumbnail's bottom edge */}
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1.5 bg-slate-950/35">
          <span
            className="bg-rainbow-gradient block h-full"
            style={{ width: `${pct}%` }}
          />
        </span>
      </div>
      <div className="p-4">
        <h3 className="truncate font-display text-[15px] font-bold leading-snug text-slate-900">
          {item.episode_title}
        </h3>
        <p className="mt-0.5 truncate text-[13px] text-slate-500">
          {item.course_title}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <span
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 flex-1 overflow-hidden rounded-full bg-brand-100">
            <span
              className="bg-rainbow-gradient block h-full rounded-full"
              style={{ width: `${pct}%` }}
            />
          </span>
          <span className="shrink-0 text-xs font-bold tabular-nums text-slate-600">
            {pct}% watched
          </span>
        </div>
      </div>
    </Link>
  );
}

function SectionTitle({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-900">
          {title}
        </h2>
        {sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export default function StudentDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    setData(null);
    api('/api/student/dashboard')
      .then((d) => setData(d as Dashboard))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  if (error) {
    return (
      <Shell>
        <ErrorState tone="light" message={error} onRetry={load} />
      </Shell>
    );
  }

  if (!data) {
    return (
      <Shell>
        <div
          aria-busy="true"
          aria-label="Loading your dashboard"
          className="space-y-6">
          <Skeleton tone="light" className="h-56 w-full !rounded-2xl" />
          <div className="grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} tone="light" className="h-36" />
            ))}
          </div>
          <SkeletonCards count={4} tone="light" />
        </div>
      </Shell>
    );
  }

  const cont =
    data.courses.find(
      (c) => c.progress_percent > 0 && c.progress_percent < 100,
    ) ||
    data.courses.find((c) => c.progress_percent < 100) ||
    data.courses[0];
  const firstName = data.user.full_name.split(/\s+/)[0] || data.user.full_name;
  const overall = Math.round(data.overall_progress);

  return (
    <Shell>
      {/* ---------- Obsidian-violet spotlight hero ---------- */}
      <FadeIn>
        <section className="lms-aurora-hero rounded-[22px]">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-5 px-6 py-6 sm:px-7 lg:px-8">
            <div className="min-w-0 flex-1 basis-72">
              <div className="flex flex-wrap items-center gap-2">
                <span className="lms-hero-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-100">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-300 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-fuchsia-300" />
                  </span>
                  Student portal
                </span>
                <span className="lms-hero-chip lms-tabular inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-violet-100">
                  <BookOpen className="h-3.5 w-3.5 text-violet-200" />
                  {data.total_courses} course{data.total_courses === 1 ? '' : 's'}
                </span>
                <span className="lms-hero-chip lms-tabular inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-violet-100">
                  <Flame className="h-3.5 w-3.5 text-amber-300" />
                  {data.completed_episodes} episode{data.completed_episodes === 1 ? '' : 's'} done
                </span>
                <span className="lms-hero-chip lms-tabular inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-violet-100">
                  <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
                  {overall}% overall
                </span>
              </div>
              <h1 className="mt-3 font-display text-[28px] font-extrabold leading-[1.08] tracking-[-0.025em] text-white md:text-[32px]">
                {greeting()},{' '}
                <span className="bg-gradient-to-r from-violet-200 via-fuchsia-200 to-sky-200 bg-clip-text text-transparent">
                  {firstName}
                </span>
              </h1>
              <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-violet-100/80">
                {data.total_courses === 0
                  ? 'Your courses will appear here as soon as your administrator assigns them.'
                  : overall >= 100
                    ? 'Outstanding — you have completed everything assigned to you. Time to collect your certificates.'
                    : `You are ${overall}% through your learning journey. One more episode today keeps the momentum going.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {cont ? (
                  <Link
                    href={`/learn/${cont.course_id}`}
                    className="inline-flex max-w-full items-center gap-2 rounded-full bg-white px-4.5 py-2 text-[13.5px] font-extrabold text-[#241357] shadow-[0_12px_26px_-10px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 hover:bg-violet-50 active:scale-[0.98]">
                    <Play className="h-4 w-4 shrink-0 fill-current text-brand-700" />
                    <span className="truncate">
                      {cont.progress_percent > 0 ? 'Continue' : 'Start'}:{' '}
                      {cont.title}
                    </span>
                  </Link>
                ) : (
                  <Link
                    href="/my-courses"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4.5 py-2 text-[13.5px] font-extrabold text-[#241357] shadow-[0_12px_26px_-10px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 hover:bg-violet-50">
                    <BookOpen className="h-4 w-4 text-brand-700" /> Browse my courses
                  </Link>
                )}
                <Link
                  href="/certificates"
                  className="lms-hero-chip inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20">
                  <Award className="h-4 w-4 text-violet-200" /> My certificates
                </Link>
              </div>
            </div>

            <div className="relative hidden h-28 w-28 shrink-0 items-center justify-center md:flex">
              <div
                aria-hidden
                className="lms-orbit-slow absolute h-28 w-28 rounded-full border border-dashed border-white/30"
              />
              <div
                aria-hidden
                className="absolute h-20 w-20 rounded-full bg-white/25 blur-xl"
              />
              <Float>
                <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-white p-2.5 shadow-[0_18px_38px_-10px_rgba(10,5,30,0.55)] ring-4 ring-white/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ORYNEZ_LEARN_MARK_3D}
                    alt="Orynez Learn"
                    className="h-full w-full object-contain"
                    draggable={false}
                  />
                </div>
              </Float>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* ---------- Stat cards ---------- */}
      <Stagger className="mt-5 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-4">
        <StaggerItem className="h-full">
          <StatCard
            tone="light"
            accent="violet"
            icon={<BookOpen className="h-5.5 w-5.5" />}
            value={data.total_courses}
            label="My courses"
            sub="Assigned to you"
          />
        </StaggerItem>
        <StaggerItem className="h-full">
          <StatCard
            tone="light"
            accent="emerald"
            icon={<CheckCircle2 className="h-5.5 w-5.5" />}
            value={data.completed_courses}
            label="Completed"
            sub="Courses finished"
          />
        </StaggerItem>
        <StaggerItem className="h-full">
          <StatCard
            tone="light"
            accent="blue"
            icon={<Clock className="h-5.5 w-5.5" />}
            value={data.in_progress_courses}
            label="In progress"
            sub="Keep the streak alive"
          />
        </StaggerItem>
        <StaggerItem className="h-full">
          <StatCard
            tone="light"
            accent="amber"
            icon={<PlayCircle className="h-5.5 w-5.5" />}
            value={data.completed_episodes}
            label="Episodes done"
            sub="Lessons completed"
          />
        </StaggerItem>
      </Stagger>

      {/* ---------- Continue watching (resume where you stopped) ---------- */}
      {data.continue_watching && data.continue_watching.length > 0 && (
        <FadeIn delay={0.03} className="mt-8">
          <SectionTitle
            title="Continue watching"
            sub="Pick up each lesson exactly where you stopped."
          />
          <div className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2">
            {data.continue_watching.map((item) => (
              <ContinueWatchingCard key={item.episode_id} item={item} />
            ))}
          </div>
        </FadeIn>
      )}

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-3">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0 xl:col-span-2">
          <FadeIn delay={0.05}>
            <SectionTitle
              title="Continue learning"
              sub="Jump straight back into your courses."
              action={
                data.courses.length > 0 ? (
                  <ButtonLink href="/my-courses" variant="ghost" size="sm">
                    View all courses <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                ) : undefined
              }
            />
            {data.courses.length === 0 ? (
              <EmptyState
                tone="light"
                illustration={<EmptyCoursesArt className="h-auto w-full" />}
                title="No courses yet"
                body="Your administrator will assign courses to you. Check back soon - or peek at your notifications for updates."
                action={
                  <ButtonLink href="/notifications" variant="light">
                    Check notifications
                  </ButtonLink>
                }
              />
            ) : (
              <Stagger className="grid gap-4 sm:grid-cols-2">
                {data.courses.slice(0, 4).map((c) => (
                  <StaggerItem key={c.id} className="h-full">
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
              <div className="grid gap-4 sm:grid-cols-2">
                {data.recommended_courses.map((c) => (
                  <article
                    key={c.id}
                    className="card-hover group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card hover:shadow-lift">
                    <div
                      aria-hidden
                      className={`${courseGradient(c.id + c.title)} h-1.5`}
                    />
                    <div className="relative h-36 shrink-0 overflow-hidden">
                      <Image
                        src={c.thumbnail_url || courseImage(c.id)}
                        alt={c.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden
                        className={`${courseGradient(c.id + c.title)} absolute inset-0 opacity-25 mix-blend-multiply transition duration-500 group-hover:opacity-10`}
                      />
                      {c.difficulty && (
                        <span className="absolute left-3 top-3">
                          <Badge tone="pink">{c.difficulty}</Badge>
                        </span>
                      )}
                      <span className="bg-rainbow-gradient absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-white shadow-card">
                        <Sparkles className="h-3.5 w-3.5" /> Recommended
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="line-clamp-2 font-display text-[17px] font-bold leading-snug text-slate-900">
                        {c.title}
                      </h3>
                      <p className="mt-1 text-[13px] text-slate-500">
                        {c.episode_count} episodes
                        {c.difficulty ? ` · ${c.difficulty}` : ''}
                      </p>
                      <p className="mt-auto pt-3 text-[13px] leading-relaxed text-slate-500">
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
        <div className="min-w-0 space-y-6">
          <FadeIn delay={0.08}>
            <SectionTitle title="Overall progress" />
            <Card tone="light" className="relative overflow-hidden p-6">
              <OrbitDecor className="pointer-events-none absolute -right-12 -top-12 w-48 opacity-60" />
              <div className="relative flex flex-col items-center text-center">
                <ProgressRing
                  value={data.overall_progress}
                  size={132}
                  tone="light"
                  label="complete"
                />
                <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Flame className="h-4.5 w-4.5 text-orange-500" />
                  {data.completed_episodes} episode
                  {data.completed_episodes === 1 ? '' : 's'} completed
                </p>
                <p className="mt-1 text-[13px] text-slate-500">
                  {data.completed_courses} of {data.total_courses} course
                  {data.total_courses === 1 ? '' : 's'} finished
                </p>
                <Float slow className="mt-3 w-28">
                  <CertificateArt className="h-auto w-full" />
                </Float>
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
                {data.announcements.map((a, i) => (
                  <article
                    key={a.id}
                    className="card-hover flex gap-3.5 rounded-2xl border border-line bg-white p-4 shadow-card hover:shadow-lift">
                    <span
                      className={`${COURSE_GRADIENTS[i % COURSE_GRADIENTS.length]} flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-card`}>
                      <Megaphone className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold leading-snug text-slate-900">
                        {a.title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                        {a.message}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </FadeIn>
          )}

          {data.recent_activity && data.recent_activity.length > 0 && (
            <FadeIn delay={0.16}>
              <SectionTitle title="Recent activity" />
              <Card tone="light" className="p-5">
                <ol className="relative space-y-5 border-l-2 border-brand-100 pl-6">
                  {data.recent_activity.slice(0, 6).map((a, i) => (
                    <li key={a.id} className="relative">
                      <span
                        aria-hidden
                        className={`${COURSE_GRADIENTS[i % COURSE_GRADIENTS.length]} absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white`}
                      />
                      <p className="text-sm leading-relaxed text-slate-600">
                        <span className="font-extrabold capitalize text-slate-900">
                          {a.activity_type.replace(/_/g, ' ').toLowerCase()}
                        </span>{' '}
                        - {a.description}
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
