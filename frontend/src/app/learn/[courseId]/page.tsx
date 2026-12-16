"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award, BookOpen, Check, CheckCircle2, ChevronDown, ChevronRight, ClipboardList,
  Clock, Eye, Gauge, GraduationCap, Layers, ListChecks, Play, Sparkles, Target,
  Timer, Trophy, User,
} from "lucide-react";
import { api, fmtDuration } from "@/lib/api";
import { courseImage } from "@/lib/images";
import { Shell } from "@/components/layout";
import {
  Avatar, Badge, Breadcrumbs, Button, ButtonLink, Card, EmptyState, ErrorState,
  FadeIn, ProgressBar, ProgressRing, Skeleton, Stagger, StaggerItem,
} from "@/components/ui";
import { EmptyCertArt, OrbitDecor, QuizArt, TrophyArt } from "@/components/illustrations";
import { useToast } from "@/components/toast";

type Episode = {
  id: string;
  episode_number: number;
  title: string;
  duration_seconds: number;
  is_completed: boolean;
  is_preview: boolean;
};
type Chapter = {
  id: string;
  chapter_number: number;
  title: string;
  description?: string | null;
  completed_episodes: number;
  episodes: Episode[];
};
type Assessment = {
  id: string;
  title: string;
  passing_percent: number;
  time_limit_minutes?: number | null;
};
type Course = {
  id: string;
  title: string;
  description?: string | null;
  banner_url?: string | null;
  thumbnail_url?: string | null;
  category_name?: string | null;
  instructor_name?: string | null;
  difficulty?: string | null;
  total_episodes: number;
  completed_episodes: number;
  progress_percent: number;
  what_you_will_learn?: string[];
  learning_objectives?: string[];
  certificate_enabled: boolean;
  certificate_min_completion_percent: number;
  chapters: Chapter[];
  assessments: Assessment[];
};

function MetaChip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-100 ring-1 ring-inset ring-white/20 backdrop-blur">
      <span className="text-brand-300">{icon}</span>
      {children}
    </span>
  );
}

function SectionTitle({ icon, title, sub }: { icon: React.ReactNode; title: string; sub?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="rounded-2xl bg-brand-gradient-soft p-2.5 text-brand-300 ring-1 ring-inset ring-white/10">
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="font-display text-lg font-bold text-white md:text-xl">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-slate-400">{sub}</p>}
      </div>
    </div>
  );
}

