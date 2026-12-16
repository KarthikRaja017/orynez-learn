"use client";
import { useCallback, useEffect, useState } from "react";
import {
  Award, BarChart3, BookOpen, Download, Eye, Flame, PlayCircle, Users,
} from "lucide-react";
import { api, apiBlob, fmtDate } from "@/lib/api";
import { Shell } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Avatar, Badge, Button, Card, CountUp, EmptyState, ErrorState, FadeIn, ProgressBar,
  Select, Skeleton, SkeletonRows, Stagger, StaggerItem, StatCard, TableShell, Tabs,
  tdClass, thClass, trClass,
} from "@/components/ui";
import { EmptyChartArt, Float, ReportsArt, StudentsArt } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */


const GRADS = ["bg-violet-gradient","bg-blue-gradient","bg-teal-gradient","bg-green-gradient","bg-orange-gradient","bg-pink-gradient","bg-rainbow-gradient"];
const HOVERS = ["hover:!bg-violet-50/70","hover:!bg-sky-50/70","hover:!bg-teal-50/70","hover:!bg-emerald-50/70","hover:!bg-orange-50/70","hover:!bg-pink-50/70"];
const hashOf = (seed: unknown) => { let h=0; const s=String(seed??""); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };
const gradFor = (seed: unknown) => GRADS[hashOf(seed)%GRADS.length];
const BADGE_TONES = ["violet","blue","teal","green","orange","pink"] as const;
const badgeFor = (seed: unknown) => BADGE_TONES[hashOf(seed)%BADGE_TONES.length];

type Tab = "students" | "courses";

