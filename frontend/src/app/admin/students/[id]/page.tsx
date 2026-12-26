"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Award, BookOpen, CalendarDays, Clock, FileText, Mail, PlayCircle, Plus, UserPlus,
} from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell } from "@/components/layout";
import { UserAvatar } from "@/components/avatar";
import {
  Badge, Breadcrumbs, ButtonLink, Card, CountUp, EmptyState, ErrorState,
  FadeIn, ProgressBar, Skeleton, Stagger, StaggerItem, StatCard,
} from "@/components/ui";
import { CoursesArt, Float, ReportsArt, StudentsArt } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */
const GRADS = ["bg-violet-gradient","bg-blue-gradient","bg-teal-gradient","bg-green-gradient","bg-orange-gradient","bg-pink-gradient","bg-rainbow-gradient"];
const HOVERS = ["hover:!bg-violet-50/70","hover:!bg-sky-50/70","hover:!bg-teal-50/70","hover:!bg-emerald-50/70","hover:!bg-orange-50/70","hover:!bg-pink-50/70"];
const hashOf = (seed: unknown) => { let h=0; const s=String(seed??""); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };
const gradFor = (seed: unknown) => GRADS[hashOf(seed)%GRADS.length];
const BADGE_TONES = ["violet","blue","teal","green","orange","pink"] as const;
const badgeFor = (seed: unknown) => BADGE_TONES[hashOf(seed)%BADGE_TONES.length];


