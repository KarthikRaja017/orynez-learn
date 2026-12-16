"use client";
import { useEffect, useState } from "react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Card, Badge, Skeleton, EmptyState, ErrorState, Button, ProgressBar } from "@/components/ui";

export default function StudentDetail() {
  const [id, setId] = useState("");
  useEffect(() => { setId(window.location.pathname.split("/").pop() || ""); }, []);
  const [s, setS] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (id) api(`/api/admin/students/${id}`).then(setS).catch((e) => setError(e.message)); }, [id]);
  if (error) return <Shell admin><ErrorState message={error} /></Shell>;
  if (!s) return <Shell admin><Skeleton className="h-96 w-full" /></Shell>;
  return (
    <Shell admin>
      <PageHeader title={s.full_name} subtitle={`${s.email} · @${s.username} · Registered ${fmtDate(s.created_at)}`} />
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-5"><p className="text-2xl font-extrabold">{s.active_enrollments}</p><p className="text-sm text-slate-500">Active enrollments</p></Card>
        <Card className="p-5"><p className="text-2xl font-extrabold">{s.completed_episodes}</p><p className="text-sm text-slate-500">Episodes completed</p></Card>
        <Card className="p-5"><p className="text-sm"><Badge tone={s.status === "active" ? "green" : "slate"}>{s.status}</Badge></p><p className="mt-2 text-sm text-slate-500">Last login: {s.last_login_at ? fmtDate(s.last_login_at) : "Never"}</p></Card>
      </div>
      <h2 className="mb-3 mt-8 text-lg font-bold">Enrolled courses</h2>
      {s.enrollments?.length === 0 ? <EmptyState title="No enrollments" body="Assign a course from the Enrollments page." /> :
        s.enrollments.map((e: any) => (
          <Card key={e.id} className="mb-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="font-bold">{e.course_title}</p><p className="text-xs text-slate-500">Enrolled {fmtDate(e.enrolled_at)} · {e.status}</p></div>
              <span className="text-sm font-bold">{Math.round(e.progress_percent)}%</span>
            </div>
            <ProgressBar value={e.progress_percent} className="mt-3" />
            <p className="mt-2 text-xs text-slate-500">{e.completed_episodes}/{e.total_episodes} episodes completed</p>
          </Card>
        ))}
      <h2 className="mb-3 mt-8 text-lg font-bold">Recent activity</h2>
      {s.recent_activity?.length === 0 ? <p className="text-sm text-slate-500">No activity yet.</p> :
        s.recent_activity.map((a: any) => (
          <p key={a.id} className="border-b border-slate-100 py-2 text-sm"><span className="font-semibold">{a.activity_type}</span> — {a.description} <span className="text-xs text-slate-400">· {fmtDate(a.created_at)}</span></p>
        ))}
    </Shell>
  );
}