export default function ReportsPage() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("students");
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [courseId, setCourseId] = useState("");
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");

  const load = useCallback(async (cid: string) => {
    setLoading(true);
    try {
      const [s, c, all] = await Promise.all([
        api(`/api/admin/reports/students${cid ? `?course_id=${cid}` : ""}`),
        api(`/api/admin/reports/courses${cid ? `?course_id=${cid}` : ""}`),
        api("/api/admin/courses?per_page=100"),
      ]);
      setStudents(Array.isArray(s) ? s : []);
      setCourses(Array.isArray(c) ? c : []);
      setAllCourses(Array.isArray(all) ? all : []);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reports");
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(""); }, [load]);

  async function exportReport(fmt: string) {
    setExporting(fmt);
    try {
      const blob = await apiBlob(`/api/admin/reports/${tab}/export?format=${fmt}${courseId ? `&course_id=${courseId}` : ""}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${tab}-report.${fmt}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Report exported", `${tab === "students" ? "Students" : "Courses"} report downloaded as ${fmt.toUpperCase()}.`);
    } catch (e) {
      toast.error("Export failed", e instanceof Error ? e.message : "Export failed");
    }
    setExporting("");
  }

  const activeStudents = students.filter((s) => s.status === "active").length;
  const totalEpisodesDone = students.reduce((sum, s) => sum + (s.completed_episodes || 0), 0);
  const totalEnrolled = courses.reduce((sum, c) => sum + (c.enrolled || 0), 0);
  const totalCompleted = courses.reduce((sum, c) => sum + (c.completed_students || 0), 0);
  const avgCompletion = courses.length
    ? Math.round(courses.reduce((sum, c) => sum + (Number(c.completion_rate) || 0), 0) / courses.length)
    : 0;

  return (
    <Shell admin>
      <FadeIn>
        <div className="relative mb-6 overflow-hidden rounded-2xl bg-rainbow-soft p-5 ring-1 ring-inset ring-brand-100 shadow-card md:p-6">
          <div className="bg-dotgrid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1 basis-64">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">Insights</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">Reports &amp; Analytics</h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">Student and course performance, with Excel, CSV and PDF export.</p>
              <div className="mt-3.5 flex flex-wrap gap-2"><Badge tone="violet" dot>{students.length} students</Badge><Badge tone="teal" dot>{courses.length} courses</Badge><Badge tone="orange" dot>{avgCompletion}% average completion</Badge></div>
            </div>
            <Float className="hidden shrink-0 sm:block"><ReportsArt className="w-32 lg:w-40" /></Float>
            
          </div>
        </div>
      </FadeIn>

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 border-t-4 !border-t-sky-400 p-4">
          <Tabs<Tab>
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "students", label: "Students report", count: students.length },
              { value: "courses", label: "Courses report", count: courses.length },
            ]}
          />
          <div className="w-full sm:w-64">
            <Select
              value={courseId}
              aria-label="Filter by course"
              onChange={(e) => { setCourseId(e.target.value); load(e.target.value); }}
            >
              <option value="">All courses</option>
              {allCourses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </Select>
          </div>
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            <Button variant="secondary" size="sm" loading={exporting === "csv"} onClick={() => exportReport("csv")}>
              <Download className="h-3.5 w-3.5 text-teal-600" /> CSV
            </Button>
            <Button variant="secondary" size="sm" loading={exporting === "xlsx"} onClick={() => exportReport("xlsx")}>
              <Download className="h-3.5 w-3.5 text-emerald-600" /> Excel
            </Button>
            <Button variant="secondary" size="sm" loading={exporting === "pdf"} onClick={() => exportReport("pdf")}>
              <Download className="h-3.5 w-3.5 text-pink-600" /> PDF
            </Button>
          </div>
        </Card>
      </FadeIn>

      {loading ? (
        <div aria-busy="true" aria-label="Loading reports">
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-36" />)}
          </div>
          <SkeletonRows count={7} />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(courseId)} />
      ) : tab === "students" ? (
        <FadeIn>
          <Stagger className="mb-6 grid gap-4 sm:grid-cols-3">
            <StaggerItem className="h-full"><StatCard label="Students in report" value={students.length}
              sub={`${activeStudents} active`} accent="violet" icon={<Users className="h-5 w-5" />} /></StaggerItem>
            <StaggerItem className="h-full"><StatCard label="Episodes completed" value={totalEpisodesDone}
              sub="across these students" accent="emerald" icon={<PlayCircle className="h-5 w-5" />} /></StaggerItem>
            <StaggerItem className="h-full"><StatCard label="Course enrollments" value={students.reduce((sum, s) => sum + (s.enrolled_courses || 0), 0)}
              sub="total across these students" accent="blue" icon={<BookOpen className="h-5 w-5" />} /></StaggerItem>
          </Stagger>

          {students.length === 0 ? (
            <EmptyState
              illustration={<Float><StudentsArt className="w-full" /></Float>}
              title="No students match this filter"
              body="Try a different course filter, or enroll students to see them in this report."
            />
          ) : (
            <TableShell>
              <table className="w-full min-w-[860px] text-sm">
                <thead>
                  <tr className="bg-rainbow-soft">
                    <th className={thClass()}>Student</th>
                    <th className={thClass()}>Email</th>
                    <th className={thClass()}>Enrolled</th>
                    <th className={thClass()}>Episodes done</th>
                    <th className={thClass()}>Status</th>
                    <th className={thClass()}>Registered</th>
                    <th className={thClass()}>Last login</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s: any, i: number) => (
                    <tr key={s.id || s.email} className={`group ${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                      <td className={tdClass}>
                        <span className="flex items-center gap-3">
                          <Avatar name={s.full_name || "?"} size={36} className="transition duration-300" />
                          <span className="font-bold text-slate-800">{s.full_name}</span>
                        </span>
                      </td>
                      <td className={`${tdClass} font-medium text-slate-600`}>{s.email}</td>
                      <td className={tdClass}><Badge tone={badgeFor(s.email)}>{s.enrolled_courses} courses</Badge></td>
                      <td className={`${tdClass} font-display font-extrabold`}><span className="gradient-text">{s.completed_episodes}</span></td>
                      <td className={tdClass}>
                        <Badge tone={s.status === "active" ? "green" : s.status === "suspended" ? "rose" : "slate"} dot>
                          {s.status}
                        </Badge>
                      </td>
                      <td className={`${tdClass} font-medium text-slate-500`}>{fmtDate(s.registered_at)}</td>
                      <td className={`${tdClass} font-medium text-slate-500`}>{s.last_login_at ? fmtDate(s.last_login_at) : "Never"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </FadeIn>
      ) : (
        <FadeIn>
          <Stagger className="mb-6 grid gap-4 sm:grid-cols-3">
            <StaggerItem className="h-full"><StatCard label="Courses in report" value={courses.length}
              sub={`${totalEnrolled} total enrollments`} accent="violet" icon={<BookOpen className="h-5 w-5" />} /></StaggerItem>
            <StaggerItem className="h-full"><StatCard label="Students completed" value={totalCompleted}
              sub="finished a course" accent="emerald" icon={<Award className="h-5 w-5" />} /></StaggerItem>
            <StaggerItem className="h-full"><StatCard label="Average completion rate" value={<><CountUp value={avgCompletion} />%</>}
              sub="across these courses" accent="amber" icon={<BarChart3 className="h-5 w-5" />} /></StaggerItem>
          </Stagger>

          {courses.length === 0 ? (
            <EmptyState
              illustration={<Float><EmptyChartArt className="w-full" /></Float>}
              title="No courses match this filter"
              body="Try a different course filter to see performance data."
            />
          ) : (
            <Stagger className="space-y-4">
              {courses.map((c: any) => (
                <StaggerItem key={c.id}>
                <Card className="card-hover group overflow-hidden">
                  <div className={`h-1.5 w-full ${gradFor(`${c.id}-${c.title}`)}`} aria-hidden />
                  <div className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <p className="font-display text-lg font-bold leading-snug text-slate-900">{c.title}</p>
                      <Badge tone={c.status === "Published" ? "green" : c.status === "Archived" ? "slate" : "amber"} dot>
                        {c.status}
                      </Badge>
                    </div>
                    <span className="gradient-text font-display text-lg font-extrabold">
                      {c.completion_rate}% <span className="text-sm font-bold text-slate-400">completion rate</span>
                    </span>
                  </div>

                  <ProgressBar value={Number(c.completion_rate) || 0} className="mt-4" />

                  <div className="mt-5 grid grid-cols-2 gap-2.5 text-center sm:grid-cols-4">
                    {[
                      { label: "Enrolled", value: c.enrolled, tile: "bg-violet-50 ring-violet-100" },
                      { label: "Completed", value: c.completed_students, tile: "bg-teal-50 ring-teal-100" },
                      { label: "Episodes", value: c.total_episodes, tile: "bg-sky-50 ring-sky-100" },
                      { label: "Avg progress", value: `${c.avg_progress_percent}%`, tile: "bg-orange-50 ring-orange-100" },
                    ].map((stat) => (
                      <div key={stat.label} className={`rounded-xl px-2 py-3 ring-1 ring-inset transition group-hover:-translate-y-0.5 ${stat.tile}`}>
                        <p className="font-display text-lg font-extrabold text-slate-900">{stat.value}</p>
                        <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {(c.most_watched_episodes?.length > 0 || c.least_completed_chapters?.length > 0) && (
                    <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-2">
                      {c.most_watched_episodes?.length > 0 && (
                        <div>
                          <p className="flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wide text-slate-400">
                            <Flame className="h-3.5 w-3.5 text-orange-500" /> Most watched
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {c.most_watched_episodes.map((e: any, i: number) => (
                              <Badge key={i} tone={BADGE_TONES[i % BADGE_TONES.length]}>{e.title}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {c.least_completed_chapters?.length > 0 && (
                        <div>
                          <p className="flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wide text-slate-400">
                            <Eye className="h-3.5 w-3.5 text-pink-500" /> Least completed chapters
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {c.least_completed_chapters.map((e: any, i: number) => (
                              <Badge key={i} tone={BADGE_TONES[(i + 2) % BADGE_TONES.length]}>{e.title}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  </div>
                </Card>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </FadeIn>
      )}
    </Shell>
  );
}