export default function StudentDetail() {
  const { id } = useParams<{ id: string }>();
  const [s, setS] = useState<any>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    api(`/api/admin/students/${id}`).then(setS)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load student"));
  }, [id]);
  useEffect(() => { load(); }, [load]);

  if (error) {
    return (
      <Shell admin>
        <Breadcrumbs items={[{ label: "Students", href: "/admin/students" }, { label: "Student" }]} />
        <ErrorState message={error} onRetry={load} />
      </Shell>
    );
  }
  if (!s) {
    return (
      <Shell admin>
        <div aria-busy="true" aria-label="Loading student">
          <Skeleton className="h-48 w-full" />
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
          </div>
          <Skeleton className="mt-5 h-64 w-full" />
        </div>
      </Shell>
    );
  }

  const enrollments: any[] = s.enrollments || [];
  const activity: any[] = s.recent_activity || [];
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((sum, e) => sum + (e.progress_percent || 0), 0) / enrollments.length)
    : 0;

  return (
    <Shell admin>
      <Breadcrumbs items={[
        { label: "Students", href: "/admin/students" },
        { label: s.full_name },
      ]} />

      {/* Profile header */}
      <FadeIn>
        <div className="relative overflow-hidden rounded-2xl bg-rainbow-gradient text-white shadow-glow">
          <div className="bg-dotgrid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
          <div className="relative flex flex-wrap items-center gap-5 p-5 md:p-6">
            <UserAvatar name={s.full_name} src={s.profile_image_url} size={84} className="!ring-4 !ring-white/40 shadow-lift transition duration-300" />
            <div className="min-w-0 flex-1 basis-64">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-3xl font-extrabold leading-tight">{s.full_name}</h1>
                <Badge tone={s.status === "active" ? "green" : s.status === "suspended" ? "rose" : "slate"} dot>
                  {s.status}
                </Badge>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-medium text-white/85">
                <span className="inline-flex items-center gap-1.5"><Mail className="h-4 w-4" /> {s.email}</span>
                <span>@{s.username}</span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" /> Registered {fmtDate(s.created_at)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" /> Last login: {s.last_login_at ? fmtDate(s.last_login_at) : "Never"}
                </span>
              </div>
            </div>
            <Float className="hidden shrink-0 lg:block"><StudentsArt className="w-36 rounded-2xl bg-white/90 p-2 shadow-lift" /></Float>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={`/admin/reports/students/${id}`} variant="light">
                <FileText className="h-4 w-4" /> Full report
              </ButtonLink>
              <ButtonLink href="/admin/enrollments/new" variant="light">
                <UserPlus className="h-4 w-4" /> Enroll in a course
              </ButtonLink>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Stats */}
      <Stagger className="mt-5 grid gap-4 sm:grid-cols-3">
        <StaggerItem className="h-full">
          <StatCard label="Active enrollments" value={s.active_enrollments}
            sub={`${enrollments.length} total enrollment${enrollments.length === 1 ? "" : "s"}`}
            accent="violet" icon={<BookOpen className="h-5 w-5" />} />
        </StaggerItem>
        <StaggerItem className="h-full">
          <StatCard label="Episodes completed" value={s.completed_episodes}
            sub="across all enrolled courses"
            accent="emerald" icon={<PlayCircle className="h-5 w-5" />} />
        </StaggerItem>
        <StaggerItem className="h-full">
          <StatCard label="Average progress" value={<><CountUp value={avgProgress} />%</>}
            sub={enrollments.length ? "across enrolled courses" : "no enrollments yet"}
            accent="amber" icon={<Award className="h-5 w-5" />} />
        </StaggerItem>
      </Stagger>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Enrolled courses */}
        <FadeIn delay={0.05}>
          <h2 className="mb-4 flex items-center gap-2.5 font-display text-xl font-extrabold text-slate-900"><span className="rounded-xl bg-violet-gradient p-2 text-white"><BookOpen className="h-4 w-4" /></span>Enrolled courses</h2>
          {enrollments.length === 0 ? (
            <EmptyState
              illustration={<Float><CoursesArt className="w-full" /></Float>}
              title="No enrollments"
              body="Assign a course from the Enrollments page so this student can start learning."
              action={<ButtonLink href="/admin/enrollments/new"><Plus className="h-4 w-4" /> New enrollment</ButtonLink>}
            />
          ) : (
            <Stagger className="space-y-4">
              {enrollments.map((e: any) => (
                <StaggerItem key={e.id}>
                  <Card className="card-hover overflow-hidden">
                    <div className={`h-1.5 w-full ${gradFor(e.course_title)}`} aria-hidden />
                    <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display font-bold text-slate-900">{e.course_title}</p>
                        <p className="mt-0.5 text-[13px] font-medium text-slate-500">
                          Enrolled {fmtDate(e.enrolled_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Badge tone={e.status === "active" ? "green" : e.status === "completed" ? "pink" : "orange"} dot>
                          {e.status}
                        </Badge>
                        <span className="gradient-text font-display text-lg font-extrabold">
                          {Math.round(e.progress_percent)}%
                        </span>
                      </div>
                    </div>
                    <ProgressBar value={e.progress_percent} className="mt-4" />
                    <p className="mt-2 text-[13px] font-medium text-slate-500">
                      {e.completed_episodes}/{e.total_episodes} episodes completed
                    </p>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </FadeIn>

        {/* Activity timeline */}
        <FadeIn delay={0.1}>
          <h2 className="mb-4 flex items-center gap-2.5 font-display text-xl font-extrabold text-slate-900"><span className="rounded-xl bg-pink-gradient p-2 text-white"><Clock className="h-4 w-4" /></span>Recent activity</h2>
          {activity.length === 0 ? (
            <EmptyState
              illustration={<Float slow><ReportsArt className="w-full" /></Float>}
              title="No activity yet"
              body="Episode completions and other learning activity will appear here."
            />
          ) : (
            <Card className="p-6">
              <ol className="relative space-y-5 border-l-2 border-brand-100 pl-6">
                {activity.map((a: any, i: number) => (
                  <li key={a.id} className="relative">
                    <span className={`absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${GRADS[i % GRADS.length]}`} />
                    <p className="text-sm font-bold capitalize text-slate-800">
                      {String(a.activity_type || "Activity").replace(/_/g, " ")}
                    </p>
                    {a.description && (
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{a.description}</p>
                    )}
                    <p className="mt-0.5 text-xs font-semibold text-slate-400">{fmtDate(a.created_at)}</p>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </FadeIn>
      </div>
    </Shell>
  );
}
