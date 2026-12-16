"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Button, Badge, Skeleton, EmptyState, ErrorState, Modal, Input, Textarea, Select, ConfirmDialog } from "@/components/ui";

type Q = { question_text: string; points: number; options: { option_text: string; is_correct: boolean }[] };

export default function AssessmentsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState<any>(null);
  const [form, setForm] = useState({ course_id: "", title: "", description: "", passing_percent: 60, time_limit_minutes: "", max_attempts: "" });
  const [questions, setQuestions] = useState<Q[]>([{ question_text: "", points: 1, options: [{ option_text: "", is_correct: true }, { option_text: "", is_correct: false }] }]);

  async function load() {
    setLoading(true);
    try { setRows(await api("/api/admin/assessments") as any); setCourses(await api("/api/admin/courses?per_page=100") as any); }
    catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function addQuestion() { setQuestions([...questions, { question_text: "", points: 1, options: [{ option_text: "", is_correct: true }, { option_text: "", is_correct: false }] }]); }
  function addOption(qi: number) {
    const qs = [...questions]; qs[qi].options.push({ option_text: "", is_correct: false }); setQuestions(qs);
  }
  function setCorrect(qi: number, oi: number) {
    const qs = [...questions]; qs[qi].options = qs[qi].options.map((o, i) => ({ ...o, is_correct: i === oi })); setQuestions(qs);
  }
  async function save() {
    try {
      await api("/api/admin/assessments", { method: "POST", body: JSON.stringify({
        ...form, passing_percent: Number(form.passing_percent),
        time_limit_minutes: form.time_limit_minutes ? Number(form.time_limit_minutes) : null,
        max_attempts: form.max_attempts ? Number(form.max_attempts) : null,
        course_id: form.course_id || null, questions,
      }) });
      setOpen(false); load();
    } catch (e) { alert(e instanceof Error ? e.message : "Save failed"); }
  }

  return (
    <Shell admin>
      <PageHeader title="Assessments" subtitle="Reusable MCQ quizzes attached to courses or chapters."
        actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New assessment</Button>} />
      {loading ? <Skeleton className="h-96 w-full" /> : error ? <ErrorState message={error} />
        : rows.length === 0 ? <EmptyState title="No assessments yet" body="Create a quiz with questions, options and a passing score." />
        : <div className="grid gap-4 md:grid-cols-2">
          {rows.map((a: any) => (
            <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-bold">{a.title}</p><p className="mt-1 text-sm text-slate-500">{a.course_title || "No course"} · {a.question_count} questions · {a.attempt_count} attempts</p></div>
                <Button variant="ghost" className="!text-rose-600" onClick={() => setDel(a)}><Trash2 className="h-4 w-4" /></Button>
              </div>
              <div className="mt-3 flex gap-2"><Badge tone="violet">Pass {a.passing_percent}%</Badge>{a.time_limit_minutes && <Badge tone="slate">{a.time_limit_minutes} min</Badge>}{a.max_attempts && <Badge tone="slate">Max {a.max_attempts} attempts</Badge>}<span className="ml-auto text-xs text-slate-400">{fmtDate(a.created_at)}</span></div>
            </div>
          ))}
        </div>}
      <Modal open={open} onClose={() => setOpen(false)} title="New assessment">
        <div className="space-y-3">
          <Select label="Course" value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })}>
            <option value="">— Select course —</option>{courses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Passing %" type="number" value={form.passing_percent} onChange={(e) => setForm({ ...form, passing_percent: Number(e.target.value) })} />
            <Input label="Time limit (min)" type="number" value={form.time_limit_minutes} onChange={(e) => setForm({ ...form, time_limit_minutes: e.target.value })} />
            <Input label="Max attempts" type="number" value={form.max_attempts} onChange={(e) => setForm({ ...form, max_attempts: e.target.value })} />
          </div>
          {questions.map((q, qi) => (
            <div key={qi} className="rounded-2xl border border-slate-200 p-4">
              <Input label={`Question ${qi + 1}`} value={q.question_text} onChange={(e) => { const qs = [...questions]; qs[qi].question_text = e.target.value; setQuestions(qs); }} />
              {q.options.map((o, oi) => (
                <div key={oi} className="mt-2 flex items-center gap-2">
                  <input type="radio" name={`q${qi}`} checked={o.is_correct} onChange={() => setCorrect(qi, oi)} className="accent-violet-600" />
                  <input value={o.option_text} onChange={(e) => { const qs = [...questions]; qs[qi].options[oi].option_text = e.target.value; setQuestions(qs); }} placeholder={`Option ${oi + 1}`} className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none" />
                  <span className="text-xs text-slate-400">{o.is_correct ? "Correct" : ""}</span>
                </div>
              ))}
              <Button variant="ghost" className="mt-2 !text-xs" onClick={() => addOption(qi)}>+ Add option</Button>
            </div>
          ))}
          <Button variant="secondary" onClick={addQuestion}>+ Add question</Button>
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save} disabled={!form.title.trim() || !form.course_id}>Save assessment</Button></div>
        </div>
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} title="Delete assessment?" body={`Delete "${del?.title}" and all its attempts?`}
        onConfirm={async () => { await api(`/api/admin/assessments/${del.id}`, { method: "DELETE" }); load(); }} />
    </Shell>
  );
}
