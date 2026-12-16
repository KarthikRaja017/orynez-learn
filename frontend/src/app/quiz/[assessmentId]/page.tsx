"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, ClipboardList,
  Flag, HelpCircle, History, Play, RotateCcw, Send, Target, Timer, Trophy, XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { Shell } from "@/components/layout";
import {
  Badge, Breadcrumbs, Button, ButtonLink, Card, EmptyState, ErrorState, FadeIn,
  ProgressBar, ProgressRing, Skeleton,
} from "@/components/ui";
import { OrbitDecor, QuizArt, SuccessArt, TrophyArt } from "@/components/illustrations";
import { useToast } from "@/components/toast";

type Option = { id: string; option_text: string };
type Question = { id: string; question_text: string; points: number; options: Option[] };
type Attempt = { id: string; attempt_number: number; score_percent: number; passed: boolean };
type Quiz = {
  title: string;
  description?: string | null;
  course_id: string;
  passing_percent: number;
  time_limit_minutes?: number | null;
  max_attempts?: number | null;
  attempts?: Attempt[];
  questions: Question[];
};
type Result = {
  passed: boolean;
  score_percent: number;
  earned_points: number;
  total_points: number;
  attempt_number: number;
};

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function MetaTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.04] px-4 py-3.5 ring-1 ring-inset ring-white/[0.07]">
      <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-slate-400">
        <span className="text-brand-300">{icon}</span> {label}
      </p>
      <p className="mt-1 font-display text-lg font-extrabold leading-none text-white">{value}</p>
    </div>
  );
}

