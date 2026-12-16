"use client";

export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { api } from "@/lib/api";
import { courseImage } from "@/lib/images";
import { Shell, PageHeader } from "@/components/layout";
import { ProgressBar, Badge, Skeleton, EmptyState, ErrorState, SearchInput, Select } from "@/components/ui";

export default function MyCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => { const v = new URLSearchParams(window.location.search).get("q"); if (v) setQ(v); }, []);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { api("/api/student/courses").then((d: any) => setCourses(d)).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, []);

  const filtered = courses.filter((c) => {
    if (q && !c.title.toLowerCase().includes(q.toLowerCase())) return false;
    if (filter === "completed" && c.progress_percent < 100) return false;
    if (filter === "in-progress" && (c.progress_percent === 0 || c.progress_percent >= 100)) return false;
    if (filter === "not-started" && c.progress_percent !== 0) return false;
    return true;
  });

  return (
    <Shell>
      <PageHeader title="My Courses" subtitle="Everything you are enrolled in, in one place." />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="w-full sm:w-72"><SearchInput value={q} onChange={setQ} placeholder="Search courses…" /></div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white outline-none [&>option]:text-slate-900">
          <option value="all">All courses</option>
          <option value="not-started">Not started</option>
          <option value="in-progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>
      {loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-64" />)}</div>
        : error ? <ErrorState message={error} />
        : filtered.length === 0 ? <EmptyState title="No courses match" body="Try a different search or filter." />
        : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c: any) => (
            <Link key={c.id} href={`/learn/${c.course_id}`} className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] transition hover:border-violet-400/50">
              <div className="relative h-44">
                <Image src={c.thumbnail_url || courseImage(c.course_id)} alt={c.title} fill className="object-cover transition group-hover:scale-105" />
                <span className="absolute left-3 top-3"><Badge tone={c.progress_percent >= 100 ? "green" : c.progress_percent > 0 ? "violet" : "slate"}>{c.progress_percent >= 100 ? "Completed" : c.progress_percent > 0 ? "In progress" : "Not started"}</Badge></span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold leading-snug">{c.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{c.instructor_name || "Orynez Faculty"} · {c.chapter_count} chapters · {c.episode_count} episodes</p>
                <div className="mt-4 flex items-center gap-3">
                  <ProgressBar value={c.progress_percent} className="flex-1 !bg-white/10" />
                  <span className="text-sm font-bold">{Math.round(c.progress_percent)}%</span>
                </div>
                <span className="mt-4 inline-block rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold">{c.progress_percent > 0 ? "Continue" : "Start course"}</span>
              </div>
            </Link>
          ))}
        </div>}
    </Shell>
  );
}
