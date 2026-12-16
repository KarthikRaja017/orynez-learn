"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, ChevronLeft } from "lucide-react";
import { api } from "@/lib/api";
import { Shell } from "@/components/layout";
import { Button, Skeleton, ErrorState, Badge } from "@/components/ui";

export default function QuizPage() {
  const { assessmentId } = useParams();
  const [quiz, setQuiz] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/student/assessments/${assessmentId}`).then(setQuiz).catch((e) => setError(e.message));
  }, [assessmentId]);

  async function submit() {
    try {
      const r: any = await api(`/api/student/assessments/${assessmentId}/attempt`, {
        method: "POST",
        body: JSON.stringify({ answers: Object.entries(answers).map(([question_id, selected_option_id]) => ({ question_id, selected_option_id })) }),
      });
      setResult(r);
    } catch (e) { setError(e instanceof Error ? e.message : "Submission failed"); }
  }

  if (error) return <Shell><ErrorState message={error} /></Shell>;
  if (!quiz) return <Shell><Skeleton className="h-96 w-full" /></Shell>;

  return (
    <Shell>
      <Link href={`/learn/${quiz.course_id}`} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-violet-400"><ChevronLeft className="h-4 w-4" /> Back to course</Link>
      <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 md:p-8">
        <h1 className="text-2xl font-bold">{quiz.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{quiz.description || ""} Passing score: {quiz.passing_percent}%{quiz.time_limit_minutes ? ` · ${quiz.time_limit_minutes} minutes` : ""}{quiz.max_attempts ? ` · Max ${quiz.max_attempts} attempts` : ""}</p>
        {quiz.attempts?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">{quiz.attempts.map((a: any) => (
            <Badge key={a.id} tone={a.passed ? "green" : "rose"}>Attempt {a.attempt_number}: {a.score_percent}% {a.passed ? "Passed" : "Not passed"}</Badge>
          ))}</div>
        )}
        {result ? (
          <div className={`mt-6 rounded-2xl p-6 text-center ${result.passed ? "bg-emerald-500/15" : "bg-rose-500/15"}`}>
            {result.passed ? <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" /> : <XCircle className="mx-auto h-12 w-12 text-rose-400" />}
            <p className="mt-3 text-2xl font-extrabold">{result.score_percent}% — {result.passed ? "Passed!" : "Not passed"}</p>
            <p className="text-sm text-slate-300">{result.earned_points} of {result.total_points} points · Attempt {result.attempt_number}</p>
            <Button className="mt-4" onClick={() => setResult(null)}>Try again</Button>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {quiz.questions.map((q: any, qi: number) => (
              <div key={q.id} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="font-bold">Q{qi + 1}. {q.question_text} <span className="text-xs font-normal text-slate-400">({q.points} pt{q.points > 1 ? "s" : ""})</span></p>
                <div className="mt-3 space-y-2">
                  {q.options.map((o: any) => (
                    <label key={o.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${answers[q.id] === o.id ? "border-violet-400 bg-violet-600/20" : "border-white/10 hover:bg-white/5"}`}>
                      <input type="radio" name={q.id} checked={answers[q.id] === o.id} onChange={() => setAnswers({ ...answers, [q.id]: o.id })} className="accent-violet-500" />
                      {o.option_text}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <Button onClick={submit} disabled={Object.keys(answers).length !== quiz.questions.length} className="w-full !py-3">
              Submit answers ({Object.keys(answers).length}/{quiz.questions.length} answered)
            </Button>
          </div>
        )}
      </div>
    </Shell>
  );
}
