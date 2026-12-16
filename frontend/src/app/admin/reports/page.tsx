"use client";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { api, apiBlob, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Button, Badge, Skeleton, ErrorState, Select } from "@/components/ui";

export default function ReportsPage() {
  const [tab, setTab] = useState<"students" | "courses">("students");
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [courseId, setCourseId] = useState("");
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      setStudents(await api(`/api/admin/reports/students${courseId ? `?course_id=${courseId}` : ""}`) as any);
      setCourses(await api(`/api/admin/reports/courses${courseId ? `?course_id=${courseId}` : ""}`) as any);
      setAllCourses(await api("/api/admin/courses?per_page=100") as any);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function exportReport(fmt: string) {
    const blob = await apiBlob(`/api/admin/reports/${tab}/export?format=${fmt}${courseId ? `&course_id=${courseId}` : ""}`);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${tab}-report.${fmt}`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Shell admin>
      <PageHeader title="Reports & Analytics" subtitle="Student and course performance, with Excel, CSV and PDF export." />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
          {(["students", "courses"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-sm font-bold capitalize ${tab === t ? "bg-violet-600 text-white" : "text-slate-600"}`}>{t} report</button>
          ))}
        </div>
        <div className="w-64"><Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          <option value="">All courses</option>{allCourses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </Select></div>
        <Button variant="secondary" onClick={load}>Apply filter</Button>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" onClick={() => exportReport("csv")}><Download className="h-4 w-4" /> CSV</Button>
          <Button variant="secondary" onClick={() => exportReport("xlsx")}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="secondary" onClick={() => exportReport("pdf")}><Download className="h-4 w-4" /> PDF</Button>
        </div>
      </div>
      {loading ? <Skeleton className="h-96 w-full" /> : error ? <ErrorState message={error} />
        : tab === "students" ? (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[760px] text-sm">
              <thead><tr className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
                <th className="px-4 py-3">Student</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Enrolled</th><th className="px-4 py-3">Episodes done</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Registered</th><th className="px-4 py-3">Last login</th>
              </tr></thead>
              <tbody>{students.map((s: any) => (
                <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold">{s.full_name}</td><td className="px-4 py-3">{s.email}</td>
                  <td className="px-4 py-3">{s.enrolled_courses}</td><td className="px-4 py-3">{s.completed_episodes}</td>
                  <td className="px-4 py-3"><Badge tone={s.status === "active" ? "green" : "slate"}>{s.status}</Badge></td>
                  <td className="px-4 py-3">{fmtDate(s.registered_at)}</td><td className="px-4 py-3">{fmtDate(s.last_login_at)}</td>
                </tr>
              ))}</tbody>
            </table>
            {students.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No students match this filter.</p>}
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map((c: any) => (
              <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{c.title} <Badge tone={c.status === "Published" ? "green" : "amber"}>{c.status}</Badge></p>
                  <span className="text-sm font-bold text-violet-700">{c.completion_rate}% completion rate</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <p><span className="font-bold">{c.enrolled}</span> enrolled</p>
                  <p><span className="font-bold">{c.completed_students}</span> completed</p>
                  <p><span className="font-bold">{c.total_episodes}</span> episodes</p>
                  <p><span className="font-bold">{c.avg_progress_percent}%</span> avg progress</p>
                </div>
                {c.most_watched_episodes?.length > 0 && <p className="mt-2 text-xs text-slate-500">Most watched: {c.most_watched_episodes.map((e: any) => e.title).join(" · ")}</p>}
                {c.least_completed_chapters?.length > 0 && <p className="mt-1 text-xs text-slate-500">Least completed chapters: {c.least_completed_chapters.map((e: any) => e.title).join(" · ")}</p>}
              </div>
            ))}
            {courses.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No courses match this filter.</p>}
          </div>
        )}
    </Shell>
  );
}
