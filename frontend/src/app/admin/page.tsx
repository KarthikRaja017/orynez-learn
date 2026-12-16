"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight, Award, BookOpen, Megaphone, PlayCircle, Plus,
  TrendingUp, UserPlus, Users,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { api, fmtDate } from "@/lib/api";
import { courseImage, IMAGES } from "@/lib/images";
import { Shell } from "@/components/layout";
import {
  Avatar, Badge, ButtonLink, Card, EmptyState, ErrorState, FadeIn,
  ProgressBar, Skeleton, Stagger, StaggerItem, StatCard,
} from "@/components/ui";
import { EmptyChartArt, EmptyCoursesArt, EmptyStudentsArt, OrbitDecor } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const count = payload[0].value as number;
  return (
    <div className="rounded-xl border border-line bg-white px-3.5 py-2.5 shadow-lift">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {new Date(label).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
      </p>
      <p className="mt-0.5 font-display text-base font-extrabold text-slate-900">
        {count} enrollment{count === 1 ? "" : "s"}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    api("/api/admin/dashboard").then(setD)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load dashboard"));
  }, []);
  useEffect(() => { load(); }, [load]);

  if (error) return <Shell admin><ErrorState message={error} onRetry={load} /></Shell>;
  if (!d) {
    return (
      <Shell admin>
        <div aria-busy="true" aria-label="Loading dashboard">
          <Skeleton className="h-52 w-full" />
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-36" />)}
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
    { label: "Total students", value: d.total_students, sub: `${d.active_students} active`, icon: <Users className="h-5 w-5" />, accent: "violet" as const, spark },
    { label: "Published courses", value: d.published_courses, sub: `${d.total_courses} total`, icon: <BookOpen className="h-5 w-5" />, accent: "blue" as const },
    { label: "Chapters / Episodes", value: `${d.total_chapters} / ${d.total_episodes}`, sub: "content items", icon: <PlayCircle className="h-5 w-5" />, accent: "emerald" as const },
    { label: "Enrollments", value: d.total_enrollments, sub: `${d.completed_enrollments} completed · ${enrollments30d} in 30 days`, icon: <Award className="h-5 w-5" />, accent: "amber" as const, spark },
    { label: "Episodes completed", value: d.total_completed_episodes, sub: `${d.overall_completion_percent}% overall completion`, icon: <TrendingUp className="h-5 w-5" />, accent: "rose" as const },
  ];

  return (
    <Shell admin>
      {/* Hero band */}
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient text-white shadow-glow">
          <Image src={IMAGES.workshop} alt="" width={1600} height={500}
            className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity" />
          <OrbitDecor className="pointer-events-none absolute -right-6 -top-10 hidden h-56 w-80 opacity-70 md:block" />
          <div className="relative flex flex-wrap items-end justify-between gap-5 p-6 md:p-8">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-100">Admin console</p>
              <h1 className="mt-1.5 font-display text-3xl font-extrabold leading-tight md:text-4xl">Admin Dashboard</h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-white/85">
                Everything happening across Orynez Learn, at a glance.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="dark" dot>{d.active_students} active students</Badge>
                <Badge tone="dark" dot>{d.published_courses} published courses</Badge>
                <Badge tone="dark" dot>{d.overall_completion_percent}% overall completion</Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <ButtonLink href="/admin/courses/new" variant="light"><Plus className="h-4 w-4" /> New course</ButtonLink>
              <ButtonLink href="/admin/students/new" variant="light"><UserPlus className="h-4 w-4" /> New student</ButtonLink>
              <ButtonLink href="/admin/announcements/new" variant="light"><Megaphone className="h-4 w-4" /> New announcement</ButtonLink>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Stats */}
      <Stagger className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <StaggerItem key={s.label} className="min-w-0">
            <StatCard label={s.label} value={s.value} sub={s.sub} icon={s.icon} accent={s.accent} spark={s.spark} />
          </StaggerItem>
        ))}
      </Stagger>

      {/* Chart + popular */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <FadeIn delay={0.05} className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Enrollments — last 30 days</h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {enrollments30d} new enrollment{enrollments30d === 1 ? "" : "s"} in this period
                </p>
              </div>
              <Link href="/admin/enrollments" className="inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">
                View enrollments <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {enrollments30d === 0 ? (
              <div className="mt-5">
                <EmptyState
                  illustration={<EmptyChartArt className="w-full" />}
                  title="No enrollments in the last 30 days"
                  body="When students are enrolled in courses, their sign-ups will chart here day by day."
                  action={<ButtonLink href="/admin/enrollments/new"><Plus className="h-4 w-4" /> Enroll a student</ButtonLink>}
                />
              </div>
            ) : (
              <div className="mt-5 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={d.enrollments_by_day} margin={{ top: 8, right: 4, bottom: 0, left: -18 }} barCategoryGap="28%">
                    <defs>
                      <linearGradient id="enrollBar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                      <linearGradient id="enrollBarPeak" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" />
                        <stop offset="100%" stopColor="#7c3aed" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="#eceef6" />
                    <XAxis dataKey="day" tickLine={false} axisLine={false}
                      tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }}
                      tickFormatter={(v: string) => v.slice(5)} minTickGap={28} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false}
                      tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(124,58,237,0.06)" }} />
                    <Bar dataKey="count" name="Enrollments" radius={[7, 7, 2, 2]} maxBarSize={34}>
                      {(d.enrollments_by_day || []).map((x: any) => (
                        <Cell key={x.day} fill={x.count === maxDay && maxDay > 0 ? "url(#enrollBarPeak)" : "url(#enrollBar)"} />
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
              <h2 className="font-display text-lg font-bold text-slate-900">Most popular courses</h2>
              <Link href="/admin/courses" className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">
                All courses <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {d.popular_courses.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  illustration={<EmptyCoursesArt className="w-full" />}
                  title="No courses yet"
                  body="Create your first course and it will show up here once students enroll."
                  action={<ButtonLink href="/admin/courses/new"><Plus className="h-4 w-4" /> New course</ButtonLink>}
                />
              </div>
            ) : (
              <div className="mt-4 space-y-1.5">
                {d.popular_courses.map((c: any, i: number) => (
                  <Link key={c.id} href={`/admin/courses/${c.id}`}
                    className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-brand-50/60">
                    <span className="w-5 shrink-0 text-center font-display text-sm font-extrabold text-slate-300 group-hover:text-brand-500">
                      {i + 1}
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.thumbnail_url || courseImage(c.id)} alt=""
                      onError={(e) => { e.currentTarget.src = courseImage(c.id); }}
                      className="h-12 w-16 shrink-0 rounded-xl object-cover ring-1 ring-line" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-800">{c.title}</p>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        {c.enrollments} enrollments · {c.completions} completions
                      </p>
                      <ProgressBar
                        value={c.enrollments ? (c.completions / c.enrollments) * 100 : 0}
                        height="h-1.5" className="mt-2"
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
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <FadeIn delay={0.12}>
          <Card className="p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900">Recently registered students</h2>
              <Link href="/admin/students" className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {d.recent_students.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  illustration={<EmptyStudentsArt className="w-full" />}
                  title="No students registered yet"
                  body="Add your first student, or bulk-upload a whole class from CSV or Excel."
                  action={<ButtonLink href="/admin/students/new"><UserPlus className="h-4 w-4" /> New student</ButtonLink>}
                />
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {d.recent_students.map((s: any) => (
                  <li key={s.id}>
                    <Link href={`/admin/students/${s.id}`} className="flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-brand-50/60">
                      <Avatar name={s.full_name} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-slate-800">{s.full_name}</span>
                        <span className="block truncate text-[13px] text-slate-500">{s.email}</span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-slate-400">{fmtDate(s.created_at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </FadeIn>

        <FadeIn delay={0.16}>
          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">Recent learning activity</h2>
            {d.recent_activity.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  illustration={<EmptyChartArt className="w-full" />}
                  title="No learning activity yet"
                  body="Episode completions and other student activity will appear here as learning begins."
                />
              </div>
            ) : (
              <ol className="relative mt-5 space-y-5 border-l-2 border-brand-100 pl-6">
                {d.recent_activity.slice(0, 8).map((a: any) => (
                  <li key={a.id} className="relative">
                    <span className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full bg-brand-gradient ring-4 ring-brand-50" />
                    <p className="text-sm leading-relaxed text-slate-600">
                      <span className="font-bold text-slate-800">{a.full_name}</span>
                      {" — "}{a.description || a.activity_type}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-400">{fmtDate(a.created_at)}</p>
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