export default function LearnPage() {
  const params = useParams();
  const courseId = String(params.courseId ?? "");
  const toast = useToast();
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [issuing, setIssuing] = useState(false);
  const [certificateId, setCertificateId] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");
    api(`/api/student/courses/${courseId}`)
      .then((d) => {
        if (cancelled) return;
        const data = d as Course;
        setCourse(data);
        const o: Record<string, boolean> = {};
        data.chapters?.forEach((c, i) => { o[c.id] = i === 0; });
        setOpen(o);
      })
      .catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : "Could not load this course."); });
    return () => { cancelled = true; };
  }, [courseId, reloadKey]);

  const stats = useMemo(() => {
    if (!course) return { totalSeconds: 0, next: undefined as Episode | undefined, first: undefined as Episode | undefined };
    const episodes = course.chapters?.flatMap((c) => c.episodes) ?? [];
    return {
      totalSeconds: episodes.reduce((sum, e) => sum + (e.duration_seconds || 0), 0),
      next: episodes.find((e) => !e.is_completed),
      first: episodes[0],
    };
  }, [course]);

  async function requestCertificate() {
    setIssuing(true);
    try {
      const d = (await api(`/api/student/certificates/issue/${courseId}`, { method: "POST" })) as { certificate_id: string };
      setCertificateId(d.certificate_id);
      toast.success("Certificate issued", "Your Orynez Learn certificate is ready to view and download.");
    } catch (e) {
      toast.error("Could not issue certificate", e instanceof Error ? e.message : "Please try again in a moment.");
    } finally {
      setIssuing(false);
    }
  }

  if (error) {
    return (
      <Shell>
        <Breadcrumbs tone="dark" items={[{ label: "My Courses", href: "/my-courses" }, { label: "Course" }]} />
        <ErrorState tone="dark" message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      </Shell>
    );
  }

  if (!course) {
    return (
      <Shell>
        <div aria-busy="true" aria-label="Loading course">
          <Skeleton tone="dark" className="mb-4 h-5 w-56" />
          <Skeleton tone="dark" className="h-80 w-full !rounded-[2rem]" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <Skeleton tone="dark" className="h-56 w-full !rounded-3xl" />
              <Skeleton tone="dark" className="h-72 w-full !rounded-3xl" />
            </div>
            <div className="space-y-6">
              <Skeleton tone="dark" className="h-64 w-full !rounded-3xl" />
              <Skeleton tone="dark" className="h-48 w-full !rounded-3xl" />
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  const progress = Math.min(100, Math.max(0, course.progress_percent || 0));
  const continueEpisode = stats.next ?? stats.first;
  const allDone = course.total_episodes > 0 && course.completed_episodes >= course.total_episodes;
  const certThreshold = course.certificate_min_completion_percent || 0;
  const certEligible = course.certificate_enabled && progress >= certThreshold;
  const certProgress = certThreshold > 0 ? Math.min(100, (progress / certThreshold) * 100) : 100;
  const certRemaining = Math.max(0, Math.ceil(certThreshold - progress));
  const allOpen = course.chapters.length > 0 && course.chapters.every((c) => open[c.id]);

  return (
    <Shell>
      <Breadcrumbs
        tone="dark"
        items={[{ label: "My Courses", href: "/my-courses" }, { label: course.title }]}
      />

      {/* ---------- Cinematic hero ---------- */}
      <FadeIn>
        <section className="ring-gradient relative overflow-hidden rounded-[2rem] shadow-pop">
          <Image
            src={course.banner_url || course.thumbnail_url || courseImage(course.id)}
            alt={course.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1200px"
            className="object-cover"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-900/80 to-brand-900/30" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-ink-950/20" />
          <OrbitDecor className="pointer-events-none absolute -right-10 -top-8 hidden w-80 opacity-70 md:block" />

          <div className="relative flex flex-col gap-8 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
            <div className="min-w-0 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-glow">
                  <Sparkles className="h-3.5 w-3.5" />
                  {course.category_name || "Course"}
                </span>
                {course.difficulty && (
                  <MetaChip icon={<Gauge className="h-3.5 w-3.5" />}>{course.difficulty}</MetaChip>
                )}
                {allDone && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-200 ring-1 ring-inset ring-emerald-400/40 backdrop-blur">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Course completed
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[44px]">
                {course.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold text-slate-200">
                <span className="inline-flex items-center gap-2.5">
                  <Avatar name={course.instructor_name || "Orynez Faculty"} size={32} />
                  {course.instructor_name || "Orynez Faculty"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Play className="h-4 w-4 text-brand-300" />
                  {course.total_episodes} episode{course.total_episodes === 1 ? "" : "s"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-brand-300" />
                  {course.chapters.length} chapter{course.chapters.length === 1 ? "" : "s"}
                </span>
                {stats.totalSeconds > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-brand-300" />
                    {fmtDuration(stats.totalSeconds)} of content
                  </span>
                )}
              </div>

              {continueEpisode && (
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <ButtonLink href={`/watch/${continueEpisode.id}`} size="lg">
                    <Play className="h-5 w-5 fill-current" />
                    {allDone ? "Watch again" : progress > 0 ? "Continue learning" : "Start course"}
                  </ButtonLink>
                  {stats.next && progress > 0 && !allDone && (
                    <p className="min-w-0 text-sm text-slate-300">
                      Up next: <span className="font-bold text-white">{stats.next.title}</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="glass-strong flex shrink-0 items-center gap-5 rounded-3xl p-5 shadow-pop">
              <ProgressRing value={progress} size={104} tone="dark" label="complete" />
              <div>
                <p className="font-display text-lg font-bold text-white">
                  {course.completed_episodes} of {course.total_episodes}
                </p>
                <p className="text-sm text-slate-300">episodes finished</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-brand-200">
                  <GraduationCap className="h-4 w-4" />
                  {allDone ? "You finished this course" : progress > 0 ? "Keep the momentum going" : "Ready when you are"}
                </p>
              </div>
            </div>
          </div>
        </section>
      </FadeIn>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0 space-y-6">
          <FadeIn delay={0.05}>
            <Card tone="dark" className="p-6 md:p-7">
              <SectionTitle icon={<BookOpen className="h-5 w-5" />} title="About this course" />
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-300">
                {course.description || "No description has been added for this course yet."}
              </p>

              {course.what_you_will_learn && course.what_you_will_learn.length > 0 && (
                <>
                  <h3 className="mt-7 flex items-center gap-2 font-display text-base font-bold text-white">
                    <Target className="h-5 w-5 text-brand-300" /> What you will learn
                  </h3>
                  <Stagger className="mt-4 grid gap-3 sm:grid-cols-2">
                    {course.what_you_will_learn.map((item, i) => (
                      <StaggerItem key={i}>
                        <div className="flex h-full items-start gap-3 rounded-2xl bg-white/[0.04] p-3.5 ring-1 ring-inset ring-white/[0.07]">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                          <span className="text-sm leading-relaxed text-slate-200">{item}</span>
                        </div>
                      </StaggerItem>
                    ))}
                  </Stagger>
                </>
              )}

              {course.learning_objectives && course.learning_objectives.length > 0 && (
                <>
                  <h3 className="mt-7 flex items-center gap-2 font-display text-base font-bold text-white">
                    <ListChecks className="h-5 w-5 text-brand-300" /> Learning objectives
                  </h3>
                  <ol className="mt-4 space-y-2.5">
                    {course.learning_objectives.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-slate-300">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-[11px] font-extrabold text-white">
                          {i + 1}
                        </span>
                        <span className="pt-0.5">{item}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </Card>
          </FadeIn>

          {/* ---------- Curriculum ---------- */}
          <FadeIn delay={0.1}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <SectionTitle
                icon={<Layers className="h-5 w-5" />}
                title="Curriculum"
                sub={`${course.completed_episodes} of ${course.total_episodes} episodes completed`}
              />
              {course.chapters.length > 1 && (
                <Button
                  variant="dark-ghost"
                  size="sm"
                  onClick={() => {
                    const next: Record<string, boolean> = {};
                    course.chapters.forEach((c) => { next[c.id] = !allOpen; });
                    setOpen(next);
                  }}
                >
                  {allOpen ? "Collapse all" : "Expand all"}
                </Button>
              )}
            </div>

            {course.chapters.length === 0 ? (
              <EmptyState
                tone="dark"
                title="No chapters published yet"
                body="Your instructor has not published any chapters for this course. Check back soon — new lessons will appear here."
                illustration={<OrbitDecor className="w-full" />}
              />
            ) : (
              <div className="space-y-3">
                {course.chapters.map((ch) => {
                  const isOpen = !!open[ch.id];
                  const chapterDone = ch.episodes.length > 0 && ch.completed_episodes >= ch.episodes.length;
                  const chapterPct = ch.episodes.length ? (ch.completed_episodes / ch.episodes.length) * 100 : 0;
                  return (
                    <Card key={ch.id} tone="dark" className="overflow-hidden !p-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-label={`${isOpen ? "Collapse" : "Expand"} chapter ${ch.chapter_number}: ${ch.title}`}
                        onClick={() => setOpen({ ...open, [ch.id]: !isOpen })}
                        className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-white/[0.04] sm:gap-4 sm:p-5"
                      >
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold ${
                            chapterDone
                              ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/30"
                              : "bg-brand-gradient text-white shadow-glow"
                          }`}
                        >
                          {chapterDone ? <Check className="h-5 w-5" strokeWidth={3} /> : ch.chapter_number}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-[15px] font-bold text-white sm:text-base">
                            {ch.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[13px] text-slate-400">
                            {ch.completed_episodes}/{ch.episodes.length} completed
                            {ch.description ? ` · ${ch.description}` : ""}
                          </span>
                          <ProgressBar value={chapterPct} tone="dark" height="h-1.5" className="mt-2.5 max-w-56" />
                        </span>
                        <Badge tone={chapterDone ? "green" : "dark"}>
                          {ch.completed_episodes}/{ch.episodes.length}
                        </Badge>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-brand-300 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-white/[0.07]">
                              {ch.episodes.length === 0 ? (
                                <p className="px-5 py-4 text-sm text-slate-400">No episodes in this chapter yet.</p>
                              ) : (
                                ch.episodes.map((ep) => (
                                  <Link
                                    key={ep.id}
                                    href={`/watch/${ep.id}`}
                                    className="group flex items-center gap-3 border-b border-white/[0.05] px-4 py-3.5 transition last:border-0 hover:bg-white/[0.05] sm:px-5"
                                  >
                                    <span
                                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                                        ep.is_completed
                                          ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/30"
                                          : "bg-white/[0.06] text-brand-300 ring-1 ring-inset ring-white/10 group-hover:bg-brand-gradient group-hover:text-white"
                                      }`}
                                    >
                                      {ep.is_completed ? (
                                        <Check className="h-4 w-4" strokeWidth={3} />
                                      ) : (
                                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                                      )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span
                                        className={`block truncate text-sm font-semibold ${
                                          ep.is_completed ? "text-slate-300" : "text-white"
                                        }`}
                                      >
                                        {ep.episode_number}. {ep.title}
                                      </span>
                                      <span className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                                        {ep.is_completed ? "Completed" : "Not watched yet"}
                                      </span>
                                    </span>
                                    {ep.is_preview && (
                                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-1 text-[11px] font-bold text-sky-300 ring-1 ring-inset ring-sky-400/30">
                                        <Eye className="h-3 w-3" /> Preview
                                      </span>
                                    )}
                                    <span className="hidden shrink-0 items-center gap-1 text-xs font-semibold text-slate-400 sm:inline-flex">
                                      <Clock className="h-3.5 w-3.5" />
                                      {fmtDuration(ep.duration_seconds)}
                                    </span>
                                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-brand-300" />
                                  </Link>
                                ))
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Card>
                  );
                })}
              </div>
            )}
          </FadeIn>
        </div>

        {/* ---------- Sticky rail ---------- */}
        <aside className="dark-scroll space-y-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto lg:pr-1">
          <FadeIn delay={0.08}>
            <Card tone="dark" className="ring-gradient overflow-hidden p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-300">Your progress</p>
                  <p className="mt-1.5 font-display text-2xl font-extrabold text-white">
                    {Math.round(progress)}% <span className="text-sm font-bold text-slate-400">complete</span>
                  </p>
                </div>
                <ProgressRing value={progress} size={72} tone="dark" />
              </div>
              <ProgressBar value={progress} tone="dark" className="mt-4" />
              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl bg-white/[0.04] px-3 py-3 ring-1 ring-inset ring-white/[0.07]">
                  <p className="font-display text-lg font-extrabold text-white">{course.completed_episodes}</p>
                  <p className="text-xs font-semibold text-slate-400">Completed</p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] px-3 py-3 ring-1 ring-inset ring-white/[0.07]">
                  <p className="font-display text-lg font-extrabold text-white">
                    {Math.max(0, course.total_episodes - course.completed_episodes)}
                  </p>
                  <p className="text-xs font-semibold text-slate-400">Remaining</p>
                </div>
              </div>
              {stats.next && !allDone && (
                <p className="mt-4 rounded-2xl bg-brand-gradient-soft px-4 py-3 text-sm text-slate-200 ring-1 ring-inset ring-white/10">
                  <span className="font-bold text-white">Up next:</span> {stats.next.title}
                  <span className="mt-0.5 block text-xs text-slate-400">
                    Episode {stats.next.episode_number} · {fmtDuration(stats.next.duration_seconds)}
                  </span>
                </p>
              )}
              {continueEpisode ? (
                <ButtonLink href={`/watch/${continueEpisode.id}`} size="lg" className="mt-5 w-full">
                  <Play className="h-5 w-5 fill-current" />
                  {allDone ? "Watch again" : progress > 0 ? "Continue learning" : "Start course"}
                </ButtonLink>
              ) : (
                <p className="mt-5 text-center text-sm text-slate-400">Lessons will appear here once published.</p>
              )}
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500">
                <User className="h-3.5 w-3.5" /> Taught by {course.instructor_name || "Orynez Faculty"}
              </p>
            </Card>
          </FadeIn>

          {/* Assessments */}
          <FadeIn delay={0.14}>
            <Card tone="dark" className="p-6">
              <SectionTitle
                icon={<ClipboardList className="h-5 w-5" />}
                title="Assessments"
                sub={course.assessments.length ? "Test what you have learned" : undefined}
              />
              {course.assessments.length === 0 ? (
                <div className="mt-4">
                  <QuizArt className="mx-auto w-full max-w-[220px]" />
                  <p className="mt-2 text-center text-sm text-slate-400">
                    No assessments for this course yet. When your instructor publishes one, it will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {course.assessments.map((a) => (
                    <Link
                      key={a.id}
                      href={`/quiz/${a.id}`}
                      className="card-hover group block rounded-2xl bg-white/[0.04] p-4 ring-1 ring-inset ring-white/[0.08] transition hover:ring-brand-400/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 font-display text-[15px] font-bold text-white">{a.title}</p>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow transition group-hover:scale-105">
                          <ClipboardList className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Badge tone="dark">
                          <Target className="h-3 w-3" /> Pass at {a.passing_percent}%
                        </Badge>
                        {a.time_limit_minutes ? (
                          <Badge tone="dark">
                            <Timer className="h-3 w-3" /> {a.time_limit_minutes} min
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-300">
                        Take assessment
                        <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </FadeIn>

          {/* Certificate */}
          <FadeIn delay={0.2}>
            <Card tone="dark" className="overflow-hidden p-6">
              <SectionTitle icon={<Award className="h-5 w-5" />} title="Certificate" />
              {course.certificate_enabled ? (
                <>
                  <div className="relative mt-2">
                    {certEligible || certificateId ? (
                      <TrophyArt className="mx-auto w-full max-w-[240px]" />
                    ) : (
                      <EmptyCertArt className="mx-auto w-full max-w-[240px]" />
                    )}
                  </div>
                  <p className="text-center text-sm leading-relaxed text-slate-300">
                    {certificateId
                      ? "Your certificate has been issued. Congratulations on the achievement!"
                      : certEligible
                        ? `You have reached ${certThreshold}% completion — your Orynez Learn certificate is ready to claim.`
                        : `Complete ${certThreshold}% of this course to earn your Orynez Learn certificate.`}
                  </p>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-400">Progress to certificate</span>
                      <span className={certEligible ? "text-emerald-300" : "text-brand-300"}>
                        {Math.round(progress)}% / {certThreshold}%
                      </span>
                    </div>
                    <ProgressBar value={certProgress} tone="dark" className="mt-2" />
                    {!certEligible && !certificateId && (
                      <p className="mt-2 text-xs text-slate-500">
                        {certRemaining} percentage point{certRemaining === 1 ? "" : "s"} to go — keep learning.
                      </p>
                    )}
                  </div>

                  {certificateId ? (
                    <div className="mt-5 space-y-3">
                      <p className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500/15 px-4 py-3 text-center text-sm font-bold text-emerald-200 ring-1 ring-inset ring-emerald-400/30">
                        <Trophy className="h-4 w-4 shrink-0" />
                        Certificate ID: <span className="break-all">{certificateId}</span>
                      </p>
                      <ButtonLink href="/certificates" size="lg" className="w-full">
                        <Award className="h-5 w-5" /> View my certificates
                      </ButtonLink>
                    </div>
                  ) : (
                    <Button size="lg" className="mt-5 w-full" loading={issuing} onClick={requestCertificate}>
                      <Award className="h-5 w-5" /> Get my certificate
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <EmptyCertArt className="mx-auto mt-2 w-full max-w-[240px] opacity-80" />
                  <p className="text-center text-sm leading-relaxed text-slate-400">
                    Certificates are not enabled for this course.
                  </p>
                </>
              )}
            </Card>
          </FadeIn>
        </aside>
      </div>
    </Shell>
  );
}
