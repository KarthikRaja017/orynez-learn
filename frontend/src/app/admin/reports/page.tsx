"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle, Award, BarChart3, BookOpen, CheckCircle2, ClipboardCheck,
  Download, Eye, FileSpreadsheet, FileText, Flame, Layers, PlayCircle,
  Search, UserCheck, Users,
} from "lucide-react";
import { api, apiBlob, fmtDate } from "@/lib/api";
import { Shell } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Avatar, Badge, Button, ButtonLink, Card, CountUp, EmptyState, ErrorState,
  FadeIn, Input, ProgressBar, Select, Skeleton, SkeletonRows, Stagger,
  StaggerItem, StatCard, TableShell, tdClass, thClass, trClass,
} from "@/components/ui";
import { EmptyChartArt, Float, ReportsArt, StudentsArt } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */

const GRADS = ["bg-violet-gradient","bg-blue-gradient","bg-teal-gradient","bg-green-gradient","bg-orange-gradient","bg-pink-gradient","bg-rainbow-gradient"];
const HOVERS = ["hover:!bg-violet-50/70","hover:!bg-sky-50/70","hover:!bg-teal-50/70","hover:!bg-emerald-50/70","hover:!bg-orange-50/70","hover:!bg-pink-50/70"];
const hashOf = (seed: unknown) => { let h=0; const s=String(seed??""); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };
const gradFor = (seed: unknown) => GRADS[hashOf(seed)%GRADS.length];
const BADGE_TONES = ["violet","blue","teal","green","orange","pink"] as const;

type ReportKey = "students" | "courses" | "enrollments" | "assessments" | "certificates" | "inactive" | "chapters";

const REPORT_DEFS: {
  key: ReportKey;
  label: string;
  desc: string;
  icon: any;
  accent: "violet" | "blue" | "emerald" | "amber" | "rose";
  filename: string;
}[] = [
  { key: "students", label: "Students", desc: "Per-student progress, quizzes & certs", icon: Users, accent: "violet", filename: "students-report" },
  { key: "courses", label: "Courses", desc: "Completion rate & top/low chapters", icon: BookOpen, accent: "blue", filename: "courses-report" },
  { key: "enrollments", label: "Enrollments", desc: "Every student-course mapping", icon: UserCheck, accent: "emerald", filename: "enrollments-report" },
  { key: "assessments", label: "Assessments", desc: "Quiz scores, attempts & pass/fail", icon: ClipboardCheck, accent: "amber", filename: "assessments-report" },
  { key: "certificates", label: "Certificates", desc: "Issued & revoked certificates", icon: Award, accent: "violet", filename: "certificates-report" },
  { key: "inactive", label: "Inactive / At-Risk", desc: "Never logged in or 0% progress", icon: AlertTriangle, accent: "rose", filename: "inactive-students-report" },
  { key: "chapters", label: "Chapters", desc: "Chapter-by-chapter completion", icon: Layers, accent: "blue", filename: "chapters-report" },
];

const ACCENT_RING: Record<string, string> = {
  violet: "ring-violet-200 bg-violet-50/70 text-violet-700",
  blue: "ring-sky-200 bg-sky-50/70 text-sky-700",
  emerald: "ring-emerald-200 bg-emerald-50/70 text-emerald-700",
  amber: "ring-amber-200 bg-amber-50/70 text-amber-700",
  rose: "ring-rose-200 bg-rose-50/70 text-rose-700",
};

