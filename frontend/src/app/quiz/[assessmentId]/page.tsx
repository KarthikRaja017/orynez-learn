'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Flag,
  HelpCircle,
  History,
  Lock,
  Play,
  RotateCcw,
  Send,
  Target,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Shell } from '@/components/layout';
import {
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
  ConfettiBurst,
  Float,
  QuizArt,
  SuccessArt,
  TrophyArt,
} from '@/components/illustrations';
import { useToast } from '@/components/toast';

type Option = { id: string; option_text: string };
type Question = {
  id: string;
  question_text: string;
  points: number;
  options: Option[];
};
type Attempt = {
  id: string;
  attempt_number: number;
  score_percent: number;
  passed: boolean;
};
type Quiz = {
  title: string;
  description?: string | null;
  course_id: string;
  passing_percent: number;
  time_limit_minutes?: number | null;
  max_attempts?: number | null;
  locked?: boolean;
  course_progress_percent?: number;
  required_progress_percent?: number;
  attempts?: Attempt[];
  questions: Question[];
};
type Result = {
  passed: boolean;
  score_percent: number;
  earned_points: number;
  total_points: number;
  attempt_number: number;
  certificate?: { certificate_id?: string } | null;
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function formatTimer(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/* Rotating colorful palette - option letters, meta tiles, checks */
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
  'bg-violet-50 ring-violet-200 text-violet-900',
  'bg-sky-50 ring-sky-200 text-sky-900',
  'bg-teal-50 ring-teal-200 text-teal-900',
  'bg-orange-50 ring-orange-200 text-orange-900',
  'bg-pink-50 ring-pink-200 text-pink-900',
  'bg-emerald-50 ring-emerald-200 text-emerald-900',
];

function MetaTile({
  icon,
  label,
  value,
  tone = 0,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone?: number;
}) {
  return (
    <div
      className={`rounded-2xl px-4 py-3.5 ring-1 ring-inset transition hover:-translate-y-0.5 hover:shadow-card ${SOFT_TILES[tone % SOFT_TILES.length]}`}>
      <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide opacity-70">
        {icon} {label}
      </p>
      <p className="mt-1 font-display text-lg font-extrabold leading-none">
        {value}
      </p>
    </div>
  );
}

function AttemptHistory({
  attempts,
  maxAttempts,
}: {
  attempts: Attempt[];
  maxAttempts?: number | null;
}) {
  return (
    <div>
      <h2 className="flex flex-wrap items-center gap-2 font-display text-base font-bold text-slate-900">
        <span className="bg-blue-gradient rounded-xl p-1.5 text-white">
          <History className="h-4 w-4" />
        </span>
        Attempt history
        {maxAttempts ? (
          <span className="text-sm font-semibold text-slate-500">
            · {attempts.length} of {maxAttempts} used
          </span>
        ) : null}
      </h2>
      {attempts.length === 0 ? (
        <p className="mt-2.5 text-sm text-slate-500">
          No attempts yet - your scores will be recorded here after you submit.
        </p>
      ) : (
        <ul className="mt-3.5 flex flex-wrap gap-2">
          {attempts.map((a) => (
            <li
              key={a.id}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-bold ring-1 ring-inset transition hover:-translate-y-0.5 ${
                a.passed
                  ? 'bg-emerald-50 text-emerald-800 ring-emerald-300'
                  : 'bg-rose-50 text-rose-800 ring-rose-300'
              }`}>
              {a.passed ? (
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              Attempt {a.attempt_number}: {Math.round(a.score_percent)}% ·{' '}
              {a.passed ? 'Passed' : 'Not passed'}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function QuizPage() {
  const params = useParams();
  const assessmentId = String(params.assessmentId ?? '');
  const toast = useToast();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [current, setCurrent] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const autoSubmittedRef = useRef(false);

  const load = useCallback(async () => {
    try {
      const d = (await api(`/api/student/assessments/${assessmentId}`)) as Quiz;
      setQuiz(d);
      setError('');
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Could not load this assessment.',
      );
    }
  }, [assessmentId]);

  useEffect(() => {
    const t = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const answeredCount = useMemo(
    () => (quiz ? quiz.questions.filter((q) => answers[q.id]).length : 0),
    [quiz, answers],
  );

  const submit = useCallback(
    async (isAutoSubmit = false) => {
      if (!quiz) return;
      if (!isAutoSubmit) {
        const firstUnanswered = quiz.questions.findIndex((q) => !answers[q.id]);
        if (firstUnanswered !== -1) {
          setCurrent(firstUnanswered);
          toast.error(
            'A few questions are still unanswered',
            `You have answered ${answeredCount} of ${quiz.questions.length}. We have taken you to the first unanswered question.`,
          );
          return;
        }
      }
      setSubmitting(true);
      try {
        const r = (await api(`/api/student/assessments/${assessmentId}/attempt`, {
          method: 'POST',
          body: JSON.stringify({
            answers: Object.entries(answers).map(
              ([question_id, selected_option_id]) => ({
                question_id,
                selected_option_id,
              }),
            ),
          }),
        })) as Result;
        setResult(r);
        setSecondsLeft(null);
        setPhase('result');
        if (isAutoSubmit) {
          toast.info(
            'Time is up',
            `Your assessment was submitted automatically (${Math.round(r.score_percent)}%).`,
          );
        } else if (r.passed) {
          toast.success(
            r.certificate?.certificate_id
              ? 'Passed — Certificate issued!'
              : 'Assessment passed',
            r.certificate?.certificate_id
              ? `You scored ${Math.round(r.score_percent)}%! Your verified certificate is ready.`
              : `You scored ${Math.round(r.score_percent)}%. Well done!`,
          );
        } else {
          toast.info(
            'Attempt recorded',
            `You scored ${Math.round(r.score_percent)}%. Review the course and try again.`,
          );
        }
        // Refresh attempt history with the new attempt (same GET endpoint).
        load();
      } catch (e) {
        toast.error(
          'Submission failed',
          e instanceof Error ? e.message : 'Please try again.',
        );
      } finally {
        setSubmitting(false);
      }
    },
    [quiz, answers, answeredCount, assessmentId, load, toast],
  );

  // Live countdown timer while taking the quiz.
  useEffect(() => {
    if (phase !== 'quiz' || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      if (!autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        const t = window.setTimeout(() => {
          void submit(true);
        }, 0);
        return () => window.clearTimeout(t);
      }
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, secondsLeft, submit]);

  function startQuiz() {
    autoSubmittedRef.current = false;
    setResult(null);
    setAnswers({});
    setCurrent(0);
    setSecondsLeft(
      quiz?.time_limit_minutes && quiz.time_limit_minutes > 0
        ? quiz.time_limit_minutes * 60
        : null,
    );
    setPhase('quiz');
  }

  function retry() {
    startQuiz();
  }

  if (error) {
    return (
      <Shell>
        <Breadcrumbs
          items={[
            { label: 'My Courses', href: '/my-courses' },
            { label: 'Assessment' },
          ]}
        />
        <ErrorState message={error} onRetry={load} />
      </Shell>
    );
  }

  if (!quiz) {
    return (
      <Shell>
        <div
          aria-busy="true"
          aria-label="Loading assessment"
          className="mx-auto max-w-5xl">
          <Skeleton className="mb-4 h-5 w-72" />
          <Skeleton className="h-72 w-full !rounded-2xl" />
          <Skeleton className="mt-6 h-64 w-full !rounded-2xl" />
        </div>
      </Shell>
    );
  }

  const attempts = quiz.attempts ?? [];
  const attemptsExhausted = Boolean(
    quiz.max_attempts && attempts.length >= quiz.max_attempts,
  );
  const totalPoints = quiz.questions.reduce(
    (sum, q) => sum + (q.points || 0),
    0,
  );
  const question = quiz.questions[current];
  const isLast = current === quiz.questions.length - 1;

  return (
    <Shell>
      <div className="mx-auto max-w-5xl">
        <Breadcrumbs
          items={[
            { label: 'My Courses', href: '/my-courses' },
            { label: 'Course', href: `/learn/${quiz.course_id}` },
            { label: quiz.title },
          ]}
        />

        {/* ---------- Intro header ---------- */}
        <FadeIn>
          <section className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <div aria-hidden className="bg-rainbow-soft absolute inset-0" />
            <div
              aria-hidden
              className="bg-dotgrid absolute inset-0 opacity-60"
            />
            <div
              aria-hidden
              className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5"
            />
            <div
              aria-hidden
              className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-pink-300/30 blur-3xl"
            />
            <div
              aria-hidden
              className="absolute -bottom-20 left-1/4 h-52 w-52 rounded-full bg-sky-300/30 blur-3xl"
            />
            <div className="relative p-5 sm:p-6">
              <div className="min-w-0">
                <span className="bg-rainbow-gradient inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-glow">
                  <ClipboardList className="h-3.5 w-3.5" /> Assessment
                </span>
                <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-3xl">
                  {quiz.title}
                </h1>
                {quiz.description && (
                  <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-slate-600">
                    {quiz.description}
                  </p>
                )}
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <MetaTile
                    tone={0}
                    icon={<HelpCircle className="h-4 w-4" />}
                    label="Questions"
                    value={String(quiz.questions.length)}
                  />
                  <MetaTile
                    tone={4}
                    icon={<Target className="h-4 w-4" />}
                    label="Pass mark"
                    value={`${quiz.passing_percent}%`}
                  />
                  <MetaTile
                    tone={3}
                    icon={<Timer className="h-4 w-4" />}
                    label="Time limit"
                    value={
                      quiz.time_limit_minutes
                        ? `${quiz.time_limit_minutes} min`
                        : 'No limit'
                    }
                  />
                  <MetaTile
                    tone={2}
                    icon={<RotateCcw className="h-4 w-4" />}
                    label="Attempts"
                    value={
                      quiz.max_attempts
                        ? `${attempts.length}/${quiz.max_attempts}`
                        : 'Unlimited'
                    }
                  />
                </div>
              </div>
            </div>
          </section>
        </FadeIn>

        {quiz.locked ? (
          <FadeIn delay={0.08} className="mt-6">
            <Card className="p-8 text-center md:p-10">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-brand-700">
                <Lock className="h-8 w-8" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold text-[#14102e]">
                Complete the course to unlock
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                Finish{' '}
                <span className="font-bold text-slate-900">
                  {quiz.required_progress_percent ?? 100}%
                </span>{' '}
                of all course lessons to unlock this final assessment. Once you
                pass ({quiz.passing_percent}%+), your Orynez Learn certificate
                will be issued automatically.
              </p>
              <div className="mx-auto mt-6 max-w-sm">
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-500">Your progress</span>
                  <span className="lms-tabular text-brand-700">
                    {Math.round(quiz.course_progress_percent ?? 0)}% /{' '}
                    {quiz.required_progress_percent ?? 100}%
                  </span>
                </div>
                <ProgressBar value={quiz.course_progress_percent ?? 0} />
              </div>
              <div className="mt-7">
                <ButtonLink href={`/learn/${quiz.course_id}`} size="lg">
                  <ArrowLeft className="h-4 w-4" /> Continue learning
                </ButtonLink>
              </div>
            </Card>
          </FadeIn>
        ) : quiz.questions.length === 0 ? (
          <FadeIn delay={0.08} className="mt-6">
            <EmptyState
              title="No questions published yet"
              body="Your instructor has not added questions to this assessment yet. Check back soon, or continue with the course lessons."
              illustration={
                <Float>
                  <QuizArt className="w-full" />
                </Float>
              }
              action={
                <ButtonLink href={`/learn/${quiz.course_id}`}>
                  <ArrowLeft className="h-4 w-4" /> Back to course
                </ButtonLink>
              }
            />
          </FadeIn>
        ) : phase === 'intro' ? (
          <FadeIn delay={0.08} className="mt-6">
            <Card className="card-hover relative overflow-hidden p-5 hover:shadow-lift md:p-6">
              <div
                aria-hidden
                className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5"
              />
              <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                <span className="bg-violet-gradient rounded-2xl p-2 text-white shadow-card">
                  <Flag className="h-5 w-5" />
                </span>
                Before you begin
              </h2>
              <Stagger className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600">
                <StaggerItem>
                  <p className="flex gap-2.5 rounded-2xl bg-violet-50 p-3.5 ring-1 ring-inset ring-violet-200">
                    <span className="bg-violet-gradient mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {quiz.questions.length} question
                    {quiz.questions.length === 1 ? '' : 's'} worth {totalPoints}{' '}
                    point
                    {totalPoints === 1 ? '' : 's'} in total. Answer every
                    question to submit.
                  </p>
                </StaggerItem>
                <StaggerItem>
                  <p className="flex gap-2.5 rounded-2xl bg-pink-50 p-3.5 ring-1 ring-inset ring-pink-200">
                    <span className="bg-pink-gradient mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    You need {quiz.passing_percent}% or higher to pass
                    {quiz.time_limit_minutes
                      ? `, with a suggested time of ${quiz.time_limit_minutes} minutes`
                      : ''}
                    .
                  </p>
                </StaggerItem>
                <StaggerItem>
                  <p className="flex gap-2.5 rounded-2xl bg-teal-50 p-3.5 ring-1 ring-inset ring-teal-200">
                    <span className="bg-teal-gradient mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span>
                      You can move back and forth and change answers before
                      submitting.
                      {quiz.max_attempts
                        ? ` This assessment allows up to ${quiz.max_attempts} attempt${quiz.max_attempts === 1 ? '' : 's'}.`
                        : ''}
                    </span>
                  </p>
                </StaggerItem>
              </Stagger>

              <div className="mt-6 border-t border-line pt-5">
                <AttemptHistory
                  attempts={attempts}
                  maxAttempts={quiz.max_attempts}
                />
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {attemptsExhausted ? (
                  <p className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 ring-1 ring-inset ring-rose-200">
                    <XCircle className="h-4 w-4 shrink-0" />
                    Maximum attempts ({quiz.max_attempts}) reached
                  </p>
                ) : (
                  <Button size="lg" onClick={startQuiz}>
                    <Play className="h-5 w-5 fill-current" />
                    {attempts.length > 0
                      ? 'Start new attempt'
                      : 'Start assessment'}
                  </Button>
                )}
                <ButtonLink
                  href={`/learn/${quiz.course_id}`}
                  variant="secondary"
                  size="lg"
                  className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                  <ChevronLeft className="h-5 w-5" /> Back to course
                </ButtonLink>
              </div>
            </Card>
          </FadeIn>
        ) : phase === 'result' && result ? (
          <FadeIn delay={0.05} className="mt-6">
            <Card className="ring-gradient relative overflow-hidden p-5 md:p-6">
              <div aria-hidden className="bg-rainbow-soft absolute inset-0" />
              {result.passed && <ConfettiBurst />}
              <div className="relative flex flex-col items-center text-center">
                <Float>
                  {result.passed ? (
                    <TrophyArt className="w-full max-w-[190px]" />
                  ) : (
                    <QuizArt className="w-full max-w-[190px]" />
                  )}
                </Float>
                <motion.p
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 18,
                    delay: 0.15,
                  }}
                  className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide ring-1 ring-inset ${
                    result.passed
                      ? 'bg-emerald-100 text-emerald-800 ring-emerald-300'
                      : 'bg-rose-100 text-rose-800 ring-rose-300'
                  }`}>
                  {result.passed ? (
                    <Trophy className="h-3.5 w-3.5" />
                  ) : (
                    <Flag className="h-3.5 w-3.5" />
                  )}
                  {result.passed ? 'Passed' : 'Not passed yet'} · Attempt{' '}
                  {result.attempt_number}
                </motion.p>
                <h2 className="mt-4 font-display text-3xl font-extrabold text-slate-900">
                  {result.passed
                    ? 'Excellent work!'
                    : 'Keep going - you are close.'}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                  {result.passed
                    ? `You cleared the ${quiz.passing_percent}% pass mark. Your result is saved to your attempt history.`
                    : `The pass mark is ${quiz.passing_percent}%. Revisit the lessons, then take another attempt when you are ready.`}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-6">
                  <div className="rounded-full bg-white p-2 shadow-card ring-1 ring-line">
                    <ProgressRing
                      value={result.score_percent}
                      size={132}
                      label="score"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-left">
                    <MetaTile
                      tone={0}
                      icon={<Target className="h-4 w-4" />}
                      label="Points"
                      value={`${result.earned_points}/${result.total_points}`}
                    />
                    <MetaTile
                      tone={4}
                      icon={<Flag className="h-4 w-4" />}
                      label="Pass mark"
                      value={`${quiz.passing_percent}%`}
                    />
                    <MetaTile
                      tone={1}
                      icon={<RotateCcw className="h-4 w-4" />}
                      label="Attempt"
                      value={`#${result.attempt_number}`}
                    />
                    <MetaTile
                      tone={result.passed ? 5 : 3}
                      icon={<ClipboardList className="h-4 w-4" />}
                      label="Result"
                      value={result.passed ? 'Passed' : 'Retry'}
                    />
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  {result.passed && result.certificate?.certificate_id && (
                    <ButtonLink href="/certificates" size="lg">
                      <Award className="h-5 w-5" /> View certificate
                    </ButtonLink>
                  )}
                  {attemptsExhausted ? (
                    <p className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 ring-1 ring-inset ring-rose-200">
                      <XCircle className="h-4 w-4 shrink-0" />
                      No attempts remaining
                    </p>
                  ) : !result.passed ? (
                    <Button size="lg" onClick={retry}>
                      <RotateCcw className="h-5 w-5" /> Try again
                    </Button>
                  ) : null}
                  <ButtonLink
                    href={`/learn/${quiz.course_id}`}
                    variant="secondary"
                    size="lg"
                    className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                    <ArrowLeft className="h-5 w-5" /> Back to course
                  </ButtonLink>
                </div>
              </div>

              <div className="relative mt-8 border-t border-line pt-6">
                <AttemptHistory
                  attempts={attempts}
                  maxAttempts={quiz.max_attempts}
                />
              </div>
            </Card>
            {result.passed && (
              <p className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-slate-600">
                <SuccessArt className="h-8 w-12" />
                Progress saved - head back to the course to continue learning.
              </p>
            )}
          </FadeIn>
        ) : (
          /* ---------- Question player ---------- */
          <FadeIn delay={0.05} className="mt-6">
            <Card className="relative overflow-hidden !p-0">
              <div
                aria-hidden
                className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5"
              />
              {/* Progress header */}
              <div className="border-b border-line bg-slate-50/70 p-5 pb-4 pt-6 md:px-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display text-sm font-bold text-slate-900">
                    Question {current + 1}{' '}
                    <span className="font-semibold text-slate-500">
                      of {quiz.questions.length}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {secondsLeft !== null && (
                      <span
                        role="timer"
                        aria-live="polite"
                        className={`lms-tabular inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-extrabold ring-1 ring-inset ${
                          secondsLeft <= 60
                            ? 'animate-pulse bg-rose-50 text-rose-700 ring-rose-300'
                            : secondsLeft <= 300
                              ? 'bg-amber-50 text-amber-800 ring-amber-300'
                              : 'bg-violet-50 text-brand-700 ring-violet-200'
                        }`}>
                        <Timer className="h-3.5 w-3.5" />
                        {formatTimer(secondsLeft)} left
                      </span>
                    )}
                    <Badge
                      tone={
                        answeredCount === quiz.questions.length
                          ? 'green'
                          : 'violet'
                      }>
                      {answeredCount}/{quiz.questions.length} answered
                    </Badge>
                  </div>
                </div>
                <ProgressBar
                  value={
                    quiz.questions.length
                      ? (answeredCount / quiz.questions.length) * 100
                      : 0
                  }
                  className="mt-3"
                />
                {/* Question navigator */}
                <nav
                  aria-label="Question navigator"
                  className="mt-4 flex flex-wrap gap-1.5">
                  {quiz.questions.map((q, i) => {
                    const answered = !!answers[q.id];
                    const isCurrent = i === current;
                    return (
                      <motion.button
                        key={q.id}
                        type="button"
                        whileHover={{ scale: 1.1, y: -1 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{
                          type: 'spring',
                          stiffness: 400,
                          damping: 20,
                        }}
                        onClick={() => setCurrent(i)}
                        aria-label={`Go to question ${i + 1}${answered ? ' (answered)' : ''}`}
                        aria-current={isCurrent ? 'true' : undefined}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl text-[13px] font-extrabold transition-shadow ${
                          isCurrent
                            ? 'bg-rainbow-gradient text-white shadow-glow'
                            : answered
                              ? 'bg-green-gradient text-white shadow-card'
                              : 'bg-white text-slate-600 ring-1 ring-inset ring-line hover:text-brand-700 hover:ring-brand-300'
                        }`}>
                        {answered && !isCurrent ? (
                          <Check className="h-4 w-4" strokeWidth={3} />
                        ) : (
                          i + 1
                        )}
                      </motion.button>
                    );
                  })}
                </nav>
              </div>

              {/* Question body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0, x: 32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -32 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="p-5 md:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="min-w-0 whitespace-pre-line font-display text-xl font-bold leading-snug text-slate-900 md:text-2xl">
                      <span
                        className={`mr-2.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl align-middle text-sm font-extrabold text-white shadow-card ${GRADIENTS[current % GRADIENTS.length]}`}>
                        {current + 1}
                      </span>
                      {question.question_text}
                    </h2>
                    <span className="shrink-0 rounded-full bg-orange-100 px-3 py-1.5 text-xs font-extrabold text-orange-800 ring-1 ring-inset ring-orange-300">
                      {question.points} pt{question.points === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label={`Options for question ${current + 1}`}
                    className="mt-6 space-y-3">
                    {question.options.map((o, oi) => {
                      const selected = answers[question.id] === o.id;
                      return (
                        <motion.button
                          key={o.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            scale: selected ? 1.012 : 1,
                          }}
                          transition={{
                            opacity: { duration: 0.3, delay: oi * 0.05 },
                            y: { duration: 0.3, delay: oi * 0.05 },
                            scale: {
                              type: 'spring',
                              stiffness: 380,
                              damping: 20,
                            },
                          }}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() =>
                            setAnswers({ ...answers, [question.id]: o.id })
                          }
                          className={`group flex w-full items-center gap-3.5 rounded-2xl p-4 text-left transition-shadow duration-200 ${
                            selected
                              ? 'bg-rainbow-soft shadow-lift ring-2 ring-fuchsia-400'
                              : 'bg-white ring-1 ring-inset ring-line hover:shadow-card hover:ring-brand-300'
                          }`}>
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold text-white shadow-card transition duration-200 ${
                              GRADIENTS[oi % GRADIENTS.length]
                            } ${selected ? 'scale-110' : ''}`}>
                            {LETTERS[oi] ?? oi + 1}
                          </span>
                          <span
                            className={`min-w-0 flex-1 text-[15px] leading-relaxed ${
                              selected
                                ? 'font-bold text-slate-900'
                                : 'font-medium text-slate-700'
                            }`}>
                            {o.option_text}
                          </span>
                          <span
                            aria-hidden
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${
                              selected
                                ? 'bg-green-gradient text-white shadow-card'
                                : 'bg-white ring-2 ring-inset ring-slate-300 group-hover:ring-brand-400'
                            }`}>
                            {selected && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{
                                  type: 'spring',
                                  stiffness: 500,
                                  damping: 16,
                                }}
                                className="flex">
                                <Check
                                  className="h-3.5 w-3.5"
                                  strokeWidth={3.5}
                                />
                              </motion.span>
                            )}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Footer controls */}
              <div className="flex flex-wrap items-center gap-3 border-t border-line bg-slate-50/70 p-5 md:px-7">
                <Button
                  variant="secondary"
                  disabled={current === 0}
                  onClick={() => setCurrent((c) => Math.max(0, c - 1))}>
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                <p className="order-first w-full text-center text-[13px] font-semibold text-slate-500 sm:order-none sm:w-auto sm:flex-1">
                  {answeredCount === quiz.questions.length
                    ? 'All questions answered - ready to submit.'
                    : `${quiz.questions.length - answeredCount} question${quiz.questions.length - answeredCount === 1 ? '' : 's'} left to answer.`}
                </p>
                {!isLast && (
                  <Button
                    variant="secondary"
                    onClick={() =>
                      setCurrent((c) =>
                        Math.min(quiz.questions.length - 1, c + 1),
                      )
                    }>
                    Next <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  size="lg"
                  loading={submitting}
                  onClick={() => void submit(false)}
                  className={isLast ? '' : 'sm:ml-0'}>
                  <Send className="h-4 w-4" />
                  Submit ({answeredCount}/{quiz.questions.length})
                </Button>
              </div>
            </Card>

            <div className="mt-6">
              <Card className="card-hover p-6 hover:shadow-lift">
                <AttemptHistory
                  attempts={attempts}
                  maxAttempts={quiz.max_attempts}
                />
                <p className="mt-4 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                  Need to revise first?{' '}
                  <ButtonLink
                    href={`/learn/${quiz.course_id}`}
                    variant="ghost"
                    size="sm"
                    className="!px-1.5">
                    Back to course
                  </ButtonLink>
                </p>
              </Card>
            </div>
          </FadeIn>
        )}
      </div>
    </Shell>
  );
}
