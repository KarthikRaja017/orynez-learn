'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  Clock,
  ListChecks,
  Plus,
  Repeat,
  Target,
  Trash2,
} from 'lucide-react';
import { api, fmtDate } from '@/lib/api';
import { Shell } from '@/components/layout';
import { useToast } from '@/components/toast';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FadeIn,
  SearchInput,
  SkeletonCards,
  Stagger,
  StaggerItem,
} from '@/components/ui';
import { EmptySearchArt, Float, QuizArt } from '@/components/illustrations';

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

export default function AssessmentsPage() {
  const toast = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [del, setDel] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows((await api('/api/admin/assessments')) as any);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load assessments');
    }
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function remove() {
    if (!del) return;
    setDeleting(true);
    try {
      await api(`/api/admin/assessments/${del.id}`, { method: 'DELETE' });
      toast.success(
        'Assessment deleted',
        `"${del.title}" and its attempts were removed.`,
      );
      setDel(null);
      load();
    } catch (e) {
      toast.error(
        'Could not delete assessment',
        e instanceof Error ? e.message : 'Delete failed',
      );
    }
    setDeleting(false);
  }

  const filtered = rows.filter((a) =>
    [a.title, a.course_title].some((v) =>
      String(v || '')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    ),
  );
  const totalAttempts = rows.reduce(
    (sum, a) => sum + (a.attempt_count || 0),
    0,
  );

  return (
    <Shell admin>
      <FadeIn>
        <div className="relative mb-6 overflow-hidden rounded-2xl bg-rainbow-soft p-5 ring-1 ring-inset ring-brand-100 shadow-card md:p-6">
          <div
            className="bg-dotgrid pointer-events-none absolute inset-0 opacity-50"
            aria-hidden
          />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1 basis-64">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                Content
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">
                Assessments
              </h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Reusable MCQ quizzes attached to courses.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Badge tone="violet" dot>
                  {rows.length} quizzes
                </Badge>
                <Badge tone="teal" dot>
                  {rows.reduce((n, a) => n + (a.question_count || 0), 0)}{' '}
                  questions
                </Badge>
                <Badge tone="orange" dot>
                  {totalAttempts} attempts
                </Badge>
              </div>
            </div>
            <Float className="hidden shrink-0 sm:block">
              <QuizArt className="w-32 lg:w-40" />
            </Float>
            <ButtonLink href="/admin/assessments/new">
              <Plus className="h-4 w-4" /> New assessment
            </ButtonLink>
          </div>
        </div>
      </FadeIn>

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 border-t-4 !border-t-orange-400 p-4">
          <SearchInput
            value={q}
            onChange={setQ}
            placeholder="Search assessments or courses…"
            className="w-full sm:w-80"
          />
          {!loading && !error && (
            <p
              className="ml-auto text-sm font-semibold text-slate-500"
              aria-live="polite">
              {filtered.length} assessment{filtered.length === 1 ? '' : 's'} ·{' '}
              {totalAttempts} attempt{totalAttempts === 1 ? '' : 's'}
            </p>
          )}
        </Card>
      </FadeIn>

      {loading ? (
        <SkeletonCards count={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          illustration={
            <Float>
              <EmptySearchArt className="w-full" />
            </Float>
          }
          title="No assessments yet"
          body="Create a quiz with questions, options and a passing score to check what students have learned."
          action={
            <ButtonLink href="/admin/assessments/new">
              <Plus className="h-4 w-4" /> New assessment
            </ButtonLink>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          illustration={
            <Float slow>
              <EmptySearchArt className="w-full" />
            </Float>
          }
          title="No assessments match your search"
          body="Try a different quiz title or course name."
          action={
            <Button variant="secondary" onClick={() => setQ('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <Stagger className="grid gap-4 md:grid-cols-2">
          {filtered.map((a: any) => (
            <StaggerItem key={a.id} className="min-w-0">
              <Card className="card-hover group flex h-full flex-col overflow-hidden">
                <div
                  className={`h-1.5 w-full shrink-0 ${gradFor(`${a.id}-${a.title}`)}`}
                  aria-hidden
                />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start gap-4">
                    <span
                      className={`rounded-2xl p-3 text-white shadow-card transition duration-300 ${gradFor(a.id)}`}>
                      <ClipboardList className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg font-bold leading-snug text-slate-900">
                        {a.title}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-500">
                        <BookOpen className="h-3.5 w-3.5 shrink-0 text-pink-500" />
                        <span className="truncate">
                          {a.course_title || 'No course'}
                        </span>
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="!text-rose-600 hover:!bg-rose-50"
                      ariaLabel={`Delete assessment ${a.title}`}
                      onClick={() => setDel(a)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 text-center sm:grid-cols-4">
                    <div className="rounded-xl bg-violet-50 px-2 py-3 ring-1 ring-inset ring-violet-100 transition group-hover:-translate-y-0.5">
                      <p className="flex items-center justify-center gap-1 font-display text-base font-extrabold text-slate-900">
                        <ListChecks className="h-3.5 w-3.5 text-violet-600" />
                        {a.question_count}
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Questions
                      </p>
                    </div>
                    <div className="rounded-xl bg-pink-50 px-2 py-3 ring-1 ring-inset ring-pink-100 transition group-hover:-translate-y-0.5">
                      <p className="flex items-center justify-center gap-1 font-display text-base font-extrabold text-slate-900">
                        <Target className="h-3.5 w-3.5 text-pink-600" />
                        {a.passing_percent}%
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Pass mark
                      </p>
                    </div>
                    <div className="rounded-xl bg-sky-50 px-2 py-3 ring-1 ring-inset ring-sky-100 transition group-hover:-translate-y-0.5">
                      <p className="flex items-center justify-center gap-1 font-display text-base font-extrabold text-slate-900">
                        <Clock className="h-3.5 w-3.5 text-sky-600" />
                        {a.time_limit_minutes || '-'}
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Minutes
                      </p>
                    </div>
                    <div className="rounded-xl bg-teal-50 px-2 py-3 ring-1 ring-inset ring-teal-100 transition group-hover:-translate-y-0.5">
                      <p className="flex items-center justify-center gap-1 font-display text-base font-extrabold text-slate-900">
                        <Repeat className="h-3.5 w-3.5 text-teal-600" />
                        {a.attempt_count}
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Attempts
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge tone="pink" dot>
                      Pass {a.passing_percent}%
                    </Badge>
                    {a.time_limit_minutes ? (
                      <Badge tone="teal">
                        {a.time_limit_minutes} min limit
                      </Badge>
                    ) : (
                      <Badge tone="slate">No time limit</Badge>
                    )}
                    {a.max_attempts ? (
                      <Badge tone="orange">Max {a.max_attempts} attempts</Badge>
                    ) : (
                      <Badge tone="violet">Unlimited attempts</Badge>
                    )}
                    <span className="ml-auto text-xs font-semibold text-slate-400">
                      {fmtDate(a.created_at)}
                    </span>
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        title="Delete assessment?"
        body={`Delete "${del?.title}" and all its attempts?`}
        busy={deleting}
        onConfirm={remove}
      />
    </Shell>
  );
}
