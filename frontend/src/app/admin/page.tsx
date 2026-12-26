'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Megaphone,
  PlayCircle,
  Plus,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api, fmtDate } from '@/lib/api';
import { ORYNEZ_LEARN_MARK_3D } from '@/lib/brand';
import { courseImage } from '@/lib/images';
import { Shell } from '@/components/layout';
import {
  Avatar,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  FadeIn,
  ProgressBar,
  Skeleton,
  Stagger,
  StaggerItem,
  StatCard,
} from '@/components/ui';
import {
  CoursesArt,
  EmptyChartArt,
  Float,
  ReportsArt,
  StudentsArt,
} from '@/components/illustrations';

/* eslint-disable @typescript-eslint/no-explicit-any */

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const count = payload[0].value as number;
  return (
    <div className="rounded-xl border border-line bg-white px-3.5 py-2.5 shadow-lift">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {new Date(label).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}
      </p>
      <p className="mt-0.5 font-display text-base font-extrabold text-slate-900">
        {count} enrollment{count === 1 ? '' : 's'}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api('/api/admin/dashboard')
      .then(setD)
      .catch((e) =>
        setError(e instanceof Error ? e.message : 'Failed to load dashboard'),
      );
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (error)
    return (
      <Shell admin>
        <ErrorState message={error} onRetry={load} />
      </Shell>
    );
  if (!d) {
    return (
      <Shell admin>
        <div aria-busy="true" aria-label="Loading dashboard">
          <Skeleton className="h-52 w-full" />
          <div className="mt-5 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-36" />
            ))}
          </div>
          <Skeleton className="mt-5 h-80 w-full" />
        </div>
      </Shell>
    );
  }

  const spark: number[] = (d.enrollments_by_day || []).map((x: any) => x.count);
  const enrollments30d = spark.reduce((a, b) => a + b, 0);
  const maxDay = Math.max(...spark, 0);

  const stats = [
    {
      label: 'Total students',
      value: d.total_students,
      sub: `${d.active_students} active`,
      icon: <Users className="h-5 w-5" />,
      accent: 'violet' as const,
      spark,
    },
    {
      label: 'Published courses',
      value: d.published_courses,
      sub: `${d.total_courses} total`,
      icon: <BookOpen className="h-5 w-5" />,
      accent: 'blue' as const,
    },
    {
      label: 'Chapters / Episodes',
      value: `${d.total_chapters} / ${d.total_episodes}`,
      sub: 'content items',
      icon: <PlayCircle className="h-5 w-5" />,
      accent: 'emerald' as const,
    },
    {
      label: 'Enrollments',
      value: d.total_enrollments,
      sub: `${d.completed_enrollments} completed · ${enrollments30d} in 30 days`,
      icon: <Award className="h-5 w-5" />,
      accent: 'amber' as const,
      spark,
    },
    {
      label: 'Episodes completed',
      value: d.total_completed_episodes,
      sub: `${d.overall_completion_percent}% overall completion`,
      icon: <TrendingUp className="h-5 w-5" />,
      accent: 'rose' as const,
    },
  ];

  return (
    <Shell admin>
      {/* Balanced obsidian-violet command hero */}
      <FadeIn>
        <div className="lms-aurora-hero rounded-[22px]">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-5 px-6 py-6 sm:px-7 lg:px-8">
            <div className="min-w-0 flex-1 basis-72">
              <div className="flex flex-wrap items-center gap-2">
                <span className="lms-hero-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-100">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  </span>
                  Admin console
                </span>
                <span className="lms-hero-chip lms-tabular inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-violet-100">
                  <Users className="h-3.5 w-3.5 text-emerald-300" />
                  {d.active_students} active
                </span>
                <span className="lms-hero-chip lms-tabular inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-violet-100">
                  <BookOpen className="h-3.5 w-3.5 text-fuchsia-300" />
                  {d.published_courses} published
                </span>
                <span className="lms-hero-chip lms-tabular inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-violet-100">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-300" />
                  {d.overall_completion_percent}% done
                </span>
              </div>
              <h1 className="mt-3 font-display text-[28px] font-extrabold leading-[1.08] tracking-[-0.025em] text-white md:text-[32px]">
                Command{' '}
                <span className="bg-gradient-to-r from-violet-200 via-fuchsia-200 to-sky-200 bg-clip-text text-transparent">
                  Center
                </span>
              </h1>
              <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-violet-100/80">
                Manage courses, learners, enrollments and completion insights across Orynez Learn.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/admin/courses/new"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4.5 py-2 text-[13.5px] font-extrabold text-[#241357] shadow-[0_12px_26px_-10px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 hover:bg-violet-50">
                  <Plus className="h-4 w-4 text-brand-700" /> New course
                </Link>
                <Link
                  href="/admin/students/new"
                  className="lms-hero-chip inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20">
                  <UserPlus className="h-4 w-4 text-emerald-300" /> New student
                </Link>
                <Link
                  href="/admin/announcements/new"
                  className="lms-hero-chip inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20">
                  <Megaphone className="h-4 w-4 text-fuchsia-300" /> Announce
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
        </div>
      </FadeIn>

      {/* Stats */}
      <Stagger className="mt-5 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <StaggerItem key={s.label} className="h-full min-w-0">
            <StatCard
              label={s.label}
              value={s.value}
              sub={s.sub}
              icon={s.icon}
              accent={s.accent}
              spark={s.spark}
            />
          </StaggerItem>
        ))}
      </Stagger>

      {/* Chart + popular (equal-height aligned row) */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3 [&>*]:min-w-0">
        <FadeIn delay={0.05} className="min-w-0 lg:col-span-2">
          <Card className="flex h-full flex-col p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-[#14102e]">
                  <span className="rounded-xl bg-brand-gradient p-2 text-white shadow-glow">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                  Enrollments · last 30 days
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {enrollments30d} new enrollment
                  {enrollments30d === 1 ? '' : 's'} in this period
                </p>
              </div>
              <Link
                href="/admin/enrollments"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-600">
                View enrollments <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {enrollments30d === 0 ? (
              <div className="mt-5 flex flex-1 flex-col justify-center">
                <EmptyState
                  illustration={
                    <Float>
                      <EmptyChartArt className="w-full" />
                    </Float>
                  }
                  title="No enrollments in the last 30 days"
                  body="When students are enrolled in courses, their sign-ups will chart here day by day."
                  action={
                    <ButtonLink href="/admin/enrollments/new">
                      <Plus className="h-4 w-4" /> Enroll a student
                    </ButtonLink>
                  }
                />
              </div>
            ) : (
              <div className="mt-5 h-72 w-full min-w-0 flex-1 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={d.enrollments_by_day}
                    margin={{ top: 8, right: 4, bottom: 0, left: -18 }}
                    barCategoryGap="28%">
                    <CartesianGrid vertical={false} stroke="#ede9fe" />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
                      tickFormatter={(v: string) => v.slice(5)}
                      minTickGap={28}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ fill: 'rgba(124,58,237,0.06)' }}
                    />
                    <Bar
                      dataKey="count"
                      name="Enrollments"
                      radius={[8, 8, 2, 2]}
                      maxBarSize={34}
                      animationDuration={600}
                      animationEasing="ease-out">
                      {(d.enrollments_by_day || []).map((x: any, i: number) => (
                        <Cell
                          key={x.day}
                          fill={
                            x.count === maxDay && maxDay > 0
                              ? '#5b21b6'
                              : i % 2 === 0
                                ? '#7c3aed'
                                : '#8b5cf6'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </FadeIn>

        <FadeIn delay={0.1} className="min-w-0">
          <Card className="flex h-full flex-col p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-[#14102e]">
                <span className="rounded-xl bg-brand-gradient p-2 text-white shadow-glow">
                  <Award className="h-4 w-4" />
                </span>
                Popular courses
              </h2>
              <Link
                href="/admin/courses"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-600">
                All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {d.popular_courses.length === 0 ? (
              <div className="mt-5 flex flex-1 flex-col justify-center">
                <EmptyState
                  illustration={
                    <Float>
                      <CoursesArt className="w-full" />
                    </Float>
                  }
                  title="No courses yet"
                  body="Create your first course and it will show up here once students enroll."
                  action={
                    <ButtonLink href="/admin/courses/new">
                      <Plus className="h-4 w-4" /> New course
                    </ButtonLink>
                  }
                />
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                {d.popular_courses.map((c: any, i: number) => (
                  <Link
                    key={c.id}
                    href={`/admin/courses/${c.id}`}
                    className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-violet-50/70">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-display text-xs font-extrabold ${
                        i === 0
                          ? 'bg-brand-gradient text-white shadow-sm'
                          : 'bg-violet-50 text-brand-700 ring-1 ring-inset ring-violet-200/80'
                      }`}>
                      {i + 1}
                    </span>
                    <span className="h-11 w-16 shrink-0 overflow-hidden rounded-lg ring-1 ring-violet-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.thumbnail_url || courseImage(c.id)}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.src = courseImage(c.id);
                        }}
                        className="h-full w-full object-cover"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#14102e] group-hover:text-brand-700">
                        {c.title}
                      </p>
                      <p className="lms-tabular mt-0.5 text-xs font-medium text-slate-500">
                        {c.enrollments} enrolled · {c.completions} done
                      </p>
                      <ProgressBar
                        value={
                          c.enrollments
                            ? (c.completions / c.enrollments) * 100
                            : 0
                        }
                        height="h-1.5"
                        className="mt-1.5"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </FadeIn>
      </div>

      {/* Recent students + activity (equal-height aligned row) */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <FadeIn delay={0.12} className="min-w-0">
          <Card className="flex h-full flex-col p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-[#14102e]">
                <span className="rounded-xl bg-teal-gradient p-2 text-white">
                  <Users className="h-4 w-4" />
                </span>
                Recent students
              </h2>
              <Link
                href="/admin/students"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-600">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {d.recent_students.length === 0 ? (
              <div className="mt-5 flex flex-1 flex-col justify-center">
                <EmptyState
                  illustration={
                    <Float>
                      <StudentsArt className="w-full" />
                    </Float>
                  }
                  title="No students registered yet"
                  body="Add your first student, or bulk-upload a whole class from CSV or Excel."
                  action={
                    <ButtonLink href="/admin/students/new">
                      <UserPlus className="h-4 w-4" /> New student
                    </ButtonLink>
                  }
                />
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-violet-100/70">
                {d.recent_students.map((s: any) => (
                  <li key={s.id}>
                    <Link
                      href={`/admin/students/${s.id}`}
                      className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-violet-50/70">
                      <Avatar name={s.full_name} size={38} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-[#14102e] group-hover:text-brand-700">
                          {s.full_name}
                        </span>
                        <span className="block truncate text-[12.5px] text-slate-500">
                          {s.email}
                        </span>
                      </span>
                      <span className="lms-tabular shrink-0 text-xs font-semibold text-slate-400">
                        {fmtDate(s.created_at)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </FadeIn>

        <FadeIn delay={0.16} className="min-w-0">
          <Card className="flex h-full flex-col p-6">
            <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-[#14102e]">
              <span className="rounded-xl bg-brand-gradient p-2 text-white">
                <PlayCircle className="h-4 w-4" />
              </span>
              Recent activity
            </h2>
            {d.recent_activity.length === 0 ? (
              <div className="mt-5 flex flex-1 flex-col justify-center">
                <EmptyState
                  illustration={
                    <Float slow>
                      <ReportsArt className="w-full" />
                    </Float>
                  }
                  title="No learning activity yet"
                  body="Episode completions and other student activity will appear here as learning begins."
                />
              </div>
            ) : (
              <ol className="relative mt-5 space-y-4 border-l-2 border-violet-200/80 pl-5">
                {d.recent_activity.slice(0, 8).map((a: any) => (
                  <li key={a.id} className="relative">
                    <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-white" />
                    <p className="text-sm leading-relaxed text-slate-600">
                      <span className="font-bold text-[#14102e]">
                        {a.full_name}
                      </span>
                      {' · '}
                      {a.description || a.activity_type}
                    </p>
                    <p className="lms-tabular mt-0.5 text-xs font-semibold text-slate-400">
                      {fmtDate(a.created_at)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </FadeIn>
      </div>
    </Shell>
  );
}