function AttemptHistory({ attempts, maxAttempts }: { attempts: Attempt[]; maxAttempts?: number | null }) {
  return (
    <div>
      <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
        <History className="h-5 w-5 text-brand-300" /> Attempt history
        {maxAttempts ? (
          <span className="text-sm font-semibold text-slate-400">
            · {attempts.length} of {maxAttempts} used
          </span>
        ) : null}
      </h2>
      {attempts.length === 0 ? (
        <p className="mt-2.5 text-sm text-slate-400">
          No attempts yet — your scores will be recorded here after you submit.
        </p>
      ) : (
        <ul className="mt-3.5 flex flex-wrap gap-2">
          {attempts.map((a) => (
            <li
              key={a.id}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-bold ring-1 ring-inset ${
                a.passed
                  ? "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30"
                  : "bg-rose-500/15 text-rose-200 ring-rose-400/30"
              }`}
            >
              {a.passed ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <XCircle className="h-3.5 w-3.5" />}
              Attempt {a.attempt_number}: {Math.round(a.score_percent)}% · {a.passed ? "Passed" : "Not passed"}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function QuizPage() {
  const params = useParams();
  const assessmentId = String(params.assessmentId ?? "");
  const toast = useToast();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"intro" | "quiz" | "result">("intro");
  const [current, setCurrent] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = (await api(`/api/student/assessments/${assessmentId}`)) as Quiz;
      setQuiz(d);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this assessment.");
    }
  }, [assessmentId]);

  useEffect(() => { load(); }, [load]);

  const answeredCount = useMemo(
    () => (quiz ? quiz.questions.filter((q) => answers[q.id]).length : 0),
    [quiz, answers],
  );

  async function submit() {
    if (!quiz) return;
    const firstUnanswered = quiz.questions.findIndex((q) => !answers[q.id]);
    if (firstUnanswered !== -1) {
      setCurrent(firstUnanswered);
      toast.error(
        "A few questions are still unanswered",
        `You have answered ${answeredCount} of ${quiz.questions.length}. We have taken you to the first unanswered question.`,
      );
      return;
    }
    setSubmitting(true);
    try {
      const r = (await api(`/api/student/assessments/${assessmentId}/attempt`, {
        method: "POST",
        body: JSON.stringify({
          answers: Object.entries(answers).map(([question_id, selected_option_id]) => ({
            question_id,
            selected_option_id,
          })),
        }),
      })) as Result;
      setResult(r);
      setPhase("result");
      if (r.passed) {
        toast.success("Assessment passed", `You scored ${Math.round(r.score_percent)}%. Well done!`);
      } else {
        toast.info("Attempt recorded", `You scored ${Math.round(r.score_percent)}%. Review the course and try again.`);
      }
      // Refresh attempt history with the new attempt (same GET endpoint).
      load();
    } catch (e) {
      toast.error("Submission failed", e instanceof Error ? e.message : "Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function retry() {
    setResult(null);
    setAnswers({});
    setCurrent(0);
    setPhase("quiz");
  }

  if (error) {
    return (
      <Shell>
        <Breadcrumbs tone="dark" items={[{ label: "My Courses", href: "/my-courses" }, { label: "Assessment" }]} />
        <ErrorState tone="dark" message={error} onRetry={load} />
      </Shell>
    );
  }

  if (!quiz) {
    return (
      <Shell>
        <div aria-busy="true" aria-label="Loading assessment" className="mx-auto max-w-5xl">
          <Skeleton tone="dark" className="mb-4 h-5 w-72" />
          <Skeleton tone="dark" className="h-72 w-full !rounded-[2rem]" />
          <Skeleton tone="dark" className="mt-6 h-64 w-full !rounded-3xl" />
        </div>
      </Shell>
    );
  }

  const attempts = quiz.attempts ?? [];
  const totalPoints = quiz.questions.reduce((sum, q) => sum + (q.points || 0), 0);
  const question = quiz.questions[current];
  const isLast = current === quiz.questions.length - 1;

  return (
    <Shell>
      <div className="mx-auto max-w-5xl">
        <Breadcrumbs
          tone="dark"
          items={[
            { label: "My Courses", href: "/my-courses" },
            { label: "Course", href: `/learn/${quiz.course_id}` },
            { label: quiz.title },
          ]}
        />

        {/* ---------- Intro header ---------- */}
        <FadeIn>
          <section className="ring-gradient relative overflow-hidden rounded-[2rem] shadow-pop">
            <div aria-hidden className="bg-brand-gradient-soft absolute inset-0" />
            <OrbitDecor className="pointer-events-none absolute -right-8 -top-6 w-72 opacity-70" />
            <div className="relative grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_240px]">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-glow">
                  <ClipboardList className="h-3.5 w-3.5" /> Assessment
                </span>
                <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-white md:text-4xl">
                  {quiz.title}
                </h1>
                {quiz.description && (
                  <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-slate-300">{quiz.description}</p>
                )}
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <MetaTile
                    icon={<HelpCircle className="h-4 w-4" />}
                    label="Questions"
                    value={String(quiz.questions.length)}
                  />
                  <MetaTile
                    icon={<Target className="h-4 w-4" />}
                    label="Pass mark"
                    value={`${quiz.passing_percent}%`}
                  />
                  <MetaTile
                    icon={<Timer className="h-4 w-4" />}
                    label="Time limit"
                    value={quiz.time_limit_minutes ? `${quiz.time_limit_minutes} min` : "No limit"}
                  />
                  <MetaTile
                    icon={<RotateCcw className="h-4 w-4" />}
                    label="Attempts"
                    value={quiz.max_attempts ? `${attempts.length}/${quiz.max_attempts}` : "Unlimited"}
                  />
                </div>
              </div>
              <QuizArt className="mx-auto hidden w-full max-w-[240px] md:block" />
            </div>
          </section>
        </FadeIn>

        {quiz.questions.length === 0 ? (
          <FadeIn delay={0.08} className="mt-6">
            <EmptyState
              tone="dark"
              title="No questions published yet"
              body="Your instructor has not added questions to this assessment yet. Check back soon, or continue with the course lessons."
              illustration={<QuizArt className="w-full" />}
              action={
                <ButtonLink href={`/learn/${quiz.course_id}`}>
                  <ArrowLeft className="h-4 w-4" /> Back to course
                </ButtonLink>
              }
            />
          </FadeIn>
        ) : phase === "intro" ? (
          <FadeIn delay={0.08} className="mt-6">
            <Card tone="dark" className="p-6 md:p-7">
              <h2 className="font-display text-lg font-bold text-white">Before you begin</h2>
              <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-slate-300">
                <li className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" strokeWidth={3} />
                  {quiz.questions.length} question{quiz.questions.length === 1 ? "" : "s"} worth {totalPoints} point
                  {totalPoints === 1 ? "" : "s"} in total. Answer every question to submit.
                </li>
                <li className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" strokeWidth={3} />
                  You need {quiz.passing_percent}% or higher to pass
                  {quiz.time_limit_minutes ? `, with a suggested time of ${quiz.time_limit_minutes} minutes` : ""}.
                </li>
                <li className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" strokeWidth={3} />
                  You can move back and forth and change answers before submitting.
                  {quiz.max_attempts
                    ? ` This assessment allows up to ${quiz.max_attempts} attempt${quiz.max_attempts === 1 ? "" : "s"}.`
                    : ""}
                </li>
              </ul>

              <div className="mt-6 border-t border-white/[0.07] pt-5">
                <AttemptHistory attempts={attempts} maxAttempts={quiz.max_attempts} />
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={() => { setCurrent(0); setPhase("quiz"); }}>
                  <Play className="h-5 w-5 fill-current" />
                  {attempts.length > 0 ? "Start new attempt" : "Start assessment"}
                </Button>
                <ButtonLink href={`/learn/${quiz.course_id}`} variant="light" size="lg">
                  <ChevronLeft className="h-5 w-5" /> Back to course
                </ButtonLink>
              </div>
            </Card>
          </FadeIn>
        ) : phase === "result" && result ? (
          <FadeIn delay={0.05} className="mt-6">
            <Card tone="dark" className="ring-gradient overflow-hidden p-6 md:p-8">
              <div className="flex flex-col items-center text-center">
                {result.passed ? (
                  <TrophyArt className="w-full max-w-[280px]" />
                ) : (
                  <QuizArt className="w-full max-w-[280px]" />
                )}
                <p
                  className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide ring-1 ring-inset ${
                    result.passed
                      ? "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30"
                      : "bg-rose-500/15 text-rose-200 ring-rose-400/30"
                  }`}
                >
                  {result.passed ? <Trophy className="h-3.5 w-3.5" /> : <Flag className="h-3.5 w-3.5" />}
                  {result.passed ? "Passed" : "Not passed yet"} · Attempt {result.attempt_number}
                </p>
                <h2 className="mt-4 font-display text-3xl font-extrabold text-white">
                  {result.passed ? "Excellent work!" : "Keep going — you are close."}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                  {result.passed
                    ? `You cleared the ${quiz.passing_percent}% pass mark. Your result is saved to your attempt history.`
                    : `The pass mark is ${quiz.passing_percent}%. Revisit the lessons, then take another attempt when you are ready.`}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-6">
                  <ProgressRing value={result.score_percent} size={132} tone="dark" label="score" />
                  <div className="grid grid-cols-2 gap-3 text-left">
                    <MetaTile icon={<Target className="h-4 w-4" />} label="Points" value={`${result.earned_points}/${result.total_points}`} />
                    <MetaTile icon={<Flag className="h-4 w-4" />} label="Pass mark" value={`${quiz.passing_percent}%`} />
                    <MetaTile icon={<RotateCcw className="h-4 w-4" />} label="Attempt" value={`#${result.attempt_number}`} />
                    <MetaTile
                      icon={<ClipboardList className="h-4 w-4" />}
                      label="Result"
                      value={result.passed ? "Passed" : "Retry"}
                    />
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button size="lg" onClick={retry}>
                    <RotateCcw className="h-5 w-5" /> Try again
                  </Button>
                  <ButtonLink href={`/learn/${quiz.course_id}`} variant="light" size="lg">
                    <ArrowLeft className="h-5 w-5" /> Back to course
                  </ButtonLink>
                </div>
              </div>

              <div className="mt-8 border-t border-white/[0.07] pt-6">
                <AttemptHistory attempts={attempts} maxAttempts={quiz.max_attempts} />
              </div>
            </Card>
            {result.passed && (
              <p className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-slate-400">
                <SuccessArt className="h-8 w-12" />
                Progress saved — head back to the course to continue learning.
              </p>
            )}
          </FadeIn>
        ) : (
          /* ---------- Question player ---------- */
          <FadeIn delay={0.05} className="mt-6">
            <Card tone="dark" className="overflow-hidden !p-0">
              {/* Progress header */}
              <div className="border-b border-white/[0.07] p-5 pb-4 md:px-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display text-sm font-bold text-white">
                    Question {current + 1} <span className="font-semibold text-slate-400">of {quiz.questions.length}</span>
                  </p>
                  <Badge tone="dark">
                    {answeredCount}/{quiz.questions.length} answered
                  </Badge>
                </div>
                <ProgressBar
                  value={quiz.questions.length ? (answeredCount / quiz.questions.length) * 100 : 0}
                  tone="dark"
                  className="mt-3"
                />
                {/* Question navigator */}
                <nav aria-label="Question navigator" className="mt-4 flex flex-wrap gap-1.5">
                  {quiz.questions.map((q, i) => {
                    const answered = !!answers[q.id];
                    const isCurrent = i === current;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrent(i)}
                        aria-label={`Go to question ${i + 1}${answered ? " (answered)" : ""}`}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl text-[13px] font-extrabold transition ${
                          isCurrent
                            ? "bg-brand-gradient text-white shadow-glow"
                            : answered
                              ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/30"
                              : "bg-white/[0.05] text-slate-400 ring-1 ring-inset ring-white/10 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {answered && !isCurrent ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Question body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="p-5 md:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="min-w-0 font-display text-xl font-bold leading-snug text-white md:text-2xl">
                      {question.question_text}
                    </h2>
                    <span className="shrink-0 rounded-full bg-brand-gradient-soft px-3 py-1.5 text-xs font-extrabold text-brand-200 ring-1 ring-inset ring-brand-400/30">
                      {question.points} pt{question.points === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div role="radiogroup" aria-label={`Options for question ${current + 1}`} className="mt-6 space-y-3">
                    {question.options.map((o, oi) => {
                      const selected = answers[question.id] === o.id;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setAnswers({ ...answers, [question.id]: o.id })}
                          className={`group flex w-full items-center gap-3.5 rounded-2xl p-4 text-left transition-all duration-200 ${
                            selected
                              ? "bg-brand-gradient-soft ring-2 ring-brand-400 shadow-glow"
                              : "bg-white/[0.04] ring-1 ring-inset ring-white/[0.09] hover:bg-white/[0.07] hover:ring-brand-400/40"
                          }`}
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold transition ${
                              selected
                                ? "bg-brand-gradient text-white shadow-glow"
                                : "bg-white/[0.07] text-slate-300 ring-1 ring-inset ring-white/10 group-hover:text-white"
                            }`}
                          >
                            {LETTERS[oi] ?? oi + 1}
                          </span>
                          <span
                            className={`min-w-0 flex-1 text-[15px] leading-relaxed ${
                              selected ? "font-bold text-white" : "font-medium text-slate-200"
                            }`}
                          >
                            {o.option_text}
                          </span>
                          <span
                            aria-hidden
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${
                              selected
                                ? "bg-emerald-500 text-white"
                                : "ring-2 ring-inset ring-white/20 group-hover:ring-brand-400/60"
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Footer controls */}
              <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] bg-white/[0.02] p-5 md:px-7">
                <Button
                  variant="light"
                  disabled={current === 0}
                  onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                <p className="order-first w-full text-center text-[13px] font-semibold text-slate-400 sm:order-none sm:w-auto sm:flex-1">
                  {answeredCount === quiz.questions.length
                    ? "All questions answered — ready to submit."
                    : `${quiz.questions.length - answeredCount} question${quiz.questions.length - answeredCount === 1 ? "" : "s"} left to answer.`}
                </p>
                {!isLast && (
                  <Button variant="light" onClick={() => setCurrent((c) => Math.min(quiz.questions.length - 1, c + 1))}>
                    Next <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
                <Button size="lg" loading={submitting} onClick={submit} className={isLast ? "" : "sm:ml-0"}>
                  <Send className="h-4 w-4" />
                  Submit ({answeredCount}/{quiz.questions.length})
                </Button>
              </div>
            </Card>

            <div className="mt-6">
              <Card tone="dark" className="p-6">
                <AttemptHistory attempts={attempts} maxAttempts={quiz.max_attempts} />
                <p className="mt-4 flex items-center gap-2 text-[13px] text-slate-500">
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-400" />
                  Need to revise first?{" "}
                  <ButtonLink href={`/learn/${quiz.course_id}`} variant="dark-ghost" size="sm" className="!px-1.5">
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
