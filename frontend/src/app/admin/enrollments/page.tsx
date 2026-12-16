"use client";
import { useEffect, useState } from "react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Button, Badge, Skeleton, EmptyState, ErrorState, Select, ConfirmDialog } from "@/components/ui";

export default function EnrollmentsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courseId, setCourseId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [del, setDel] = useState<any>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    try {
      const d: any = await api(`/api/admin/enrollments${courseId ? `?course_id=${courseId}` : ""}`);
      setRows(d);
      setCourses(await api("/api/admin/courses?per_page=100") as any);
      setStudents(await api("/api/admin/students?per_page=100") as any);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function enroll() {
    if (!studentId || !courseId) { setMsg("Choose a student and a course first."); return; }
    try { await api("/api/admin/enrollments", { method: "POST", body: JSON.stringify({ student_id: studentId, course_id: courseId }) }); setMsg("Enrolled successfully."); load(); }
    catch (e) { setMsg(e instanceof Error ? e.message : "Enrollment failed"); }
  }

  return (
    <Shell admin>
      <PageHeader title="Enrollments" subtitle="Assign courses to students, individually or in bulk." />
      <div className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-64"><Select label="Student" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
          <option value="">— Select student —</option>{students.map((s: any) => <option key={s.id} value={s.id}>{s.full_name} ({s.email})</option>)}
        </Select></div>
        <div className="w-64"><Select label="Course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          <option value="">— Select course —</option>{courses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </Select></div>
        <Button onClick={enroll}>Enroll student</Button>
        <Button variant="secondary" onClick={load}>Filter / refresh</Button>
      </div>
      {msg && <p className="mb-4 rounded-xl bg-violet-50 px-3 py-2 text-sm font-medium text-violet-800">{msg}</p>}
      {loading ? <Skeleton className="h-96 w-full" /> : error ? <ErrorState message={error} />
        : rows.length === 0 ? <EmptyState title="No enrollments yet" body="Enroll a student in a course using the form above." />
        : <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] text-sm">
            <thead><tr className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
              <th className="px-4 py-3">Student</th><th className="px-4 py-3">Course</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Enrolled</th><th className="px-4 py-3">Dates</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody>{rows.map((r: any) => (
              <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold">{r.student_name}<span className="block text-xs font-normal text-slate-400">{r.student_email}</span></td>
                <td className="px-4 py-3">{r.course_title}</td>
                <td className="px-4 py-3"><Badge tone={r.status === "active" ? "green" : r.status === "completed" ? "violet" : "slate"}>{r.status}</Badge></td>
                <td className="px-4 py-3">{fmtDate(r.enrolled_at)}</td>
                <td className="px-4 py-3 text-slate-500">{r.start_date ? fmtDate(r.start_date) : "—"} → {r.end_date ? fmtDate(r.end_date) : "—"}</td>
                <td className="px-4 py-3 text-right">
                  {r.status === "active" && <Button variant="ghost" className="!px-2 !py-1.5 !text-xs" onClick={async () => { await api(`/api/admin/enrollments/${r.id}/deactivate`, { method: "POST" }); load(); }}>Deactivate</Button>}
                  <Button variant="ghost" className="!px-2 !py-1.5 !text-xs !text-rose-600" onClick={() => setDel(r)}>Remove</Button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} title="Remove enrollment?" body={`Remove ${del?.student_name} from ${del?.course_title}? Their progress for this course is kept in history.`}
        onConfirm={async () => { await api(`/api/admin/enrollments/${del.id}`, { method: "DELETE" }); load(); }} />
    </Shell>
  );
}
