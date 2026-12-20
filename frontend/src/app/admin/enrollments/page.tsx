'use client';
import { useCallback, useEffect, useState } from 'react';
import { Ban, BookOpen, Plus, Trash2 } from 'lucide-react';
import { api, fmtDate } from '@/lib/api';
import { Shell } from '@/components/layout';
import { useToast } from '@/components/toast';
import {
  Avatar,
  Badge,
  Button,
  ButtonLink,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FadeIn,
  Pagination,
  SearchInput,
  Select,
  SkeletonRows,
  TableShell,
  tdClass,
  thClass,
  trClass,
} from '@/components/ui';
import {
  EmptySearchArt,
  EmptyStudentsArt,
  Float,
  StudentsArt,
} from '@/components/illustrations';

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

const PAGE_SIZE = 15;
const statusTone = (s: string) =>
  s === 'active'
    ? ('green' as const)
    : s === 'completed'
      ? ('pink' as const)
      : ('orange' as const);

export default function EnrollmentsPage() {
  const toast = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [courseId, setCourseId] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [del, setDel] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [deactivatingId, setDeactivatingId] = useState<string>('');
  const [page, setPage] = useState(1);

  const load = useCallback(async (cid: string) => {
    setLoading(true);
    try {
      const d: any = await api(
        `/api/admin/enrollments${cid ? `?course_id=${cid}` : ''}`,
      );
      setRows(Array.isArray(d) ? d : []);
      setCourses((await api('/api/admin/courses?per_page=100')) as any);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load enrollments');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load('');
  }, [load]);

  function changeCourse(cid: string) {
    setCourseId(cid);
    setPage(1);
    load(cid);
  }

  async function deactivate(r: any) {
    setDeactivatingId(r.id);
    try {
      await api(`/api/admin/enrollments/${r.id}/deactivate`, {
        method: 'POST',
      });
      toast.success(
        'Enrollment deactivated',
        `${r.student_name} no longer has active access to ${r.course_title}.`,
      );
      load(courseId);
    } catch (e) {
      toast.error(
        'Could not deactivate',
        e instanceof Error ? e.message : 'Deactivate failed',
      );
    }
    setDeactivatingId('');
  }

  async function remove() {
    if (!del) return;
    setDeleting(true);
    try {
      await api(`/api/admin/enrollments/${del.id}`, { method: 'DELETE' });
      toast.success(
        'Enrollment removed',
        `${del.student_name} was removed from ${del.course_title}.`,
      );
      setDel(null);
      load(courseId);
    } catch (e) {
      toast.error(
        'Could not remove enrollment',
        e instanceof Error ? e.message : 'Remove failed',
      );
    }
    setDeleting(false);
  }

  const filtered = rows.filter((r) => {
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    return [r.student_name, r.student_email, r.course_title].some((v) =>
      String(v || '')
        .toLowerCase()
        .includes(needle),
    );
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const activeCount = rows.filter((r) => r.status === 'active').length;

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
                People
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">
                Enrollments
              </h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Assign courses to students and manage their access.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Badge tone="violet" dot>
                  {rows.length} total
                </Badge>
                <Badge tone="teal" dot>
                  {activeCount} active
                </Badge>
                <Badge tone="pink" dot>
                  {rows.filter((r) => r.status === 'completed').length}{' '}
                  completed
                </Badge>
              </div>
            </div>
            <Float className="hidden shrink-0 sm:block">
              <StudentsArt className="w-32 lg:w-40" />
            </Float>
            <ButtonLink href="/admin/enrollments/new">
              <Plus className="h-4 w-4" /> New enrollment
            </ButtonLink>
          </div>
        </div>
      </FadeIn>

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 border-t-4 !border-t-pink-400 p-4">
          <SearchInput
            value={q}
            onChange={(v) => {
              setQ(v);
              setPage(1);
            }}
            placeholder="Search student or course…"
            className="w-full sm:w-80"
          />
          <div className="w-full sm:w-72">
            <Select
              value={courseId}
              onChange={(e) => changeCourse(e.target.value)}
              aria-label="Filter by course">
              <option value="">All courses</option>
              {courses.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </div>
          {!loading && !error && (
            <p
              className="ml-auto text-sm font-semibold text-slate-500"
              aria-live="polite">
              {filtered.length} enrollment{filtered.length === 1 ? '' : 's'} ·{' '}
              {activeCount} active
            </p>
          )}
        </Card>
      </FadeIn>

      {loading ? (
        <SkeletonRows count={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(courseId)} />
      ) : rows.length === 0 ? (
        <EmptyState
          illustration={
            <Float>
              <EmptyStudentsArt className="w-full" />
            </Float>
          }
          title="No enrollments yet"
          body={
            courseId
              ? 'No students are enrolled in this course yet. Enroll the first one.'
              : 'Enroll a student in a course so they can start learning.'
          }
          action={
            <ButtonLink href="/admin/enrollments/new">
              <Plus className="h-4 w-4" /> New enrollment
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
          title="No enrollments match your search"
          body="Try a different student name, email or course title."
          action={
            <Button variant="secondary" onClick={() => setQ('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <FadeIn>
          <TableShell>
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="bg-rainbow-soft">
                  <th className={thClass()}>Student</th>
                  <th className={thClass()}>Course</th>
                  <th className={thClass()}>Status</th>
                  <th className={thClass()}>Enrolled</th>
                  <th className={thClass()}>Access dates</th>
                  <th className={`${thClass()} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((r: any, i: number) => (
                  <tr
                    key={r.id}
                    className={`group ${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                    <td className={tdClass}>
                      <span className="flex items-center gap-3">
                        <Avatar
                          name={r.student_name || '?'}
                          size={40}
                          className="transition duration-300"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-bold text-slate-800">
                            {r.student_name}
                          </span>
                          <span className="block truncate text-xs font-medium text-slate-400">
                            {r.student_email}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className={tdClass}>
                      <span className="flex items-center gap-2.5 font-semibold text-slate-700">
                        <span
                          className={`rounded-lg p-1.5 text-white shadow-card transition duration-300 ${gradFor(r.course_title)}`}>
                          <BookOpen className="h-3.5 w-3.5" />
                        </span>
                        {r.course_title}
                      </span>
                    </td>
                    <td className={tdClass}>
                      <Badge tone={statusTone(r.status)} dot>
                        {r.status}
                      </Badge>
                    </td>
                    <td className={`${tdClass} font-medium text-slate-500`}>
                      {fmtDate(r.enrolled_at)}
                    </td>
                    <td className={`${tdClass} font-medium text-slate-500`}>
                      {r.start_date ? fmtDate(r.start_date) : '-'} →{' '}
                      {r.end_date ? fmtDate(r.end_date) : '-'}
                    </td>
                    <td className={`${tdClass} text-right`}>
                      <span className="inline-flex items-center gap-1">
                        {r.status === 'active' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            loading={deactivatingId === r.id}
                            ariaLabel={`Deactivate ${r.student_name} in ${r.course_title}`}
                            onClick={() => deactivate(r)}>
                            <Ban className="h-3.5 w-3.5" /> Deactivate
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="!text-rose-600 hover:!bg-rose-50"
                          ariaLabel={`Remove ${r.student_name} from ${r.course_title}`}
                          onClick={() => setDel(r)}>
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </Button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableShell>
          <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
        </FadeIn>
      )}

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        title="Remove enrollment?"
        body={`Remove ${del?.student_name} from ${del?.course_title}? Their progress for this course is kept in history.`}
        confirmLabel="Remove"
        busy={deleting}
        onConfirm={remove}
      />
    </Shell>
  );
}
