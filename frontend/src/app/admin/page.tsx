"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Users, BookOpen, PlayCircle, Award, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api, fmtDate } from "@/lib/api";
import { courseImage, IMAGES } from "@/lib/images";
import { Shell, PageHeader } from "@/components/layout";
import { Card, Badge, Skeleton, ErrorState } from "@/components/ui";

export default function AdminDashboard() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/api/admin/dashboard").then(setD).catch((e) => setError(e.message)); }, []);
  if (error) return <Shell admin><ErrorState message={error} /></Shell>;
  if (!d) return <Shell admin><Skeleton className="h-40 w-full" /><Skeleton className="mt-4 h-72 w-full" /></Shell>;

  const stats = [
    { label: "Total students", value: d.total_students, sub: `${d.active_students} active`, icon: Users, color: "bg-violet-100 text-violet-700" },
    { label: "Published courses", value: d.published_courses, sub: `${d.total_courses} total`, icon: BookOpen, color: "bg-sky-100 text-sky-700" },
    { label: "Chapters / Episodes", value: `${d.total_chapters} / ${d.total_episodes}`, sub: "content items", icon: PlayCircle, color: "bg-emerald-100 text-emerald-700" },
    { label: "Enrollments", value: d.total_enrollments, sub: `${d.completed_enrollments} completed`, icon: Award, color: "bg-amber-100 text-amber-800" },
    { label: "Episodes completed", value: d.total_completed_episodes, sub: `${d.overall_completion_percent}% overall completion`, icon: TrendingUp, color: "bg-rose-100 text-rose-700" },
  ];
  return (
    <Shell admin>
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-slate-900 p-6 text-white md:p-8">
        <Image src={IMAGES.workshop} alt="" width={1200} height={400} className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="relative">
          <h1 className="text-3xl font-extrabold">Admin Dashboard</h1>
          <p className="mt-1 text-slate-300">Everything happening across Orynez Learn, at a glance.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <span className={`inline-flex rounded-xl p-2 ${s.color}`}><s.icon className="h-5 w-5" /></span>
            <p className="mt-3 text-2xl font-extrabold">{s.value}</p>
            <p className="text-sm font-semibold text-slate-600">{s.label}</p>
            <p className="text-xs text-slate-400">{s.sub}</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="font-bold">Enrollments — last 30 days</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.enrollments_by_day}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="font-bold">Most popular courses</h2>
          <div className="mt-4 space-y-3">
            {d.popular_courses.map((c: any) => (
              <Link key={c.id} href={`/admin/courses/${c.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50">
                <Image src={c.thumbnail_url || courseImage(c.id)} alt={c.title} width={64} height={48} className="h-12 w-16 rounded-lg object-cover" />
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{c.title}</p><p className="text-xs text-slate-500">{c.enrollments} enrollments · {c.completions} completions</p></div>
              </Link>
            ))}
            {d.popular_courses.length === 0 && <p className="text-sm text-slate-500">No courses yet.</p>}
          </div>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between"><h2 className="font-bold">Recently registered students</h2><Link href="/admin/students" className="text-sm font-bold text-violet-600">View all</Link></div>
          <table className="mt-4 w-full text-sm">
            <tbody>{d.recent_students.map((s: any) => (
              <tr key={s.id} className="border-t border-slate-100"><td className="py-2.5 font-semibold">{s.full_name}</td><td className="py-2.5 text-slate-500">{s.email}</td><td className="py-2.5 text-right text-slate-400">{fmtDate(s.created_at)}</td></tr>
            ))}</tbody>
          </table>
          {d.recent_students.length === 0 && <p className="mt-3 text-sm text-slate-500">No students registered yet.</p>}
        </Card>
        <Card className="p-6">
          <h2 className="font-bold">Recent learning activity</h2>
          <ul className="mt-4 space-y-2.5">
            {d.recent_activity.slice(0, 8).map((a: any) => (
              <li key={a.id} className="flex justify-between gap-3 border-b border-slate-100 pb-2 text-sm">
                <span><span className="font-semibold">{a.full_name}</span> — {a.description || a.activity_type}</span>
                <span className="shrink-0 text-xs text-slate-400">{fmtDate(a.created_at)}</span>
              </li>
            ))}
            {d.recent_activity.length === 0 && <p className="text-sm text-slate-500">No learning activity yet.</p>}
          </ul>
        </Card>
      </div>
    </Shell>
  );
}
