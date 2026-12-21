'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ClipboardList,
  ListChecks,
  Plus,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Shell, PageHeader } from '@/components/layout';
import { useToast } from '@/components/toast';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  ErrorState,
  FadeIn,
  FormActions,
  FormSection,
  Input,
  Select,
  Skeleton,
  Textarea,
} from '@/components/ui';
import { Float, QuizArt } from '@/components/illustrations';

/* eslint-disable @typescript-eslint/no-explicit-any */
const GRADS = [
  'bg-violet-gradient',
  'bg-blue-gradient',
  'bg-teal-gradient',
  'bg-green-gradient',
  'bg-orange-gradient',
  'bg-pink-gradient',
  'bg-rainbow-gradient',
];
const HOVERS = [
  'hover:!bg-violet-50/70',
  'hover:!bg-sky-50/70',
  'hover:!bg-teal-50/70',
  'hover:!bg-emerald-50/70',
  'hover:!bg-orange-50/70',
  'hover:!bg-pink-50/70',
];
const hashOf = (seed: unknown) => {
  let h = 0;
  const s = String(seed ?? '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};
const gradFor = (seed: unknown) => GRADS[hashOf(seed) % GRADS.length];
const BADGE_TONES = [
  'violet',
  'blue',
  'teal',
  'green',
  'orange',
  'pink',
] as const;
const badgeFor = (seed: unknown) =>
  BADGE_TONES[hashOf(seed) % BADGE_TONES.length];

type Option = { option_text: string; is_correct: boolean };
type Question = { question_text: string; points: string; options: Option[] };

const blankQuestion = (): Question => ({
  question_text: '',
  points: '1',
  options: [
    { option_text: '', is_correct: true },
    { option_text: '', is_correct: false },
  ],
});

export default function NewAssessmentPage() {
  const router = useRouter();
  const toast = useToast();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    course_id: '',
    title: '',
    description: '',
    passing_percent: '60',
    time_limit_minutes: '',
    max_attempts: '',
  });
  const [questions, setQuestions] = useState<Question[]>([blankQuestion()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [questionErrors, setQuestionErrors] = useState<Record<number, string>>(
    {},
  );
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const d: any = await api('/api/admin/courses?per_page=100');
      setCourses(Array.isArray(d) ? d : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load courses');
    }
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const updateQuestion = (qi: number, patch: Partial<Question>) =>
    setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, ...patch } : q)));

  const updateOption = (qi: number, oi: number, text: string) =>
    setQuestions((qs) =>
      qs.map((q, i) =>
        i !== qi
          ? q
          : {
              ...q,
              options: q.options.map((o, j) =>
                j === oi ? { ...o, option_text: text } : o,
              ),
            },
      ),
    );

  const setCorrect = (qi: number, oi: number) =>
    setQuestions((qs) =>
      qs.map((q, i) =>
        i !== qi
          ? q
          : {
              ...q,
              options: q.options.map((o, j) => ({
                ...o,
                is_correct: j === oi,
              })),
            },
      ),
    );

  const addOption = (qi: number) =>
    setQuestions((qs) =>
      qs.map((q, i) =>
        i !== qi
          ? q
          : {
              ...q,
              options: [...q.options, { option_text: '', is_correct: false }],
            },
      ),
    );

  const removeOption = (qi: number, oi: number) =>
    setQuestions((qs) =>
      qs.map((q, i) => {
        if (i !== qi || q.options.length <= 2) return q;
        const options = q.options.filter((_, j) => j !== oi);
        if (!options.some((o) => o.is_correct))
          options[0] = { ...options[0], is_correct: true };
        return { ...q, options };
      }),
    );

  const removeQuestion = (qi: number) =>
    setQuestions((qs) => (qs.length <= 1 ? qs : qs.filter((_, i) => i !== qi)));

  const totalPoints = questions.reduce(
    (sum, q) => sum + (Number(q.points) || 0),
    0,
  );
  const course = courses.find((c) => String(c.id) === form.course_id);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!form.course_id)
      next.course_id = 'Choose the course this quiz belongs to.';
    if (!form.title.trim()) next.title = 'Give the assessment a title.';
    const passing = Number(form.passing_percent);
    if (
      form.passing_percent === '' ||
      Number.isNaN(passing) ||
      passing < 0 ||
      passing > 100
    ) {
      next.passing_percent = 'Passing score must be between 0 and 100.';
    }
    const qErrors: Record<number, string> = {};
    questions.forEach((q, qi) => {
      if (!q.question_text.trim()) {
        qErrors[qi] = 'Write the question text.';
        return;
      }
      const filled = q.options.filter((o) => o.option_text.trim());
      if (filled.length < 2) {
        qErrors[qi] = 'Add at least two options with text.';
        return;
      }
      if (q.options.some((o) => !o.option_text.trim())) {
        qErrors[qi] = 'Fill in every option, or remove the blank ones.';
        return;
      }
      if (q.options.filter((o) => o.is_correct).length !== 1) {
        qErrors[qi] = 'Mark exactly one option as correct.';
        return;
      }
      if (!(Number(q.points) > 0))
        qErrors[qi] = 'Points must be greater than 0.';
    });
    setErrors(next);
    setQuestionErrors(qErrors);
    if (Object.keys(next).length || Object.keys(qErrors).length) {
      toast.error(
        'A few things to fix',
        'Check the highlighted fields and questions, then save again.',
      );
      return false;
    }
    return true;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await api('/api/admin/assessments', {
        method: 'POST',
        body: JSON.stringify({
          course_id: form.course_id || null,
          title: form.title.trim(),
          description: form.description,
          passing_percent: Number(form.passing_percent),
          time_limit_minutes: form.time_limit_minutes
            ? Number(form.time_limit_minutes)
            : null,
          max_attempts: form.max_attempts ? Number(form.max_attempts) : null,
          questions: questions.map((q) => ({
            question_text: q.question_text.trim(),
            points: Number(q.points) || 1,
            options: q.options.map((o) => ({
              option_text: o.option_text.trim(),
              is_correct: o.is_correct,
            })),
          })),
        }),
      });
      toast.success(
        'Assessment created',
        `"${form.title.trim()}" is ready for students.`,
      );
      router.push('/admin/assessments');
    } catch (err) {
      toast.error(
        'Could not save assessment',
        err instanceof Error ? err.message : 'Save failed',
      );
      setSaving(false);
    }
  }

  return (
    <Shell admin>
      <Breadcrumbs
        items={[
          { label: 'Assessments', href: '/admin/assessments' },
          { label: 'New assessment' },
        ]}
      />
      <PageHeader
        eyebrow="Content"
        title="New assessment"
        subtitle="Build an MCQ quiz - mark one correct option per question and set the pass mark."
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <div
          aria-busy="true"
          aria-label="Loading courses"
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <FadeIn>
          <form
            onSubmit={submit}
            noValidate
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-6">
              <div className="rounded-[26px] bg-orange-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Quiz setup"
                  description="Which course it belongs to and how students attempt it.">
                  <Select
                    label="Course"
                    required
                    value={form.course_id}
                    onChange={(e) => {
                      setForm({ ...form, course_id: e.target.value });
                      setErrors({ ...errors, course_id: '' });
                    }}
                    error={errors.course_id || undefined}>
                    <option value="">- Select course -</option>
                    {courses.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="Title"
                    required
                    value={form.title}
                    onChange={(e) => {
                      setForm({ ...form, title: e.target.value });
                      setErrors({ ...errors, title: '' });
                    }}
                    error={errors.title || undefined}
                    placeholder="e.g. Module 1 checkpoint quiz"
                  />
                  <Textarea
                    label="Description"
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    hint="Optional - instructions students see before starting."
                  />
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Input
                      label="Passing %"
                      required
                      type="number"
                      min={0}
                      max={100}
                      value={form.passing_percent}
                      onChange={(e) => {
                        setForm({ ...form, passing_percent: e.target.value });
                        setErrors({ ...errors, passing_percent: '' });
                      }}
                      error={errors.passing_percent || undefined}
                    />
                    <Input
                      label="Time limit (min)"
                      type="number"
                      min={0}
                      value={form.time_limit_minutes}
                      onChange={(e) =>
                        setForm({ ...form, time_limit_minutes: e.target.value })
                      }
                      hint="Blank = no limit"
                    />
                    <Input
                      label="Max attempts"
                      type="number"
                      min={0}
                      value={form.max_attempts}
                      onChange={(e) =>
                        setForm({ ...form, max_attempts: e.target.value })
                      }
                      hint="Blank = unlimited"
                    />
                  </div>
                </FormSection>
              </div>

              {questions.map((q, qi) => (
                <FadeIn key={qi} delay={Math.min(qi * 0.05, 0.3)}>
                  <Card
                    className={`overflow-hidden ${questionErrors[qi] ? '!border-rose-300' : ''}`}>
                    <div
                      className={`h-1.5 w-full ${GRADS[qi % GRADS.length]}`}
                      aria-hidden
                    />
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold text-white shadow-glow transition ${GRADS[qi % GRADS.length]}`}>
                          {qi + 1}
                        </span>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          Question {qi + 1}
                        </h2>
                        <span className="ml-auto flex items-center gap-2">
                          <label className="flex items-center gap-2 text-sm font-bold text-slate-600">
                            Points
                            <input
                              type="number"
                              min={1}
                              value={q.points}
                              aria-label={`Points for question ${qi + 1}`}
                              onChange={(e) =>
                                updateQuestion(qi, { points: e.target.value })
                              }
                              className="w-20 rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                            />
                          </label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="!text-rose-600 hover:!bg-rose-50"
                            ariaLabel={`Remove question ${qi + 1}`}
                            disabled={questions.length <= 1}
                            onClick={() => removeQuestion(qi)}>
                            <Trash2 className="h-4 w-4" /> Remove
                          </Button>
                        </span>
                      </div>

                      <div className="mt-4">
                        <Textarea
                          label="Question text"
                          required
                          rows={2}
                          value={q.question_text}
                          onChange={(e) => {
                            updateQuestion(qi, {
                              question_text: e.target.value,
                            });
                            setQuestionErrors((er) => ({ ...er, [qi]: '' }));
                          }}
                          placeholder="e.g. Which HTTP status code means 'Created'?"
                        />
                      </div>

                      <fieldset className="mt-4">
                        <legend className="mb-2 text-sm font-bold text-slate-700">
                          Options{' '}
                          <span className="font-medium text-slate-400">
                            - select the correct answer
                          </span>
                        </legend>
                        <div className="space-y-2.5">
                          {q.options.map((o, oi) => (
                            <div
                              key={oi}
                              className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition duration-300 hover:-translate-y-px ${
                                o.is_correct
                                  ? 'border-emerald-300 bg-emerald-50/70 shadow-card ring-2 ring-emerald-100'
                                  : 'border-line bg-white hover:border-fuchsia-200 hover:bg-pink-50/40'
                              }`}>
                              <label className="flex shrink-0 cursor-pointer items-center gap-2">
                                <input
                                  type="radio"
                                  name={`q${qi}-correct`}
                                  checked={o.is_correct}
                                  onChange={() => setCorrect(qi, oi)}
                                  aria-label={`Mark option ${oi + 1} of question ${qi + 1} as correct`}
                                  className="h-4.5 w-4.5 accent-emerald-600"
                                />
                                <span
                                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-extrabold transition ${o.is_correct ? 'bg-green-gradient text-white shadow-card' : `${GRADS[(qi + oi) % GRADS.length]} text-white opacity-80`}`}>
                                  {String.fromCharCode(65 + oi)}
                                </span>
                              </label>
                              <input
                                value={o.option_text}
                                onChange={(e) =>
                                  updateOption(qi, oi, e.target.value)
                                }
                                placeholder={`Option ${oi + 1}`}
                                aria-label={`Option ${oi + 1} for question ${qi + 1}`}
                                className="min-w-0 flex-1 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
                              />
                              {o.is_correct && (
                                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-emerald-600">
                                  <CheckCircle2 className="h-3.5 w-3.5" />{' '}
                                  Correct
                                </span>
                              )}
                              <button
                                type="button"
                                aria-label={`Remove option ${oi + 1} from question ${qi + 1}`}
                                disabled={q.options.length <= 2}
                                onClick={() => removeOption(qi, oi)}
                                className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30">
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </fieldset>

                      {questionErrors[qi] && (
                        <p
                          role="alert"
                          className="mt-3 text-[13px] font-semibold text-rose-500">
                          {questionErrors[qi]}
                        </p>
                      )}

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="mt-3"
                        onClick={() => addOption(qi)}>
                        <Plus className="h-3.5 w-3.5" /> Add option
                      </Button>
                    </div>
                  </Card>
                </FadeIn>
              ))}

              <Button
                type="button"
                variant="secondary"
                className="w-full !py-3.5"
                onClick={() => setQuestions((qs) => [...qs, blankQuestion()])}>
                <Plus className="h-4 w-4" /> Add question
              </Button>

              <FormActions
                onCancel={() => router.push('/admin/assessments')}
                submitLabel="Save assessment"
                submitting={saving}
              />
            </div>

            {/* Sticky summary */}
            <div className="space-y-4 lg:sticky lg:top-24">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                Quiz summary
              </p>
              <Card className="overflow-hidden">
                <div className="bg-rainbow-soft border-b border-brand-100 p-5">
                  <span className="bg-brand-gradient inline-flex rounded-2xl p-2.5 text-white shadow-glow">
                    <ClipboardList className="h-5 w-5" />
                  </span>
                  <p className="mt-3 font-display text-lg font-extrabold leading-snug text-slate-900">
                    {form.title.trim() || 'Untitled assessment'}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-medium text-slate-600">
                    {course ? course.title : 'No course selected'}
                  </p>
                </div>
                <div className="space-y-3 p-5 text-sm">
                  <p className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-500">
                      <ListChecks className="h-4 w-4 text-violet-600" />{' '}
                      Questions
                    </span>
                    <b className="font-display text-slate-900">
                      {questions.length}
                    </b>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-500">
                      <Target className="h-4 w-4 text-pink-600" /> Total points
                    </span>
                    <b className="font-display text-slate-900">{totalPoints}</b>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="font-medium text-slate-500">
                      Pass mark
                    </span>
                    <b className="font-display text-slate-900">
                      {form.passing_percent || '-'}%
                    </b>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="font-medium text-slate-500">
                      Time limit
                    </span>
                    <b className="font-display text-slate-900">
                      {form.time_limit_minutes
                        ? `${form.time_limit_minutes} min`
                        : 'None'}
                    </b>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="font-medium text-slate-500">
                      Max attempts
                    </span>
                    <b className="font-display text-slate-900">
                      {form.max_attempts || 'Unlimited'}
                    </b>
                  </p>
                  <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
                    {questions.map((q, qi) => (
                      <Badge
                        key={qi}
                        tone={
                          questionErrors[qi]
                            ? 'rose'
                            : q.question_text.trim()
                              ? BADGE_TONES[qi % BADGE_TONES.length]
                              : 'slate'
                        }>
                        Q{qi + 1} · {Number(q.points) || 0} pt
                      </Badge>
                    ))}
                  </div>
                </div>
              </Card>
              <Card className="bg-rainbow-soft p-5">
                <Float>
                  <QuizArt className="mx-auto mb-2 w-32" />
                </Float>
                <p className="text-sm leading-relaxed text-slate-600">
                  Every question needs text, at least two filled options and
                  exactly one correct answer. Students must score at least{' '}
                  <b className="text-slate-700">
                    {form.passing_percent || '-'}%
                  </b>{' '}
                  to pass.
                </p>
              </Card>
            </div>
          </form>
        </FadeIn>
      )}
    </Shell>
  );
}
