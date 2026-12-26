'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  Gauge,
  GraduationCap,
  Layers,
  ListChecks,
  Lock,
  Play,
  Sparkles,
  Target,
  Timer,
  Trophy,
  User,
} from 'lucide-react';
import { api, fmtDuration } from '@/lib/api';
import { courseImage } from '@/lib/images';
import { Shell } from '@/components/layout';
import {
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  FadeIn,
  ProgressBar,
  ProgressRing,
  Skeleton,
  Stagger,
  StaggerItem,
} from '@/components/ui';
import {
  CertificateArt,
  ConfettiBurst,
  CoursesArt,
  EmptyCertArt,
  Float,
  QuizArt,
  TrophyArt,
} from '@/components/illustrations';
import { useToast } from '@/components/toast';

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
  locked?: boolean;
  passed?: boolean;
  attempts_count?: number;
  course_progress_percent?: number;
  required_progress_percent?: number;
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
  viewer?: { is_admin: boolean; admin_preview: boolean };
};

/* Rotating colorful palette - every tile/chapter/row gets its own hue */
const GRADIENTS = [
  'bg-violet-gradient',
  'bg-blue-gradient',
  'bg-teal-gradient',
  'bg-orange-gradient',
  'bg-pink-gradient',
  'bg-green-gradient',
  'bg-rainbow-gradient',
];
const SOFT_TILES = [
  'bg-violet-50 ring-violet-200 text-violet-800',
  'bg-sky-50 ring-sky-200 text-sky-800',
  'bg-teal-50 ring-teal-200 text-teal-800',
  'bg-orange-50 ring-orange-200 text-orange-800',
  'bg-pink-50 ring-pink-200 text-pink-800',
  'bg-emerald-50 ring-emerald-200 text-emerald-800',
];
const CHIP_TONES = [
  'violet',
  'blue',
  'teal',
  'orange',
  'pink',
  'green',
] as const;

