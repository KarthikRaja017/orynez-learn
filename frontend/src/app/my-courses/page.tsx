"use client";

export const dynamic = "force-dynamic";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Layers, Play, PlayCircle, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { courseImage } from "@/lib/images";
import { Shell, PageHeader } from "@/components/layout";
import {
  Badge, Button, EmptyState, ErrorState, FadeIn, ProgressBar, SearchInput,
  SkeletonCards, Stagger, StaggerItem, Tabs,
} from "@/components/ui";
import { CoursesArt, EmptyCoursesArt, EmptySearchArt, Float } from "@/components/illustrations";

type Course = {
  id: string;
  course_id: string;
  title: string;
  thumbnail_url?: string | null;
  instructor_name?: string | null;
  chapter_count: number;
  episode_count: number;
  total_episodes: number;
  completed_episodes: number;
  progress_percent: number;
};

type Filter = "all" | "not-started" | "in-progress" | "completed";

function matches(c: Course, filter: Filter): boolean {
  if (filter === "completed") return c.progress_percent >= 100;
  if (filter === "in-progress") return c.progress_percent > 0 && c.progress_percent < 100;
  if (filter === "not-started") return c.progress_percent === 0;
  return true;
}


/** Deterministic vibrant identity per course (gradient band, tint, play + CTA). */
const COURSE_GRADIENTS = [
  "bg-violet-gradient", "bg-blue-gradient", "bg-teal-gradient",
  "bg-orange-gradient", "bg-pink-gradient", "bg-green-gradient", "bg-rainbow-gradient",
];
function courseGradient(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return COURSE_GRADIENTS[h % COURSE_GRADIENTS.length];
}

function statusBadge(pct: number) {
  if (pct >= 100) return <Badge tone="green" dot>Completed</Badge>;
  if (pct > 0) return <Badge tone="violet" dot>In progress</Badge>;
  return <Badge tone="orange" dot>Not started</Badge>;
}

export default function MyCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("q");
    if (v) setQ(v);
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api("/api/student/courses")
      .then((d) => setCourses(d as Course[]))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const counts = useMemo(
    () => ({
      all: courses.length,
      "not-started": courses.filter((c) => matches(c, "not-started")).length,
      "in-progress": courses.filter((c) => matches(c, "in-progress")).length,
      completed: courses.filter((c) => matches(c, "completed")).length,
    }),
    [courses],
  );

  const filtered = courses.filter((c) => {
    if (q && !c.title.toLowerCase().includes(q.trim().toLowerCase())) return false;
    return matches(c, filter);
  });

  return (
    <Shell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <PageHeader
            tone="light"
            eyebrow="Student portal"
            title="My Courses"
            subtitle="Everything you are enrolled in, in one place. Pick up exactly where you left off."
          />
        </div>
        <Float className="hidden w-36 shrink-0 sm:block lg:w-44">
          <CoursesArt className="h-auto w-full" />
        </Float>
      </div>

      <FadeIn>
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 overflow-x-auto px-1 lg:mx-0 lg:px-0">
          <Tabs<Filter>
            tone="light"
            value={filter}
            onChange={setFilter}
            tabs={[
              { value: "all", label: "All", count: counts.all },
              { value: "not-started", label: "Not started", count: counts["not-started"] },
              { value: "in-progress", label: "In progress", count: counts["in-progress"] },
              { value: "completed", label: "Completed", count: counts.completed },
            ]}
          />
          </div>
          <SearchInput
            tone="light"
            value={q}
            onChange={setQ}
            placeholder="Search my courses…"
            className="w-full shrink-0 lg:w-80"
          />
        </div>
      </FadeIn>

      {loading ? (
        <SkeletonCards count={6} tone="light" />
      ) : error ? (
        <ErrorState tone="light" message={error} onRetry={load} />
      ) : courses.length === 0 ? (
        <EmptyState
          tone="light"
          illustration={<EmptyCoursesArt className="h-auto w-full" />}
          title="No courses assigned yet"
          body="Your administrator will assign courses to your account. Once they do, they will appear here ready to start."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          tone="light"
          illustration={<EmptySearchArt className="h-auto w-full" />}
          title="No courses match"
          body={
            q
              ? `Nothing matches “${q}” in this view. Try a different search or filter.`
              : "No courses in this category yet. Try another filter above."
          }
          action={
            <Button
              variant="light"
              onClick={() => {
                setQ("");
                setFilter("all");
              }}
            >
              Show all courses
            </Button>
          }
        />
      ) : (
        <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => {
            const pct = Math.round(c.progress_percent);
            const grad = courseGradient(c.course_id + c.title);
            return (
              <StaggerItem key={c.id} className="h-full">
                <Link
                  href={`/learn/${c.course_id}`}
                  className="card-hover lms-bento-card group flex h-full flex-col overflow-hidden rounded-2xl"
                >
                  <div className="relative h-44 shrink-0 overflow-hidden bg-[#1b1240]">
                    <Image
                      src={c.thumbnail_url || courseImage(c.course_id)}
                      alt={c.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition duration-700 ease-out group-hover:scale-105"
                    />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#120b2d]/82 via-[#1b1240]/20 to-transparent" />
                    <span className="absolute left-3.5 top-3.5">{statusBadge(c.progress_percent)}</span>
                    <span className="lms-tabular absolute bottom-3.5 right-3.5 rounded-full border border-white/25 bg-[#120b2d]/65 px-2.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
                      {pct}%
                    </span>
                    <span className="absolute bottom-3.5 left-3.5 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white shadow-lift backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-brand-400 group-hover:bg-brand-600">
                      {pct >= 100 ? <Trophy className="h-4.5 w-4.5" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="line-clamp-2 min-h-[3.5rem] break-words font-display text-[19px] font-bold leading-snug tracking-[-0.015em] text-[#14102e]">{c.title}</h2>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {c.instructor_name || "Orynez Faculty"}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-slate-700">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 ring-1 ring-inset ring-violet-200">
                        <Layers className="h-3.5 w-3.5 text-violet-600" />
                        {c.chapter_count} chapter{c.chapter_count === 1 ? "" : "s"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 ring-1 ring-inset ring-sky-200">
                        <PlayCircle className="h-3.5 w-3.5 text-sky-600" />
                        {c.episode_count} episode{c.episode_count === 1 ? "" : "s"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 ring-1 ring-inset ring-teal-200">
                        <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                        {c.completed_episodes}/{c.total_episodes} done
                      </span>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <ProgressBar value={c.progress_percent} tone="light" className="flex-1" />
                      <span className="shrink-0 text-sm font-extrabold text-slate-900">{pct}%</span>
                    </div>
                    <span className="mt-auto pt-5">
                      <span className={`${grad} inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white shadow-card transition group-hover:brightness-110`}>
                      {pct >= 100 ? "Review course" : pct > 0 ? "Continue" : "Start course"}
                        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                      </span>
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      )}
    </Shell>
  );
}
