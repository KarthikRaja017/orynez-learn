"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { ChevronDown, ChevronRight, CheckCircle2, Lock, Play, Clock, Award, ClipboardList, Target, BookOpen } from "lucide-react";
import { api, fmtDuration } from "@/lib/api";
import { courseImage, IMAGES } from "@/lib/images";
import { Shell } from "@/components/layout";
import { ProgressBar, Badge, Skeleton, ErrorState, Button } from "@/components/ui";

export default function LearnPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState<any>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [certMsg, setCertMsg] = useState("");

  useEffect(() => {
    api(`/api/student/courses/${courseId}`).then((d: any) => {
      setCourse(d);
      const o: Record<string, boolean> = {};
      d.chapters?.forEach((c: any, i: number) => { o[c.id] = i === 0; });
      setOpen(o);
    }).catch((e) => setError(e.message));
  }, [courseId]);

  if (error) return <Shell><ErrorState message={error} /></Shell>;
  if (!course) return <Shell><Skeleton className="h-72 w-full" /><Skeleton className="mt-4 h-64 w-full" /></Shell>;

  const firstIncomplete = course.chapters?.flatMap((c: any) => c.episodes).find((e: any) => !e.is_completed)
    || course.chapters?.[0]?.episodes?.[0];

  async function requestCertificate() {
    setCertMsg("");
    try {
      const d: any = await api(`/api/student/certificates/issue/${courseId}`, { method: "POST" });
      setCertMsg(`Certificate issued! ID: ${d.certificate_id}`);
    } catch (e) { setCertMsg(e instanceof Error ? e.message : "Could not issue certificate"); }
  }

  return (
    <Shell>
      <div className="relative overflow-hidden rounded-3xl">
        <Image src={course.banner_url || course.thumbnail_url || courseImage(course.id)} alt={course.title} width={1400} height={500} className="h-64 w-full object-cover md:h-80" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute bottom-0 left-0 p-6 md:p-8">
          <Badge tone="violet">{course.category_name || "Course"}</Badge>
          <h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">{course.title}</h1>
          <p className="mt-1 text-sm text-slate-200">{course.instructor_name || "Orynez Faculty"} · {course.difficulty} · {course.total_episodes} episodes</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Your progress</h2>
              <span className="text-sm font-bold text-violet-300">{course.completed_episodes}/{course.total_episodes} episodes · {Math.round(course.progress_percent)}%</span>
            </div>
            <ProgressBar value={course.progress_percent} className="mt-3 !bg-white/10" />
            {firstIncomplete && (
              <Link href={`/watch/${firstIncomplete.id}`} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold hover:bg-violet-500">
                <Play className="h-4 w-4" /> {course.progress_percent > 0 ? "Continue learning" : "Start course"}
              </Link>
            )}
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <h2 className="text-lg font-bold">About this course</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{course.description || "No description yet."}</p>
            {course.what_you_will_learn?.length > 0 && (
              <><h3 className="mt-5 flex items-center gap-2 font-bold"><Target className="h-5 w-5 text-violet-400" /> What you will learn</h3>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">{course.what_you_will_learn.map((x: string, i: number) => (
                <li key={i} className="flex gap-2 text-sm text-slate-300"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />{x}</li>))}</ul></>)}
            {course.learning_objectives?.length > 0 && (
              <><h3 className="mt-5 font-bold">Objectives</h3>
              <ul className="mt-2 list-disc pl-5 text-sm text-slate-300">{course.learning_objectives.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></>)}
          </div>

          <h2 className="mb-3 mt-8 text-lg font-bold">Curriculum</h2>
          {course.chapters?.length === 0 && <p className="text-sm text-slate-400">No chapters published yet.</p>}
          {course.chapters?.map((ch: any) => (
            <div key={ch.id} className="mb-3 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]">
              <button onClick={() => setOpen({ ...open, [ch.id]: !open[ch.id] })} className="flex w-full items-center gap-3 p-4 text-left">
                {open[ch.id] ? <ChevronDown className="h-5 w-5 text-violet-400" /> : <ChevronRight className="h-5 w-5 text-violet-400" />}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600/20 text-sm font-bold text-violet-300">{ch.chapter_number}</span>
                <span className="flex-1"><span className="block font-bold">{ch.title}</span>
                  <span className="text-xs text-slate-400">{ch.completed_episodes}/{ch.episodes.length} completed · {ch.description || ""}</span></span>
                <Badge tone={ch.completed_episodes === ch.episodes.length && ch.episodes.length > 0 ? "green" : "slate"}>{ch.completed_episodes}/{ch.episodes.length}</Badge>
              </button>
              {open[ch.id] && (
                <div className="border-t border-white/10">
                  {ch.episodes.map((ep: any) => (
                    <Link key={ep.id} href={`/watch/${ep.id}`} className="flex items-center gap-3 border-b border-white/5 px-4 py-3 last:border-0 hover:bg-white/5">
                      {ep.is_completed ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> : <Play className="h-5 w-5 shrink-0 text-violet-400" />}
                      <span className="flex-1 text-sm font-medium">{ep.episode_number}. {ep.title}</span>
                      {ep.is_preview && <Badge tone="blue">Preview</Badge>}
                      <span className="flex items-center gap-1 text-xs text-slate-400"><Clock className="h-3.5 w-3.5" />{fmtDuration(ep.duration_seconds)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold"><ClipboardList className="h-5 w-5 text-violet-400" /> Assessments</h2>
            {course.assessments?.length === 0 && <p className="mt-2 text-sm text-slate-400">No assessments for this course yet.</p>}
            {course.assessments?.map((a: any) => (
              <Link key={a.id} href={`/quiz/${a.id}`} className="mt-3 block rounded-2xl border border-white/10 bg-white/5 p-4 hover:border-violet-400/50">
                <p className="font-bold">{a.title}</p>
                <p className="mt-1 text-xs text-slate-400">Passing score {a.passing_percent}%{a.time_limit_minutes ? ` · ${a.time_limit_minutes} min` : ""}</p>
              </Link>
            ))}
          </div>
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold"><Award className="h-5 w-5 text-violet-400" /> Certificate</h2>
            <p className="mt-2 text-sm text-slate-400">
              {course.certificate_enabled ? `Complete ${course.certificate_min_completion_percent}% of this course to earn your Orynez Learn certificate.` : "Certificates are not enabled for this course."}
            </p>
            {course.certificate_enabled && (
              <Button className="mt-4 w-full" onClick={requestCertificate}>Get my certificate</Button>
            )}
            {certMsg && <p className="mt-3 text-sm font-medium text-violet-300">{certMsg}</p>}
          </div>
          <Image src={IMAGES.books} alt="Learning resources" width={600} height={360} className="mt-6 rounded-3xl object-cover" />
        </div>
      </div>
    </Shell>
  );
}
