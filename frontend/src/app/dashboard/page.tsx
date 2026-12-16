"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, BookOpen, CheckCircle2, Clock, Megaphone, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { courseImage, IMAGES } from "@/lib/images";
import { Shell, PageHeader } from "@/components/layout";
import { Card, ProgressBar, ProgressRing, Badge, Skeleton, ErrorState, EmptyState, Button } from "@/components/ui";

export default function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => { api("/api/student/dashboard").then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <Shell><ErrorState message={error} /></Shell>;
  if (!data) return <Shell><div className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-64 w-full" /></div></Shell>;

  const cont = data.courses.find((c: any) => c.progress_percent > 0 && c.progress_percent < 100) || data.courses[0];
  return (
    <Shell>
      <div className="relative overflow-hidden rounded-3xl bg-violet-600 p-6 md:p-8">
        <Image src={IMAGES.hero} alt="" width={800} height={400} className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="relative">
          <p className="text-sm font-semibold text-violet-200">Welcome back,</p>
          <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">{data.user.full_name}</h1>
          <p className="mt-2 max-w-xl text-violet-100">Keep going — you are {Math.round(data.overall_progress)}% through your learning journey.</p>
          {cont && (
            <Link href={`/learn/${cont.course_id}`} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-violet-700">
              <Play className="h-4 w-4" /> Continue: {cont.title}
            </Link>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "My courses", value: data.total_courses, icon: BookOpen },
          { label: "Completed", value: data.completed_courses, icon: CheckCircle2 },
          { label: "In progress", value: data.in_progress_courses, icon: Clock },
          { label: "Episodes done", value: data.completed_episodes, icon: Play },
        ].map((s) => (
          <Card key={s.label} className="!border-white/10 !bg-white/[0.06] p-5">
            <s.icon className="h-6 w-6 text-violet-400" />
            <p className="mt-3 text-2xl font-extrabold text-white">{s.value}</p>
            <p className="text-sm text-slate-400">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-bold">Continue learning</h2>
          {data.courses.length === 0 ? (
            <EmptyState title="No courses yet" body="Your administrator will assign courses to you. Check back soon." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.courses.slice(0, 4).map((c: any) => (
                <Link key={c.id} href={`/learn/${c.course_id}`} className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] transition hover:border-violet-400/50">
                  <div className="relative h-36">
                    <Image src={c.thumbnail_url || courseImage(c.course_id)} alt={c.title} fill className="object-cover" />
                    <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white">{c.progress_percent}%</span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold leading-snug">{c.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">{c.instructor_name || "Orynez Faculty"} · {c.episode_count} episodes</p>
                    <div className="mt-3 flex items-center gap-3">
                      <ProgressBar value={c.progress_percent} className="flex-1 !bg-white/10" />
                      <span className="text-xs font-semibold text-slate-300">{c.completed_episodes}/{c.total_episodes}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {data.recommended_courses?.length > 0 && (
            <>
              <h2 className="mb-4 mt-8 text-lg font-bold">Recommended for you</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {data.recommended_courses.map((c: any) => (
                  <div key={c.id} className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05]">
                    <div className="relative h-32"><Image src={c.thumbnail_url || courseImage(c.id)} alt={c.title} fill className="object-cover" /></div>
                    <div className="p-4"><h3 className="font-bold">{c.title}</h3><p className="mt-1 text-xs text-slate-400">{c.episode_count} episodes · {c.difficulty}</p></div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        <div>
          <h2 className="mb-4 text-lg font-bold">Overall progress</h2>
          <Card className="!border-white/10 !bg-white/[0.06] flex flex-col items-center p-6">
            <ProgressRing value={data.overall_progress} size={120} />
            <p className="mt-3 text-sm text-slate-300">{data.completed_episodes} episodes completed</p>
            <Link href="/my-courses" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-violet-400">View all courses <ArrowRight className="h-4 w-4" /></Link>
          </Card>
          {data.announcements?.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-3 text-lg font-bold">Announcements</h2>
              {data.announcements.map((a: any) => (
                <div key={a.id} className="mb-3 flex gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                  <Megaphone className="h-5 w-5 shrink-0 text-violet-400" />
                  <div><p className="text-sm font-bold">{a.title}</p><p className="text-xs text-slate-400">{a.message}</p></div>
                </div>
              ))}
            </div>
          )}
          {data.recent_activity?.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-3 text-lg font-bold">Recent activity</h2>
              {data.recent_activity.slice(0, 5).map((a: any) => (
                <p key={a.id} className="border-b border-white/5 py-2 text-sm text-slate-300">
                  <span className="font-semibold text-white">{a.activity_type}</span> — {a.description}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