function MetaChip({
  icon,
  children,
  tone = 0,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  tone?: number;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset transition hover:-translate-y-0.5 ${SOFT_TILES[tone % SOFT_TILES.length]}`}>
      {icon}
      {children}
    </span>
  );
}

function SectionTitle({
  icon,
  title,
  sub,
  tone = 0,
}: {
  icon: React.ReactNode;
  title: string;
  sub?: string;
  tone?: number;
}) {
  return (
    <div className="flex items-start gap-3">
      <span
        className={`shrink-0 rounded-2xl p-2.5 text-white shadow-card ${GRADIENTS[tone % GRADIENTS.length]}`}>
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="font-display text-lg font-bold text-slate-900 md:text-xl">
          {title}
        </h2>
        {sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}
      </div>
    </div>
  );
}

export default function LearnPage() {
  const params = useParams();
  const courseId = String(params.courseId ?? '');
  const toast = useToast();
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [issuing, setIssuing] = useState(false);
  const [certificateId, setCertificateId] = useState('');

  useEffect(() => {
    let cancelled = false;
    setError('');
    api(`/api/student/courses/${courseId}`)
      .then((d) => {
        if (cancelled) return;
        const data = d as Course;
        setCourse(data);
        const o: Record<string, boolean> = {};
        data.chapters?.forEach((c, i) => {
          o[c.id] = i === 0;
        });
        setOpen(o);
      })
      .catch((e) => {
        if (!cancelled)
          setError(
            e instanceof Error ? e.message : 'Could not load this course.',
          );
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, reloadKey]);

  const stats = useMemo(() => {
    if (!course)
      return {
        totalSeconds: 0,
        next: undefined as Episode | undefined,
        first: undefined as Episode | undefined,
      };
    const episodes = course.chapters?.flatMap((c) => c.episodes) ?? [];
    return {
      totalSeconds: episodes.reduce(
        (sum, e) => sum + (e.duration_seconds || 0),
        0,
      ),
      next: episodes.find((e) => !e.is_completed),
      first: episodes[0],
    };
  }, [course]);

  async function requestCertificate() {
    setIssuing(true);
    try {
      const d = (await api(`/api/student/certificates/issue/${courseId}`, {
        method: 'POST',
      })) as { certificate_id: string };
      setCertificateId(d.certificate_id);
      toast.success(
        'Certificate issued',
        'Your Orynez Learn certificate is ready to view and download.',
      );
    } catch (e) {
      toast.error(
        'Could not issue certificate',
        e instanceof Error ? e.message : 'Please try again in a moment.',
      );
    } finally {
      setIssuing(false);
    }
  }

  if (error) {
    return (
      <Shell>
        <Breadcrumbs
          items={[
            { label: 'My Courses', href: '/my-courses' },
            { label: 'Course' },
          ]}
        />
        <ErrorState
          message={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      </Shell>
    );
  }

  if (!course) {
    return (
      <Shell>
        <div aria-busy="true" aria-label="Loading course">
          <Skeleton className="mb-4 h-5 w-56" />
          <Skeleton className="h-80 w-full !rounded-2xl" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <Skeleton className="h-56 w-full !rounded-2xl" />
              <Skeleton className="h-72 w-full !rounded-2xl" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full !rounded-2xl" />
              <Skeleton className="h-48 w-full !rounded-2xl" />
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  const progress = Math.min(100, Math.max(0, course.progress_percent || 0));
  const continueEpisode = stats.next ?? stats.first;
  const allDone =
    course.total_episodes > 0 &&
    course.completed_episodes >= course.total_episodes;
  const certThreshold = course.certificate_min_completion_percent || 0;
  const hasAssessments = course.assessments.length > 0;
  const allAssessmentsPassed =
    !hasAssessments || course.assessments.every((a) => a.passed);
  const certEligible =
    course.certificate_enabled &&
    progress >= certThreshold &&
    allAssessmentsPassed;
  const certProgress =
    certThreshold > 0 ? Math.min(100, (progress / certThreshold) * 100) : 100;
  const certRemaining = Math.max(0, Math.ceil(certThreshold - progress));
  const allOpen =
    course.chapters.length > 0 && course.chapters.every((c) => open[c.id]);

  return (
    <Shell>
      <Breadcrumbs
        items={[
          { label: 'My Courses', href: '/my-courses' },
          { label: course.title },
        ]}
      />
      {course.viewer?.admin_preview && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 ring-1 ring-inset ring-amber-200">
          <p className="min-w-0 flex-1 text-sm font-semibold text-amber-900">
            Admin preview - student view of this course. To add or change lesson
            videos, use Admin → Courses → this course → Add episode.
          </p>
          <ButtonLink href={`/admin/courses/${course.id}`} variant="secondary">
            Open in Admin
          </ButtonLink>
        </div>
      )}

      {/* ---------- Bright pastel hero ---------- */}
      <FadeIn>
        <section className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div aria-hidden className="bg-rainbow-soft absolute inset-0" />
          <div aria-hidden className="bg-dotgrid absolute inset-0 opacity-60" />
          <div
            aria-hidden
            className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5"
          />
          <div
            aria-hidden
            className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-pink-300/30 blur-3xl"
          />
          <div
            aria-hidden
            className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-sky-300/30 blur-3xl"
          />

          <div className="relative flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-stretch lg:justify-between lg:p-7">
            <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-rainbow-gradient inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-glow">
                  <Sparkles className="h-3.5 w-3.5" />
                  {course.category_name || 'Course'}
                </span>
                {course.difficulty && (
                  <MetaChip tone={1} icon={<Gauge className="h-3.5 w-3.5" />}>
                    {course.difficulty}
                  </MetaChip>
                )}
                {allDone && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-inset ring-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Course completed
                  </span>
                )}
              </div>

              <h1 className="mt-3 break-words font-display text-2xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                {course.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm font-semibold text-slate-700">
                <span className="inline-flex items-center gap-2.5 rounded-full bg-white py-1 pl-1 pr-3.5 shadow-card ring-1 ring-inset ring-line">
                  <Avatar
                    name={course.instructor_name || 'Orynez Faculty'}
                    size={30}
                  />
                  {course.instructor_name || 'Orynez Faculty'}
                </span>
                <MetaChip tone={0} icon={<Play className="h-3.5 w-3.5" />}>
                  {course.total_episodes} episode
                  {course.total_episodes === 1 ? '' : 's'}
                </MetaChip>
                <MetaChip tone={2} icon={<Layers className="h-3.5 w-3.5" />}>
                  {course.chapters.length} chapter
                  {course.chapters.length === 1 ? '' : 's'}
                </MetaChip>
                {stats.totalSeconds > 0 && (
                  <MetaChip tone={3} icon={<Clock className="h-3.5 w-3.5" />}>
                    {fmtDuration(stats.totalSeconds)} of content
                  </MetaChip>
                )}
              </div>

              {continueEpisode && (
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                  <ButtonLink
                    href={`/watch/${continueEpisode.id}`}
                    size="lg"
                    className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                    <Play className="h-5 w-5 fill-current" />
                    {allDone
                      ? 'Watch again'
                      : progress > 0
                        ? 'Continue learning'
                        : 'Start course'}
                  </ButtonLink>
                  {stats.next && progress > 0 && !allDone && (
                    <p className="min-w-0 text-sm text-slate-600">
                      Up next:{' '}
                      <span className="font-bold text-slate-900">
                        {stats.next.title}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[320px]">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, rotate: 1 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group relative aspect-video overflow-hidden rounded-2xl shadow-lift ring-4 ring-white">
                <Image
                  src={
                    course.banner_url ||
                    course.thumbnail_url ||
                    courseImage(course.id)
                  }
                  alt={course.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 360px"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="bg-rainbow-gradient absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold text-white shadow-glow">
                  <Play className="h-3.5 w-3.5 fill-current" />{' '}
                  {Math.round(progress)}% watched
                </span>
              </motion.div>

              <div className="glass-strong flex flex-1 items-center gap-5 rounded-2xl p-5">
                <ProgressRing value={progress} size={96} label="complete" />
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-slate-900">
                    {course.completed_episodes} of {course.total_episodes}
                  </p>
                  <p className="text-sm text-slate-500">episodes finished</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
                    <GraduationCap className="h-4 w-4" />
                    {allDone
                      ? 'You finished this course'
                      : progress > 0
                        ? 'Keep the momentum going'
                        : 'Ready when you are'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </FadeIn>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0 space-y-6">
          <FadeIn delay={0.05}>
            <Card className="card-hover p-5 hover:shadow-lift md:p-6">
              <SectionTitle
                tone={1}
                icon={<BookOpen className="h-5 w-5" />}
                title="About this course"
              />
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">
                {course.description ||
                  'No description has been added for this course yet.'}
              </p>

              {course.what_you_will_learn &&
                course.what_you_will_learn.length > 0 && (
                  <>
                    <h3 className="mt-7 flex items-center gap-2 font-display text-base font-bold text-slate-900">
                      <span className="bg-pink-gradient rounded-xl p-1.5 text-white">
                        <Target className="h-4 w-4" />
                      </span>
                      What you will learn
                    </h3>
                    <Stagger className="mt-4 grid gap-3 sm:grid-cols-2">
                      {course.what_you_will_learn.map((item, i) => (
                        <StaggerItem key={i}>
                          <div
                            className={`flex h-full items-start gap-3 rounded-2xl p-3.5 ring-1 ring-inset transition hover:-translate-y-0.5 hover:shadow-card ${SOFT_TILES[i % SOFT_TILES.length]}`}>
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${GRADIENTS[i % GRADIENTS.length]}`}>
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>
                            <span className="text-sm leading-relaxed">
                              {item}
                            </span>
                          </div>
                        </StaggerItem>
                      ))}
                    </Stagger>
                  </>
                )}

              {course.learning_objectives &&
                course.learning_objectives.length > 0 && (
                  <>
                    <h3 className="mt-7 flex items-center gap-2 font-display text-base font-bold text-slate-900">
                      <span className="bg-teal-gradient rounded-xl p-1.5 text-white">
                        <ListChecks className="h-4 w-4" />
                      </span>
                      Learning objectives
                    </h3>
                    <ol className="mt-4 space-y-2.5">
                      {course.learning_objectives.map((item, i) => (
                        <li
                          key={i}
                          className="group flex items-start gap-3 rounded-2xl p-2 text-sm leading-relaxed text-slate-600 transition hover:bg-slate-50">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold text-white shadow-card transition ${GRADIENTS[i % GRADIENTS.length]}`}>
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
                tone={4}
                icon={<Layers className="h-5 w-5" />}
                title="Curriculum"
                sub={`${course.completed_episodes} of ${course.total_episodes} episodes completed`}
              />
              {course.chapters.length > 1 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const next: Record<string, boolean> = {};
                    course.chapters.forEach((c) => {
                      next[c.id] = !allOpen;
                    });
                    setOpen(next);
                  }}>
                  {allOpen ? 'Collapse all' : 'Expand all'}
                </Button>
              )}
            </div>

            {course.chapters.length === 0 ? (
              <EmptyState
                title="No chapters published yet"
                body="Your instructor has not published any chapters for this course. Check back soon - new lessons will appear here."
                illustration={
                  <Float>
                    <CoursesArt className="w-full" />
                  </Float>
                }
              />
            ) : (
              <div className="space-y-3">
                {course.chapters.map((ch, ci) => {
                  const isOpen = !!open[ch.id];
                  const chapterDone =
                    ch.episodes.length > 0 &&
                    ch.completed_episodes >= ch.episodes.length;
                  const chapterPct = ch.episodes.length
                    ? (ch.completed_episodes / ch.episodes.length) * 100
                    : 0;
                  return (
                    <FadeIn key={ch.id} delay={Math.min(ci * 0.05, 0.3)}>
                      <Card className="overflow-hidden !p-0 transition hover:shadow-lift">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-label={`${isOpen ? 'Collapse' : 'Expand'} chapter ${ch.chapter_number}: ${ch.title}`}
                          onClick={() => setOpen({ ...open, [ch.id]: !isOpen })}
                          className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-brand-50/50 sm:gap-4 sm:p-5">
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold text-white shadow-card transition ${
                              chapterDone
                                ? 'bg-green-gradient'
                                : GRADIENTS[ci % GRADIENTS.length]
                            }`}>
                            {chapterDone ? (
                              <Check className="h-5 w-5" strokeWidth={3} />
                            ) : (
                              ch.chapter_number
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-display text-[15px] font-bold text-slate-900 sm:text-base">
                              {ch.title}
                            </span>
                            <span className="mt-0.5 block truncate text-[13px] text-slate-500">
                              {ch.completed_episodes}/{ch.episodes.length}{' '}
                              completed
                              {ch.description ? ` · ${ch.description}` : ''}
                            </span>
                            <ProgressBar
                              value={chapterPct}
                              height="h-1.5"
                              className="mt-2.5 w-full max-w-56"
                            />
                          </span>
                          <Badge
                            tone={
                              chapterDone
                                ? 'green'
                                : CHIP_TONES[ci % CHIP_TONES.length]
                            }>
                            {ch.completed_episodes}/{ch.episodes.length}
                          </Badge>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-brand-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{
                                duration: 0.32,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="overflow-hidden">
                              <div className="border-t border-line bg-slate-50/60">
                                {ch.episodes.length === 0 ? (
                                  <p className="px-5 py-4 text-sm text-slate-500">
                                    No episodes in this chapter yet.
                                  </p>
                                ) : (
                                  ch.episodes.map((ep, ei) => (
                                    <Link
                                      key={ep.id}
                                      href={`/watch/${ep.id}`}
                                      className="group flex items-center gap-3 border-b border-slate-100 bg-white px-4 py-3.5 transition last:border-0 hover:bg-brand-50/60 sm:px-5">
                                      <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-card transition ${
                                          ep.is_completed
                                            ? 'bg-green-gradient'
                                            : GRADIENTS[
                                                (ci + ei) % GRADIENTS.length
                                              ]
                                        }`}>
                                        {ep.is_completed ? (
                                          <Check
                                            className="h-4 w-4"
                                            strokeWidth={3}
                                          />
                                        ) : (
                                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                                        )}
                                      </span>
                                      <span className="min-w-0 flex-1 transition group-hover:translate-x-0.5">
                                        <span
                                          className={`block truncate text-sm font-semibold ${
                                            ep.is_completed
                                              ? 'text-slate-500'
                                              : 'text-slate-900'
                                          }`}>
                                          {ep.episode_number}. {ep.title}
                                        </span>
                                        <span
                                          className={`mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold ${ep.is_completed ? 'text-emerald-600' : 'text-slate-500'}`}>
                                          {ep.is_completed
                                            ? 'Completed'
                                            : 'Not watched yet'}
                                          {ep.duration_seconds > 0 && (
                                            <span className="inline-flex items-center gap-1 tabular-nums text-slate-400 sm:hidden">
                                              <Clock className="h-3 w-3" />{' '}
                                              {fmtDuration(ep.duration_seconds)}
                                            </span>
                                          )}
                                        </span>
                                      </span>
                                      {ep.is_preview && (
                                        <Badge tone="blue">
                                          <Eye className="h-3 w-3" /> Preview
                                        </Badge>
                                      )}
                                      <span className="hidden shrink-0 items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-700 ring-1 ring-inset ring-orange-200 sm:inline-flex">
                                        <Clock className="h-3.5 w-3.5" />
                                        {fmtDuration(ep.duration_seconds)}
                                      </span>
                                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                                    </Link>
                                  ))
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </Card>
                    </FadeIn>
                  );
                })}
              </div>
            )}
          </FadeIn>
        </div>

        {/* ---------- Sticky rail ---------- */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto lg:pr-1">
          <FadeIn delay={0.08}>
            <Card className="ring-gradient relative overflow-hidden p-6">
              <div
                aria-hidden
                className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5"
              />
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                    Your progress
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
                    {Math.round(progress)}%{' '}
                    <span className="text-sm font-bold text-slate-500">
                      complete
                    </span>
                  </p>
                </div>
                <ProgressRing value={progress} size={72} />
              </div>
              <ProgressBar value={progress} className="mt-4" />
              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl bg-teal-50 px-3 py-3 ring-1 ring-inset ring-teal-200 transition hover:-translate-y-0.5">
                  <p className="font-display text-lg font-extrabold text-teal-800">
                    {course.completed_episodes}
                  </p>
                  <p className="text-xs font-semibold text-teal-700">
                    Completed
                  </p>
                </div>
                <div className="rounded-2xl bg-orange-50 px-3 py-3 ring-1 ring-inset ring-orange-200 transition hover:-translate-y-0.5">
                  <p className="font-display text-lg font-extrabold text-orange-800">
                    {Math.max(
                      0,
                      course.total_episodes - course.completed_episodes,
                    )}
                  </p>
                  <p className="text-xs font-semibold text-orange-700">
                    Remaining
                  </p>
                </div>
              </div>
              {stats.next && !allDone && (
                <p className="bg-rainbow-soft mt-4 rounded-2xl px-4 py-3 text-sm text-slate-700 ring-1 ring-inset ring-brand-200">
                  <span className="font-bold text-slate-900">Up next:</span>{' '}
                  {stats.next.title}
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Episode {stats.next.episode_number} ·{' '}
                    {fmtDuration(stats.next.duration_seconds)}
                  </span>
                </p>
              )}
              {continueEpisode ? (
                <ButtonLink
                  href={`/watch/${continueEpisode.id}`}
                  size="lg"
                  className="mt-5 w-full transition hover:-translate-y-0.5 active:scale-[0.98]">
                  <Play className="h-5 w-5 fill-current" />
                  {allDone
                    ? 'Watch again'
                    : progress > 0
                      ? 'Continue learning'
                      : 'Start course'}
                </ButtonLink>
              ) : (
                <p className="mt-5 text-center text-sm text-slate-500">
                  Lessons will appear here once published.
                </p>
              )}
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500">
                <User className="h-3.5 w-3.5" /> Taught by{' '}
                {course.instructor_name || 'Orynez Faculty'}
              </p>
            </Card>
          </FadeIn>

          {/* Assessments */}
          <FadeIn delay={0.14}>
            <Card className="card-hover overflow-hidden p-6 hover:shadow-lift">
              <SectionTitle
                tone={3}
                icon={<ClipboardList className="h-5 w-5" />}
                title="Assessments"
                sub={
                  course.assessments.length
                    ? 'Test what you have learned'
                    : undefined
                }
              />
              <Float slow className="mt-2">
                <QuizArt className="mx-auto w-full max-w-[180px]" />
              </Float>
              {course.assessments.length === 0 ? (
                <p className="mt-1 text-center text-sm leading-relaxed text-slate-500">
                  No assessments for this course yet. When your instructor
                  publishes one, it will appear here.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {course.assessments.map((a) => {
                    const isLocked = Boolean(a.locked);
                    const isPassed = Boolean(a.passed);
                    return (
                      <Link
                        key={a.id}
                        href={`/quiz/${a.id}`}
                        className={`card-hover group block rounded-2xl border p-4 transition hover:shadow-lift ${
                          isPassed
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : isLocked
                              ? 'border-slate-200 bg-slate-50/80'
                              : 'border-violet-200 bg-white'
                        }`}>
                        <div className="flex items-start justify-between gap-3">
                          <p className="min-w-0 font-display text-[15px] font-bold text-slate-900">
                            {a.title}
                          </p>
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-card ${
                              isPassed
                                ? 'bg-emerald-600'
                                : isLocked
                                  ? 'bg-slate-400'
                                  : 'bg-brand-gradient'
                            }`}>
                            {isPassed ? (
                              <Check className="h-4 w-4" strokeWidth={3} />
                            ) : isLocked ? (
                              <Lock className="h-4 w-4" />
                            ) : (
                              <ClipboardList className="h-4 w-4" />
                            )}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Badge tone={isPassed ? 'green' : isLocked ? 'slate' : 'violet'}>
                            {isPassed
                              ? 'Passed'
                              : isLocked
                                ? `Unlocks at ${a.required_progress_percent ?? 100}%`
                                : `Pass at ${a.passing_percent}%`}
                          </Badge>
                          {a.time_limit_minutes ? (
                            <Badge tone="orange">
                              <Timer className="h-3 w-3" /> {a.time_limit_minutes}{' '}
                              min
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-700">
                          {isPassed
                            ? 'View result'
                            : isLocked
                              ? `Complete lessons to unlock (${Math.round(a.course_progress_percent ?? progress)}%)`
                              : 'Start final assessment'}
                          <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </Card>
          </FadeIn>

          {/* Certificate */}
          <FadeIn delay={0.2}>
            <Card className="card-hover relative overflow-hidden p-6 hover:shadow-lift">
              <div
                aria-hidden
                className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5"
              />
              {certificateId && <ConfettiBurst />}
              <SectionTitle
                tone={5}
                icon={<Award className="h-5 w-5" />}
                title="Certificate"
              />
              {course.certificate_enabled ? (
                <>
                  <Float className="relative mt-2">
                    {certificateId ? (
                      <TrophyArt className="mx-auto w-full max-w-[200px]" />
                    ) : certEligible ? (
                      <CertificateArt className="mx-auto w-full max-w-[200px]" />
                    ) : (
                      <EmptyCertArt className="mx-auto w-full max-w-[200px]" />
                    )}
                  </Float>
                  <p className="text-center text-sm leading-relaxed text-slate-600">
                    {certificateId
                      ? 'Your certificate has been issued. Congratulations on the achievement!'
                      : certEligible
                        ? 'Congratulations — you completed the course and passed the final assessment! Claim your certificate below.'
                        : progress >= certThreshold && !allAssessmentsPassed
                          ? 'All lessons complete! Pass the final assessment above to unlock your Orynez Learn certificate.'
                          : hasAssessments
                            ? `Complete ${certThreshold}% of this course and pass the final assessment to earn your certificate.`
                            : `Complete ${certThreshold}% of this course to earn your Orynez Learn certificate.`}
                  </p>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">
                        Progress to certificate
                      </span>
                      <span
                        className={
                          certEligible ? 'text-emerald-600' : 'text-brand-700'
                        }>
                        {Math.round(progress)}% / {certThreshold}%
                      </span>
                    </div>
                    <ProgressBar value={certProgress} className="mt-2" />
                    {!certEligible && !certificateId && (
                      <p className="mt-2 text-xs text-slate-500">
                        {certRemaining} percentage point
                        {certRemaining === 1 ? '' : 's'} to go - keep learning.
                      </p>
                    )}
                  </div>

                  {certificateId ? (
                    <div className="mt-5 space-y-3">
                      <p className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-center text-sm font-bold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                        <Trophy className="h-4 w-4 shrink-0" />
                        Certificate ID:{' '}
                        <span className="break-all">{certificateId}</span>
                      </p>
                      <ButtonLink
                        href="/certificates"
                        size="lg"
                        className="w-full transition hover:-translate-y-0.5 active:scale-[0.98]">
                        <Award className="h-5 w-5" /> View my certificates
                      </ButtonLink>
                    </div>
                  ) : (
                    <Button
                      size="lg"
                      className="mt-5 w-full"
                      loading={issuing}
                      onClick={requestCertificate}>
                      <Award className="h-5 w-5" /> Get my certificate
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <Float slow>
                    <EmptyCertArt className="mx-auto mt-2 w-full max-w-[200px] opacity-90" />
                  </Float>
                  <p className="text-center text-sm leading-relaxed text-slate-500">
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