export default function ReportsPage() {
  const toast = useToast();
  const [tab, setTab] = useState<ReportKey>("students");
  const [courseId, setCourseId] = useState("");
  const [search, setSearch] = useState("");
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [data, setData] = useState<Record<ReportKey, any[]>>({
    students: [], courses: [], enrollments: [], assessments: [],
    certificates: [], inactive: [], chapters: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");

  const load = useCallback(async (cid: string) => {
    setLoading(true);
    const qs = cid ? `?course_id=${cid}` : "";
    try {
      const [students, courses, enrollments, assessments, certificates, inactive, chapters, all] = await Promise.all([
        api(`/api/admin/reports/students${qs}`),
        api(`/api/admin/reports/courses${qs}`),
        api(`/api/admin/reports/enrollments${qs}`),
        api(`/api/admin/reports/assessments${qs}`),
        api(`/api/admin/reports/certificates${qs}`),
        api(`/api/admin/reports/inactive${qs}`),
        api(`/api/admin/reports/chapters${qs}`),
        api("/api/admin/courses?per_page=100"),
      ]);
      setData({
        students: Array.isArray(students) ? students : [],
        courses: Array.isArray(courses) ? courses : [],
        enrollments: Array.isArray(enrollments) ? enrollments : [],
        assessments: Array.isArray(assessments) ? assessments : [],
        certificates: Array.isArray(certificates) ? certificates : [],
        inactive: Array.isArray(inactive) ? inactive : [],
        chapters: Array.isArray(chapters) ? chapters : [],
      });
      setAllCourses(Array.isArray(all) ? all : []);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reports");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => load(""), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  async function downloadBlob(path: string, filename: string, busyKey: string, label: string) {
    setExporting(busyKey);
    try {
      const blob = await apiBlob(path);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Report exported", `${label} downloaded.`);
    } catch (e) {
      toast.error("Export failed", e instanceof Error ? e.message : "Export failed");
    }
    setExporting("");
  }

  function exportReport(key: ReportKey, fmt: "csv" | "xlsx" | "pdf") {
    const def = REPORT_DEFS.find((r) => r.key === key)!;
    const qs = `?format=${fmt}${courseId ? `&course_id=${courseId}` : ""}`;
    downloadBlob(`/api/admin/reports/${key}/export${qs}`, `${def.filename}.${fmt}`, `${key}-${fmt}`, `${def.label} (${fmt.toUpperCase()})`);
  }

  function exportStudent(studentId: string, label: string, fmt: "csv" | "xlsx" | "pdf") {
    downloadBlob(
      `/api/admin/reports/students/${studentId}/export?format=${fmt}`,
      `student-report-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${fmt}`,
      `stu-${studentId}-${fmt}`,
      `${label} (${fmt.toUpperCase()})`,
    );
  }

  const q = search.trim().toLowerCase();

  const students = useMemo(() => {
    const match = (row: any, fields: string[]) => !q || fields.some((f) => String(row?.[f] ?? "").toLowerCase().includes(q));
    return data.students.filter((s) => match(s, ["full_name", "username", "email", "phone"]));
  }, [data.students, q]);
  const courses = useMemo(() => {
    const match = (row: any, fields: string[]) => !q || fields.some((f) => String(row?.[f] ?? "").toLowerCase().includes(q));
    return data.courses.filter((c) => match(c, ["title", "instructor_name", "status"]));
  }, [data.courses, q]);
  const enrollments = useMemo(() => {
    const match = (row: any, fields: string[]) => !q || fields.some((f) => String(row?.[f] ?? "").toLowerCase().includes(q));
    return data.enrollments.filter((e) => match(e, ["student_name", "username", "email", "course_title", "status"]));
  }, [data.enrollments, q]);
  const assessments = useMemo(() => {
    const match = (row: any, fields: string[]) => !q || fields.some((f) => String(row?.[f] ?? "").toLowerCase().includes(q));
    return data.assessments.filter((a) => match(a, ["student_name", "username", "email", "course_title", "assessment_title"]));
  }, [data.assessments, q]);
  const certificates = useMemo(() => {
    const match = (row: any, fields: string[]) => !q || fields.some((f) => String(row?.[f] ?? "").toLowerCase().includes(q));
    return data.certificates.filter((c) => match(c, ["certificate_id", "student_name", "username", "email", "course_title", "status"]));
  }, [data.certificates, q]);
  const inactive = useMemo(() => {
    const match = (row: any, fields: string[]) => !q || fields.some((f) => String(row?.[f] ?? "").toLowerCase().includes(q));
    return data.inactive.filter((s) => match(s, ["full_name", "username", "email", "reason"]));
  }, [data.inactive, q]);
  const chapters = useMemo(() => {
    const match = (row: any, fields: string[]) => !q || fields.some((f) => String(row?.[f] ?? "").toLowerCase().includes(q));
    return data.chapters.filter((ch) => match(ch, ["course_title", "chapter_title"]));
  }, [data.chapters, q]);

  const activeStudents = data.students.filter((s) => s.status === "active").length;
  const totalEpisodesDone = data.students.reduce((sum, s) => sum + (s.completed_episodes || 0), 0);
  const avgCompletion = data.courses.length
    ? Math.round(data.courses.reduce((sum, c) => sum + (Number(c.completion_rate) || 0), 0) / data.courses.length)
    : 0;

  return (
    <Shell admin>
      <FadeIn>
        <div className="relative mb-6 overflow-hidden rounded-2xl bg-rainbow-soft p-5 ring-1 ring-inset ring-brand-100 shadow-card md:p-6">
          <div className="bg-dotgrid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1 basis-64">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">Insights &amp; Exports</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">Reports Center</h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Download 7 quick reports instantly or open any student&apos;s complete individual progress report in CSV, Excel or PDF.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Badge tone="violet" dot>{data.students.length} students</Badge>
                <Badge tone="teal" dot>{data.courses.length} courses</Badge>
                <Badge tone="amber" dot>{data.inactive.length} inactive/at-risk</Badge>
                <Badge tone="orange" dot>{avgCompletion}% avg completion</Badge>
              </div>
            </div>
            <Float className="hidden shrink-0 sm:block"><ReportsArt className="w-32 lg:w-40" /></Float>
          </div>
        </div>
      </FadeIn>

      {/* Quick Reports Launcher Grid (one-click CSV / Excel / PDF) */}
      <FadeIn>
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {REPORT_DEFS.map((r) => {
            const Icon = r.icon;
            const active = tab === r.key;
            const count = data[r.key].length;
            return (
              <Card
                key={r.key}
                className={`flex flex-col justify-between p-4 transition ${
                  active ? "ring-2 ring-brand-500 shadow-lift" : "hover:border-brand-200 hover:shadow-card"
                }`}>
                <button
                  type="button"
                  onClick={() => setTab(r.key)}
                  className="flex items-start justify-between gap-3 text-left">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${ACCENT_RING[r.accent]}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-display text-[15px] font-extrabold text-slate-900">{r.label}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{r.desc}</p>
                  </div>
                  <Badge tone={active ? "violet" : "slate"}>{loading ? "…" : count}</Badge>
                </button>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                  <Button variant="secondary" size="sm" className="!px-2.5 !py-1 !text-[11px]"
                    loading={exporting === `${r.key}-csv`} onClick={() => exportReport(r.key, "csv")}>
                    <FileText className="h-3 w-3 text-teal-600" /> CSV
                  </Button>
                  <Button variant="secondary" size="sm" className="!px-2.5 !py-1 !text-[11px]"
                    loading={exporting === `${r.key}-xlsx`} onClick={() => exportReport(r.key, "xlsx")}>
                    <FileSpreadsheet className="h-3 w-3 text-emerald-600" /> Excel
                  </Button>
                  <Button variant="secondary" size="sm" className="!px-2.5 !py-1 !text-[11px]"
                    loading={exporting === `${r.key}-pdf`} onClick={() => exportReport(r.key, "pdf")}>
                    <Download className="h-3 w-3 text-pink-600" /> PDF
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </FadeIn>

      {/* Filter & Active Tab Toolbar */}
      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 p-4">
          <div className="relative w-full min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="pl-9"
              aria-label="Search current report"
            />
          </div>
          <div className="w-full sm:w-64">
            <Select
              value={courseId}
              aria-label="Filter by course"
              onChange={(e) => { setCourseId(e.target.value); load(e.target.value); }}>
              <option value="">All courses</option>
              {allCourses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </Select>
          </div>
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            <Button variant="secondary" size="sm" loading={exporting === `${tab}-csv`} onClick={() => exportReport(tab, "csv")}>
              <Download className="h-3.5 w-3.5 text-teal-600" /> Export CSV
            </Button>
            <Button variant="secondary" size="sm" loading={exporting === `${tab}-xlsx`} onClick={() => exportReport(tab, "xlsx")}>
              <Download className="h-3.5 w-3.5 text-emerald-600" /> Export Excel
            </Button>
            <Button variant="secondary" size="sm" loading={exporting === `${tab}-pdf`} onClick={() => exportReport(tab, "pdf")}>
              <Download className="h-3.5 w-3.5 text-pink-600" /> Export PDF
            </Button>
          </div>
        </Card>
      </FadeIn>

      {loading ? (
        <div aria-busy="true" aria-label="Loading reports">
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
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
              sub="across all students" accent="emerald" icon={<PlayCircle className="h-5 w-5" />} /></StaggerItem>
            <StaggerItem className="h-full"><StatCard label="Certificates earned" value={data.certificates.filter((c) => c.status !== "revoked").length}
              sub="issued across courses" accent="blue" icon={<Award className="h-5 w-5" />} /></StaggerItem>
          </Stagger>

          {students.length === 0 ? (
            <EmptyState
              illustration={<Float><StudentsArt className="w-full" /></Float>}
              title="No students match this filter"
              body="Try clearing your search or selecting another course."
            />
          ) : (
            <TableShell>
              <table className="w-full min-w-[980px] text-sm">
                <thead>
                  <tr className="bg-rainbow-soft">
                    <th className={thClass()}>Student</th>
                    <th className={thClass()}>Username / Email</th>
                    <th className={thClass()}>Progress</th>
                    <th className={thClass()}>Quizzes / Certs</th>
                    <th className={thClass()}>Status</th>
                    <th className={thClass()}>Last login</th>
                    <th className={`${thClass()} text-right`}>Individual Report</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s: any, i: number) => (
                    <tr key={s.id || s.email} className={`group ${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                      <td className={tdClass}>
                        <Link href={`/admin/reports/students/${s.id}`} className="flex items-center gap-3 hover:opacity-80">
                          <Avatar name={s.full_name || "?"} size={36} />
                          <div>
                            <p className="font-bold text-slate-800">{s.full_name}</p>
                            <p className="text-xs text-slate-400">{s.enrolled_courses} course{s.enrolled_courses === 1 ? "" : "s"}</p>
                          </div>
                        </Link>
                      </td>
                      <td className={tdClass}>
                        <p className="font-mono text-xs font-bold text-brand-700">{s.username}</p>
                        <p className="text-xs text-slate-500">{s.email}</p>
                      </td>
                      <td className={tdClass}>
                        <div className="min-w-[140px]">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-700">{s.progress_percent}%</span>
                            <span className="text-slate-400">{s.completed_episodes}/{s.total_episodes} eps</span>
                          </div>
                          <ProgressBar value={Number(s.progress_percent) || 0} className="mt-1.5" />
                        </div>
                      </td>
                      <td className={tdClass}>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone="blue">{s.assessments_passed || 0} passed</Badge>
                          <Badge tone="violet">{s.certificates_earned || 0} cert</Badge>
                        </div>
                      </td>
                      <td className={tdClass}>
                        <Badge tone={s.status === "active" ? "green" : s.status === "suspended" ? "rose" : "slate"} dot>
                          {s.status}
                        </Badge>
                      </td>
                      <td className={`${tdClass} text-xs font-medium text-slate-500`}>
                        {s.last_login_at ? fmtDate(s.last_login_at) : "Never"}
                      </td>
                      <td className={`${tdClass} text-right`}>
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <ButtonLink href={`/admin/reports/students/${s.id}`} size="sm" variant="primary" className="!px-2.5 !py-1.5 !text-xs">
                            <Eye className="h-3.5 w-3.5" /> View
                          </ButtonLink>
                          <Button size="sm" variant="secondary" className="!px-2 !py-1.5 !text-[11px]"
                            loading={exporting === `stu-${s.id}-pdf`}
                            onClick={() => exportStudent(s.id, s.username || s.full_name, "pdf")}>
                            PDF
                          </Button>
                          <Button size="sm" variant="secondary" className="!px-2 !py-1.5 !text-[11px]"
                            loading={exporting === `stu-${s.id}-xlsx`}
                            onClick={() => exportStudent(s.id, s.username || s.full_name, "xlsx")}>
                            XLSX
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </FadeIn>
      ) : tab === "courses" ? (
        <FadeIn>
          <Stagger className="mb-6 grid gap-4 sm:grid-cols-3">
            <StaggerItem className="h-full"><StatCard label="Courses in report" value={courses.length}
              sub={`${courses.reduce((s, c) => s + (c.enrolled || 0), 0)} total enrollments`} accent="violet" icon={<BookOpen className="h-5 w-5" />} /></StaggerItem>
            <StaggerItem className="h-full"><StatCard label="Students completed" value={courses.reduce((s, c) => s + (c.completed_students || 0), 0)}
              sub="finished a course" accent="emerald" icon={<Award className="h-5 w-5" />} /></StaggerItem>
            <StaggerItem className="h-full"><StatCard label="Average completion rate" value={<><CountUp value={avgCompletion} />%</>}
              sub="across these courses" accent="amber" icon={<BarChart3 className="h-5 w-5" />} /></StaggerItem>
          </Stagger>

          {courses.length === 0 ? (
            <EmptyState illustration={<Float><EmptyChartArt className="w-full" /></Float>} title="No courses match" body="Try a different course or search filter." />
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
                          <Badge tone={c.status === "Published" ? "green" : c.status === "Archived" ? "slate" : "amber"} dot>{c.status}</Badge>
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
                          <div key={stat.label} className={`rounded-xl px-2 py-3 ring-1 ring-inset ${stat.tile}`}>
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
      ) : tab === "enrollments" ? (
        <FadeIn>
          {enrollments.length === 0 ? (
            <EmptyState illustration={<Float><EmptyChartArt className="w-full" /></Float>} title="No enrollments found" body="Enroll students in courses to track their progress here." />
          ) : (
            <TableShell>
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="bg-rainbow-soft">
                    <th className={thClass()}>Student</th>
                    <th className={thClass()}>Course</th>
                    <th className={thClass()}>Progress</th>
                    <th className={thClass()}>Status</th>
                    <th className={thClass()}>Enrolled</th>
                    <th className={thClass()}>Last activity</th>
                    <th className={`${thClass()} text-right`}>Report</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((e: any, i: number) => (
                    <tr key={e.id} className={`${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                      <td className={tdClass}>
                        <p className="font-bold text-slate-800">{e.student_name}</p>
                        <p className="font-mono text-xs text-slate-400">{e.username}</p>
                      </td>
                      <td className={`${tdClass} font-semibold text-slate-700`}>{e.course_title}</td>
                      <td className={tdClass}>
                        <div className="min-w-[140px]">
                          <div className="flex justify-between text-xs font-bold">
                            <span>{e.progress_percent}%</span>
                            <span className="text-slate-400">{e.completed_episodes}/{e.total_episodes}</span>
                          </div>
                          <ProgressBar value={Number(e.progress_percent) || 0} className="mt-1" />
                        </div>
                      </td>
                      <td className={tdClass}><Badge tone={e.status === "completed" ? "green" : e.status === "active" ? "violet" : "slate"} dot>{e.status}</Badge></td>
                      <td className={`${tdClass} text-xs text-slate-500`}>{fmtDate(e.enrolled_at)}</td>
                      <td className={`${tdClass} text-xs text-slate-500`}>{e.last_activity_at ? fmtDate(e.last_activity_at) : "—"}</td>
                      <td className={`${tdClass} text-right`}>
                        <ButtonLink href={`/admin/reports/students/${e.student_id}`} size="sm" variant="secondary" className="!px-2.5 !py-1 !text-xs">
                          <Eye className="h-3.5 w-3.5" /> View
                        </ButtonLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </FadeIn>
      ) : tab === "assessments" ? (
        <FadeIn>
          {assessments.length === 0 ? (
            <EmptyState illustration={<Float><EmptyChartArt className="w-full" /></Float>} title="No assessment attempts yet" body="Once students take quizzes, their scores and pass/fail results will appear here." />
          ) : (
            <TableShell>
              <table className="w-full min-w-[880px] text-sm">
                <thead>
                  <tr className="bg-rainbow-soft">
                    <th className={thClass()}>Student</th>
                    <th className={thClass()}>Assessment</th>
                    <th className={thClass()}>Course</th>
                    <th className={thClass()}>Attempt</th>
                    <th className={thClass()}>Score</th>
                    <th className={thClass()}>Result</th>
                    <th className={thClass()}>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.map((a: any, i: number) => (
                    <tr key={a.id} className={`${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                      <td className={tdClass}>
                        <Link href={`/admin/reports/students/${a.student_id}`} className="font-bold text-slate-800 hover:text-brand-700">{a.student_name}</Link>
                        <p className="font-mono text-xs text-slate-400">{a.username}</p>
                      </td>
                      <td className={`${tdClass} font-semibold text-slate-700`}>{a.assessment_title}</td>
                      <td className={`${tdClass} text-xs text-slate-500`}>{a.course_title || "—"}</td>
                      <td className={tdClass}>#{a.attempt_number}</td>
                      <td className={`${tdClass} font-display font-extrabold`}>{a.score_percent}% <span className="text-xs font-normal text-slate-400">({a.earned_points}/{a.total_points})</span></td>
                      <td className={tdClass}><Badge tone={a.passed ? "green" : "rose"} dot>{a.passed ? "Passed" : "Failed"}</Badge></td>
                      <td className={`${tdClass} text-xs text-slate-500`}>{fmtDate(a.submitted_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </FadeIn>
      ) : tab === "certificates" ? (
        <FadeIn>
          {certificates.length === 0 ? (
            <EmptyState illustration={<Float><EmptyChartArt className="w-full" /></Float>} title="No certificates issued yet" body="Issued and revoked certificates will appear here once awarded." />
          ) : (
            <TableShell>
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="bg-rainbow-soft">
                    <th className={thClass()}>Certificate ID</th>
                    <th className={thClass()}>Student</th>
                    <th className={thClass()}>Course</th>
                    <th className={thClass()}>Completion</th>
                    <th className={thClass()}>Status</th>
                    <th className={thClass()}>Issued</th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.map((c: any, i: number) => (
                    <tr key={c.id} className={`${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                      <td className={`${tdClass} font-mono text-xs font-bold text-brand-700`}>{c.certificate_id}</td>
                      <td className={tdClass}>
                        <Link href={`/admin/reports/students/${c.student_id}`} className="font-bold text-slate-800 hover:text-brand-700">{c.student_name}</Link>
                        <p className="text-xs text-slate-400">{c.email}</p>
                      </td>
                      <td className={`${tdClass} font-medium text-slate-700`}>{c.course_title}</td>
                      <td className={tdClass}>{c.completion_percent}%</td>
                      <td className={tdClass}><Badge tone={c.status === "revoked" ? "rose" : "green"} dot>{c.status}</Badge></td>
                      <td className={`${tdClass} text-xs text-slate-500`}>{fmtDate(c.issued_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </FadeIn>
      ) : tab === "inactive" ? (
        <FadeIn>
          {inactive.length === 0 ? (
            <EmptyState illustration={<CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />} title="Every student is active!" body="No inactive or at-risk learners matched this filter." />
          ) : (
            <TableShell>
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="bg-rainbow-soft">
                    <th className={thClass()}>Student</th>
                    <th className={thClass()}>Username / Email</th>
                    <th className={thClass()}>Progress</th>
                    <th className={thClass()}>Last Login</th>
                    <th className={thClass()}>Flag Reason</th>
                    <th className={`${thClass()} text-right`}>Report</th>
                  </tr>
                </thead>
                <tbody>
                  {inactive.map((s: any, i: number) => (
                    <tr key={s.id} className={`${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                      <td className={`${tdClass} font-bold text-slate-800`}>{s.full_name}</td>
                      <td className={tdClass}>
                        <p className="font-mono text-xs font-bold text-brand-700">{s.username}</p>
                        <p className="text-xs text-slate-500">{s.email}</p>
                      </td>
                      <td className={tdClass}>{s.progress_percent}% ({s.completed_episodes}/{s.total_episodes})</td>
                      <td className={`${tdClass} text-xs text-slate-500`}>{s.last_login_at ? fmtDate(s.last_login_at) : "Never"}</td>
                      <td className={tdClass}><Badge tone="amber" dot>{s.reason}</Badge></td>
                      <td className={`${tdClass} text-right`}>
                        <ButtonLink href={`/admin/reports/students/${s.id}`} size="sm" variant="secondary" className="!px-2.5 !py-1 !text-xs">
                          <Eye className="h-3.5 w-3.5" /> View
                        </ButtonLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </FadeIn>
      ) : (
        <FadeIn>
          {chapters.length === 0 ? (
            <EmptyState illustration={<Float><EmptyChartArt className="w-full" /></Float>} title="No chapters found" body="Create course chapters to see completion analytics here." />
          ) : (
            <TableShell>
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="bg-rainbow-soft">
                    <th className={thClass()}>Course</th>
                    <th className={thClass()}>Chapter</th>
                    <th className={thClass()}>Episodes</th>
                    <th className={thClass()}>Enrolled</th>
                    <th className={thClass()}>Completed Hits</th>
                    <th className={thClass()}>Completion Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {chapters.map((ch: any, i: number) => (
                    <tr key={ch.id} className={`${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                      <td className={`${tdClass} text-xs font-semibold text-slate-500`}>{ch.course_title}</td>
                      <td className={`${tdClass} font-bold text-slate-800`}>Ch {ch.chapter_number}: {ch.chapter_title}</td>
                      <td className={tdClass}>{ch.total_episodes}</td>
                      <td className={tdClass}>{ch.enrolled_students}</td>
                      <td className={tdClass}>{ch.completed_hits}</td>
                      <td className={tdClass}>
                        <div className="min-w-[140px]">
                          <span className="text-xs font-bold text-slate-700">{ch.completion_rate}%</span>
                          <ProgressBar value={Number(ch.completion_rate) || 0} className="mt-1" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </FadeIn>
      )}
    </Shell>
  );
}
