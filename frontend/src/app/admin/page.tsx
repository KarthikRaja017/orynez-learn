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
import { courseImage } from '@/lib/images';
import { Shell } from '@/components/layout';
import {
  Avatar,
  Badge,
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
  DashboardArt,
  EmptyChartArt,
  Float,
  ReportsArt,
  StudentsArt,
} from '@/components/illustrations';

/* eslint-disable @typescript-eslint/no-explicit-any */
const GRADS = [
  'bg-violet-gradient',
  'bg-blue-gradient',
  'bg-teal-gradient',
  'bg-green-gradient',
  'bg-orange-gradient',
  'bg-pink-gradient',
  'bg-rainbow-gradient',
];
const SOFTS = [
  'bg-violet-50 ring-violet-100',
  'bg-sky-50 ring-sky-100',
  'bg-teal-50 ring-teal-100',
  'bg-emerald-50 ring-emerald-100',
  'bg-orange-50 ring-orange-100',
  'bg-pink-50 ring-pink-100',
];
const HOVERS = [
  'hover:!bg-violet-50/70',
  'hover:!bg-sky-50/70',
  'hover:!bg-teal-50/70',
  'hover:!bg-emerald-50/70',
  'hover:!bg-orange-50/70',
  'hover:!bg-pink-50/70',
];
const hashOf = (seed: unknown) => {
  let h = 0;
  const s = String(seed ?? '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};
const gradFor = (seed: unknown) => GRADS[hashOf(seed) % GRADS.length];
const softFor = (seed: unknown) => SOFTS[hashOf(seed) % SOFTS.length];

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
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-5">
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
      {/* Hero band */}
      <FadeIn>
        <div className="relative overflow-hidden rounded-2xl bg-rainbow-soft ring-1 ring-inset ring-brand-100 shadow-card">
          <div
            className="bg-dotgrid pointer-events-none absolute inset-0 opacity-60"
            aria-hidden
          />
          <div className="relative flex flex-wrap items-center justify-between gap-5 p-5 md:p-6">
            <div className="min-w-0 flex-1 basis-72">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.18em]">
                Admin console
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">
                Admin <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Everything happening across Orynez Learn, at a glance.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="teal" dot>
                  {d.active_students} active students
                </Badge>
                <Badge tone="pink" dot>
                  {d.published_courses} published courses
                </Badge>
                <Badge tone="orange" dot>
                  {d.overall_completion_percent}% overall completion
                </Badge>
              </div>
            </div>
            <Float className="hidden shrink-0 md:block">
              <DashboardArt className="w-40 lg:w-48" />
            </Float>
            <div className="flex w-full flex-wrap gap-2.5">
              <ButtonLink href="/admin/courses/new">
                <Plus className="h-4 w-4" /> New course
              </ButtonLink>
              <ButtonLink href="/admin/students/new" variant="secondary">
                <UserPlus className="h-4 w-4 text-teal-600" /> New student
              </ButtonLink>
              <ButtonLink href="/admin/announcements/new" variant="secondary">
                <Megaphone className="h-4 w-4 text-pink-600" /> New announcement
              </ButtonLink>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Stats */}
      <Stagger className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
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

      {/* Chart + popular */}
      <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-3 [&>*]:min-w-0">
        <FadeIn delay={0.05} className="min-w-0 lg:col-span-2">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                  <span className="rounded-xl bg-rainbow-gradient p-2 text-white shadow-glow">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                  Enrollments - last 30 days
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {enrollments30d} new enrollment
                  {enrollments30d === 1 ? '' : 's'} in this period
                </p>
              </div>
              <Link
                href="/admin/enrollments"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">
                View enrollments <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {enrollments30d === 0 ? (
              <div className="mt-5">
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
              <div className="mt-5 h-72 w-full min-w-0 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={d.enrollments_by_day}
                    margin={{ top: 8, right: 4, bottom: 0, left: -18 }}
                    barCategoryGap="28%">
                    <CartesianGrid vertical={false} stroke="#eceef6" />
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
                      radius={[7, 7, 2, 2]}
                      maxBarSize={34}
                      animationDuration={900}
                      animationEasing="ease-out">
                      {(d.enrollments_by_day || []).map((x: any, i: number) => (
                        <Cell
                          key={x.day}
                          fill={
                            x.count === maxDay && maxDay > 0
                              ? '#db2777'
                              : [
                                  '#7c3aed',
                                  '#2563eb',
                                  '#0d9488',
                                  '#16a34a',
                                  '#f97316',
                                  '#ec4899',
                                ][i % 6]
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

        <FadeIn delay={0.1}>
          <Card className="p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                <span className="rounded-xl bg-orange-gradient p-2 text-white">
                  <Award className="h-4 w-4" />
                </span>
                Most popular courses
              </h2>
              <Link
                href="/admin/courses"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">
                All courses <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {d.popular_courses.length === 0 ? (
              <div className="mt-5">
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
              <div className="mt-4 space-y-1.5">
                {d.popular_courses.map((c: any, i: number) => (
                  <Link
                    key={c.id}
                    href={`/admin/courses/${c.id}`}
                    className={`group flex items-center gap-3 rounded-2xl p-2 transition duration-300 hover:-translate-y-0.5 ${HOVERS[i % HOVERS.length]}`}>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-sm font-extrabold text-white transition ${gradFor(c.id)}`}>
                      {i + 1}
                    </span>
                    <span className="h-12 w-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.thumbnail_url || courseImage(c.id)}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.src = courseImage(c.id);
                        }}
                        className="h-full w-full object-cover transition duration-500"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-800">
                        {c.title}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        {c.enrollments} enrollments · {c.completions}{' '}
                        completions
                      </p>
                      <ProgressBar
                        value={
                          c.enrollments
                            ? (c.completions / c.enrollments) * 100
                            : 0
                        }
                        height="h-1.5"
                        className="mt-2"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </FadeIn>
      </div>

      {/* Recent students + activity */}
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <FadeIn delay={0.12}>
          <Card className="p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                <span className="rounded-xl bg-teal-gradient p-2 text-white">
                  <Users className="h-4 w-4" />
                </span>
                Recently registered students
              </h2>
              <Link
                href="/admin/students"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {d.recent_students.length === 0 ? (
              <div className="mt-5">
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
              <ul className="mt-3 divide-y divide-slate-100">
                {d.recent_students.map((s: any, i: number) => (
                  <li key={s.id}>
                    <Link
                      href={`/admin/students/${s.id}`}
                      className={`group flex items-center gap-3 rounded-xl px-2 py-3 transition duration-300 ${HOVERS[i % HOVERS.length]}`}>
                      <Avatar
                        name={s.full_name}
                        size={40}
                        className="transition duration-300"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-slate-800">
                          {s.full_name}
                        </span>
                        <span className="block truncate text-[13px] text-slate-500">
                          {s.email}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-slate-400">
                        {fmtDate(s.created_at)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </FadeIn>

        <FadeIn delay={0.16}>
          <Card className="p-6">
            <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
              <span className="rounded-xl bg-pink-gradient p-2 text-white">
                <PlayCircle className="h-4 w-4" />
              </span>
              Recent learning activity
            </h2>
            {d.recent_activity.length === 0 ? (
              <div className="mt-5">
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
              <ol className="relative mt-5 space-y-5 border-l-2 border-brand-100 pl-6">
                {d.recent_activity.slice(0, 8).map((a: any, i: number) => (
                  <li key={a.id} className="relative">
                    <span
                      className={`absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${GRADS[i % GRADS.length]}`}
                    />
                    <p className="text-sm leading-relaxed text-slate-600">
                      <span className="font-bold text-slate-800">
                        {a.full_name}
                      </span>
                      {' - '}
                      {a.description || a.activity_type}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-400">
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
