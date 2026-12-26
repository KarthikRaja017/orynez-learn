'use client';

export const dynamic = 'force-dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Copy,
  Eye,
  Layers,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import { courseImage } from '@/lib/images';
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
  Select,
  SkeletonCards,
  Stagger,
  StaggerItem,
} from '@/components/ui';
import {
  CoursesArt,
  EmptyCoursesArt,
  EmptySearchArt,
  Float,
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
const statusTone = (s: string) =>
  s === 'Published'
    ? ('green' as const)
    : s === 'Archived'
      ? ('slate' as const)
      : ('amber' as const);

export default function AdminCourses() {
  const toast = useToast();
  const [courses, setCourses] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [del, setDel] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string>('');
  const firstLoad = useRef(true);

  const load = useCallback(async (query: string, st: string) => {
    setLoading(true);
    try {
      const d: any = await api(
        `/api/admin/courses?q=${encodeURIComponent(query)}${st ? `&status=${st}` : ''}`,
      );
      setCourses(Array.isArray(d) ? d : []);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load courses');
    }
    setLoading(false);
  }, []);

  // Honour ?q= from the top-bar search, then live-search with a small debounce.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('q') || '';
    setQ(v);
    load(v, '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    const t = window.setTimeout(() => load(q, status), 350);
    return () => window.clearTimeout(t);
  }, [q, status, load]);

  async function duplicate(c: any) {
    setBusyId(`dup-${c.id}`);
    try {
      await api(`/api/admin/courses/${c.id}/duplicate`, { method: 'POST' });
      toast.success(
        'Course duplicated',
        `A copy of "${c.title}" was created as a draft.`,
      );
      load(q, status);
    } catch (e) {
      toast.error(
        'Could not duplicate course',
        e instanceof Error ? e.message : 'Duplicate failed',
      );
    }
    setBusyId('');
  }

  async function togglePublish(c: any) {
    setBusyId(`pub-${c.id}`);
    try {
      await api(
        `/api/admin/courses/${c.id}/${c.status === 'Published' ? 'unpublish' : 'publish'}`,
        { method: 'POST' },
      );
      toast.success(
        c.status === 'Published' ? 'Course unpublished' : 'Course published',
        c.status === 'Published'
          ? `"${c.title}" is no longer live for students.`
          : `"${c.title}" is published. Assign students under Enrollments so they can access it.`,
      );
      load(q, status);
    } catch (e) {
      toast.error(
        'Could not update course',
        e instanceof Error ? e.message : 'Update failed',
      );
    }
    setBusyId('');
  }

  async function remove() {
    if (!del) return;
    setDeleting(true);
    try {
      await api(`/api/admin/courses/${del.id}`, { method: 'DELETE' });
      toast.success(
        'Course deleted',
        `"${del.title}" and its content were removed.`,
      );
      setDel(null);
      load(q, status);
    } catch (e) {
      toast.error(
        'Could not delete course',
        e instanceof Error ? e.message : 'Delete failed',
      );
    }
    setDeleting(false);
  }

  const filtering = q.trim() !== '' || status !== '';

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
                Courses
              </h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Create, publish and manage all courses.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Badge tone="violet" dot>
                  {courses.length} total
                </Badge>
                <Badge tone="teal" dot>
                  {courses.filter((c) => c.status === 'Published').length}{' '}
                  published
                </Badge>
                <Badge tone="orange" dot>
                  {courses.filter((c) => c.status === 'Draft').length} drafts
                </Badge>
              </div>
            </div>
            <Float className="hidden shrink-0 sm:block">
              <CoursesArt className="w-32 lg:w-40" />
            </Float>
            <ButtonLink href="/admin/courses/new">
              <Plus className="h-4 w-4" /> New course
            </ButtonLink>
          </div>
        </div>
      </FadeIn>

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 p-4">
          <SearchInput
            value={q}
            onChange={setQ}
            placeholder="Search courses…"
            className="w-full sm:w-80"
          />
          <div className="w-full sm:w-52">
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status">
              <option value="">All statuses</option>
              <option>Draft</option>
              <option>Published</option>
              <option>Archived</option>
            </Select>
          </div>
          {!loading && !error && (
            <p
              className="ml-auto text-sm font-semibold text-slate-500"
              aria-live="polite">
              {courses.length} course{courses.length === 1 ? '' : 's'}
              {filtering ? ' matching your filters' : ''}
            </p>
          )}
        </Card>
      </FadeIn>

      {loading ? (
        <SkeletonCards count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(q, status)} />
      ) : courses.length === 0 ? (
        filtering ? (
          <EmptyState
            illustration={
              <Float slow>
                <EmptySearchArt className="w-full" />
              </Float>
            }
            title="No courses match your filters"
            body="Try a different search term, or clear the status filter to see every course."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQ('');
                  setStatus('');
                }}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            illustration={
              <Float>
                <EmptyCoursesArt className="w-full" />
              </Float>
            }
            title="No courses yet"
            body="Create your first course to start teaching - add chapters and episodes in the builder."
            action={
              <ButtonLink href="/admin/courses/new">
                <Plus className="h-4 w-4" /> New course
              </ButtonLink>
            }
          />
        )
      ) : (
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c: any) => (
            <StaggerItem key={c.id} className="min-w-0">
              <Card className="card-hover group flex h-full flex-col overflow-hidden">
                <div
                  className={`h-1.5 w-full shrink-0 ${gradFor(`${c.id}-${c.title}`)}`}
                  aria-hidden
                />
                <div className="relative overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.thumbnail_url || courseImage(c.id)}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.src = courseImage(c.id);
                    }}
                    className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/45 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3">
                    <Badge tone={statusTone(c.status)} dot>
                      {c.status}
                    </Badge>
                  </span>
                  {c.category_name && (
                    <span className="absolute bottom-3 left-3">
                      <Badge tone={badgeFor(c.category_name)}>
                        {c.category_name}
                      </Badge>
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 break-words font-display text-lg font-bold leading-snug text-slate-900">
                    {c.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {c.category_name || 'Uncategorised'} ·{' '}
                    {c.instructor_name || 'Instructor TBA'}
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-violet-50 px-2 py-2.5 ring-1 ring-inset ring-violet-100 transition group-hover:-translate-y-0.5">
                      <p className="flex items-center justify-center gap-1 font-display text-base font-extrabold text-slate-900">
                        <Layers className="h-3.5 w-3.5 text-violet-600" />
                        {c.chapter_count}
                      </p>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Chapters
                      </p>
                    </div>
                    <div className="rounded-xl bg-sky-50 px-2 py-2.5 ring-1 ring-inset ring-sky-100 transition group-hover:-translate-y-0.5">
                      <p className="flex items-center justify-center gap-1 font-display text-base font-extrabold text-slate-900">
                        <PlayCircle className="h-3.5 w-3.5 text-sky-600" />
                        {c.episode_count}
                      </p>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Episodes
                      </p>
                    </div>
                    <div className="rounded-xl bg-teal-50 px-2 py-2.5 ring-1 ring-inset ring-teal-100 transition group-hover:-translate-y-0.5">
                      <p className="flex items-center justify-center gap-1 font-display text-base font-extrabold text-slate-900">
                        <Users className="h-3.5 w-3.5 text-teal-600" />
                        {c.enrollment_count}
                      </p>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Enrolled
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <ButtonLink href={`/admin/courses/${c.id}`} size="sm">
                      <BookOpen className="h-3.5 w-3.5" /> Manage
                    </ButtonLink>
                    <ButtonLink
                      href={`/admin/courses/${c.id}/edit`}
                      variant="secondary"
                      size="sm">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </ButtonLink>
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={busyId === `dup-${c.id}`}
                      onClick={() => duplicate(c)}>
                      <Copy className="h-3.5 w-3.5" /> Duplicate
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={busyId === `pub-${c.id}`}
                      onClick={() => togglePublish(c)}>
                      <Eye className="h-3.5 w-3.5" />{' '}
                      {c.status === 'Published' ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="!text-rose-600 hover:!bg-rose-50"
                      ariaLabel={`Delete ${c.title}`}
                      onClick={() => setDel(c)}>
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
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
        title="Delete course?"
        body={`Delete "${del?.title}"? All its chapters, episodes, enrollments and progress will be removed.`}
        busy={deleting}
        onConfirm={remove}
      />
    </Shell>
  );
}
