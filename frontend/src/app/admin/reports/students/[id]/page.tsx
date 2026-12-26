"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Award, BookOpen, CheckCircle2, ClipboardCheck, Clock,
  Download, FileSpreadsheet, FileText, PlayCircle,
} from "lucide-react";
import { api, apiBlob, fmtDate, fmtDuration } from "@/lib/api";
import { Shell } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Avatar, Badge, Button, ButtonLink, Card, ErrorState, FadeIn, ProgressBar,
  Skeleton, SkeletonRows, Stagger, StaggerItem, StatCard, TableShell, Tabs,
  tdClass, thClass, trClass,
} from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */

type EpFilter = "all" | "completed" | "pending";

export default function SingleStudentReportPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");
  const [epFilter, setEpFilter] = useState<EpFilter>("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api(`/api/admin/reports/students/${id}`);
      setReport(d);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load student report");
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    const t = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  async function exportReport(fmt: "csv" | "xlsx" | "pdf") {
    if (!report?.student) return;
    setExporting(fmt);
    try {
      const blob = await apiBlob(`/api/admin/reports/students/${id}/export?format=${fmt}`);
      const slug = (report.student.username || report.student.full_name || "student")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `student-report-${slug}.${fmt}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Report exported", `${report.student.full_name} report downloaded as ${fmt.toUpperCase()}.`);
    } catch (e) {
      toast.error("Export failed", e instanceof Error ? e.message : "Export failed");
    }
    setExporting("");
  }

  const filteredEpisodes = useMemo(() => {
    const eps: any[] = report?.episodes || [];
    if (epFilter === "completed") return eps.filter((e) => e.is_completed);
    if (epFilter === "pending") return eps.filter((e) => !e.is_completed);
    return eps;
  }, [report, epFilter]);

  return (
    <Shell admin>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <ButtonLink href="/admin/reports" variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4" /> Back to Reports Center
        </ButtonLink>
        {report?.student && (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" loading={exporting === "csv"} onClick={() => exportReport("csv")}>
              <FileText className="h-3.5 w-3.5 text-teal-600" /> Export CSV
            </Button>
            <Button variant="secondary" size="sm" loading={exporting === "xlsx"} onClick={() => exportReport("xlsx")}>
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" /> Export Excel (Multi-sheet)
            </Button>
            <Button variant="primary" size="sm" loading={exporting === "pdf"} onClick={() => exportReport("pdf")}>
              <Download className="h-3.5 w-3.5" /> Export PDF
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <div aria-busy="true" className="space-y-5">
          <Skeleton className="h-32 w-full !rounded-2xl" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
          </div>
          <SkeletonRows count={6} />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : report && (
        <FadeIn>
          {/* Student Header Card */}
          <Card className="mb-6 bg-rainbow-soft p-6">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar name={report.student.full_name} size={64} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-extrabold text-slate-900">{report.student.full_name}</h1>
                  <Badge tone={report.student.status === "active" ? "green" : report.student.status === "suspended" ? "rose" : "slate"} dot>
                    {report.student.status}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  <span className="font-mono font-bold text-brand-700">{report.student.username}</span>
                  {" · "}
                  {report.student.email}
                  {report.student.phone ? ` · ${report.student.phone}` : ""}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Registered: {fmtDate(report.student.registered_at)} · Last login: {report.student.last_login_at ? fmtDate(report.student.last_login_at) : "Never"}
                </p>
              </div>
              <ButtonLink href={`/admin/students/${id}`} variant="secondary" size="sm">
                Manage student
              </ButtonLink>
            </div>
          </Card>

          {/* KPI Summary */}
          <Stagger className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StaggerItem className="h-full">
              <StatCard
                label="Overall progress"
                value={`${report.summary.overall_progress_percent}%`}
                sub={`${report.summary.completed_episodes} / ${report.summary.total_episodes} episodes`}
                accent="violet"
                icon={<PlayCircle className="h-5 w-5" />}
              />
            </StaggerItem>
            <StaggerItem className="h-full">
              <StatCard
                label="Courses completed"
                value={`${report.summary.completed_courses} / ${report.summary.enrolled_courses}`}
                sub={`Watch time: ${fmtDuration(report.summary.total_watch_seconds)}`}
                accent="emerald"
                icon={<BookOpen className="h-5 w-5" />}
              />
            </StaggerItem>
            <StaggerItem className="h-full">
              <StatCard
                label="Quizzes passed"
                value={`${report.summary.assessments_passed} / ${report.summary.assessments_attempted}`}
                sub={`Avg score: ${report.summary.avg_assessment_score}%`}
                accent="amber"
                icon={<ClipboardCheck className="h-5 w-5" />}
              />
            </StaggerItem>
            <StaggerItem className="h-full">
              <StatCard
                label="Certificates earned"
                value={report.summary.certificates_earned}
                sub={`${report.summary.notes_count} notes · ${report.summary.bookmarks_count} bookmarks`}
                accent="blue"
                icon={<Award className="h-5 w-5" />}
              />
            </StaggerItem>
          </Stagger>

          {/* Course & Chapter Breakdown */}
          <section className="mb-6">
            <h2 className="mb-3 font-display text-lg font-extrabold text-slate-900">Course &amp; Chapter Breakdown</h2>
            {report.courses.length === 0 ? (
              <Card className="p-6 text-sm text-slate-500">This student is not enrolled in any courses yet.</Card>
            ) : (
              <div className="space-y-4">
                {report.courses.map((c: any) => (
                  <Card key={c.course_id} className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-base font-extrabold text-slate-900">{c.course_title}</p>
                        <p className="text-xs text-slate-500">Enrolled {fmtDate(c.enrolled_at)} · {c.completed_episodes}/{c.total_episodes} episodes completed</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone={c.enrollment_status === "completed" ? "green" : "violet"} dot>{c.enrollment_status}</Badge>
                        <span className="font-display text-lg font-extrabold text-brand-700">{c.progress_percent}%</span>
                      </div>
                    </div>
                    <ProgressBar value={Number(c.progress_percent) || 0} className="mt-3" />
                    {c.chapters?.length > 0 && (
                      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {c.chapters.map((ch: any) => (
                          <div key={ch.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                            <div className="flex items-center justify-between gap-2 text-xs font-bold">
                              <span className="truncate text-slate-700">Ch {ch.chapter_number}: {ch.title}</span>
                              <span className="shrink-0 text-brand-700">{ch.completed_episodes}/{ch.total_episodes}</span>
                            </div>
                            <ProgressBar value={Number(ch.progress_percent) || 0} className="mt-2" />
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Assessments & Certificates */}
          <div className="mb-6 grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="mb-3 font-display text-lg font-extrabold text-slate-900">Assessment Attempts</h2>
              {report.assessments.length === 0 ? (
                <p className="text-sm text-slate-500">No assessment attempts recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {report.assessments.map((a: any, idx: number) => (
                    <div key={idx} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{a.assessment_title}</p>
                        <p className="text-xs text-slate-500">{a.course_title} · Attempt #{a.attempt_number} · {fmtDate(a.submitted_at)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-extrabold text-slate-900">{a.score_percent}%</span>
                        <Badge tone={a.passed ? "green" : "rose"} dot>{a.passed ? "Passed" : "Failed"}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
            <Card className="p-5">
              <h2 className="mb-3 font-display text-lg font-extrabold text-slate-900">Certificates</h2>
              {report.certificates.length === 0 ? (
                <p className="text-sm text-slate-500">No certificates issued yet.</p>
              ) : (
                <div className="space-y-2">
                  {report.certificates.map((ct: any) => (
                    <div key={ct.certificate_id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{ct.course_title}</p>
                        <p className="font-mono text-xs text-slate-500">{ct.certificate_id} · {fmtDate(ct.issued_at)}</p>
                      </div>
                      <Badge tone={ct.status === "revoked" ? "rose" : "green"} dot>{ct.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Episode-by-Episode Progress */}
          <section className="mb-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Episode-by-Episode Progress</h2>
              <Tabs<EpFilter>
                value={epFilter}
                onChange={setEpFilter}
                tabs={[
                  { value: "all", label: "All", count: report.episodes.length },
                  { value: "completed", label: "Completed", count: report.episodes.filter((e: any) => e.is_completed).length },
                  { value: "pending", label: "Pending", count: report.episodes.filter((e: any) => !e.is_completed).length },
                ]}
              />
            </div>
            {filteredEpisodes.length === 0 ? (
              <Card className="p-6 text-sm text-slate-500">No episodes match this filter.</Card>
            ) : (
              <TableShell>
                <table className="w-full min-w-[780px] text-sm">
                  <thead>
                    <tr className="bg-rainbow-soft">
                      <th className={thClass()}>Course / Chapter</th>
                      <th className={thClass()}>Episode</th>
                      <th className={thClass()}>Status</th>
                      <th className={thClass()}>Watch Progress</th>
                      <th className={thClass()}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEpisodes.map((ep: any, idx: number) => (
                      <tr key={idx} className={trClass()}>
                        <td className={tdClass}>
                          <p className="text-xs font-semibold text-slate-500">{ep.course_title}</p>
                          <p className="text-xs text-slate-400">Ch {ep.chapter_number}: {ep.chapter_title}</p>
                        </td>
                        <td className={`${tdClass} font-bold text-slate-800`}>Ep {ep.episode_number}: {ep.episode_title}</td>
                        <td className={tdClass}>
                          {ep.is_completed ? (
                            <Badge tone="green"><CheckCircle2 className="h-3 w-3" /> Completed</Badge>
                          ) : (
                            <Badge tone="slate"><Clock className="h-3 w-3" /> Pending</Badge>
                          )}
                        </td>
                        <td className={tdClass}>
                          <div className="min-w-[120px]">
                            <span className="text-xs font-bold">{ep.watch_percent}%</span>
                            <ProgressBar value={Number(ep.watch_percent) || 0} className="mt-1" />
                          </div>
                        </td>
                        <td className={`${tdClass} text-xs text-slate-500`}>
                          {ep.completed_at ? fmtDate(ep.completed_at) : ep.last_accessed_at ? fmtDate(ep.last_accessed_at) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableShell>
            )}
          </section>
        </FadeIn>
      )}
    </Shell>
  );
}
