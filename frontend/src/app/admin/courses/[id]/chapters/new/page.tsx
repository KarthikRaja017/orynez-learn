'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Layers, ListVideo } from 'lucide-react';
import { api } from '@/lib/api';
import { courseImage } from '@/lib/images';
import { Shell, PageHeader } from '@/components/layout';
import { useToast } from '@/components/toast';
import {
  Breadcrumbs,
  Card,
  ErrorState,
  FadeIn,
  FormActions,
  FormSection,
  Input,
  Skeleton,
  Textarea,
} from '@/components/ui';
import { CoursesArt, Float } from '@/components/illustrations';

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
const SOFTS = [
  'bg-violet-50 ring-violet-100',
  'bg-sky-50 ring-sky-100',
  'bg-teal-50 ring-teal-100',
  'bg-emerald-50 ring-emerald-100',
  'bg-orange-50 ring-orange-100',
  'bg-pink-50 ring-pink-100',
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
const softFor = (seed: unknown) => SOFTS[hashOf(seed) % SOFTS.length];

export default function AddChapterPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [course, setCourse] = useState<any>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    chapter_number: '1',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setError('');
    api(`/api/admin/courses/${id}`)
      .then((c: any) => {
        setCourse(c);
        setForm((f) => ({
          ...f,
          chapter_number: String((c.chapters?.length || 0) + 1),
        }));
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : 'Failed to load course'),
      );
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = 'Give the chapter a title.';
    if (!form.chapter_number || Number(form.chapter_number) < 1)
      next.chapter_number = 'Chapter number must be 1 or higher.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await api(`/api/admin/courses/${id}/chapters`, {
        method: 'POST',
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description,
          chapter_number: Number(form.chapter_number),
        }),
      });
      toast.success(
        'Chapter added',
        `"${form.title.trim()}" is in the curriculum - add episodes next.`,
      );
      router.push(`/admin/courses/${id}`);
    } catch (err) {
      toast.error(
        'Could not add chapter',
        err instanceof Error ? err.message : 'Failed to add chapter',
      );
      setSaving(false);
    }
  }

  return (
    <Shell admin>
      <Breadcrumbs
        items={[
          { label: 'Courses', href: '/admin/courses' },
          { label: course?.title || 'Course', href: `/admin/courses/${id}` },
          { label: 'Add chapter' },
        ]}
      />
      <PageHeader
        eyebrow="Course builder"
        title="Add chapter"
        subtitle={
          course
            ? `A new chapter for "${course.title}".`
            : 'A new chapter for this course.'
        }
        actions={
          <Float className="hidden md:block">
            <CoursesArt className="w-32" />
          </Float>
        }
      />
      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !course ? (
        <div
          aria-busy="true"
          aria-label="Loading course"
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <FadeIn>
          <form
            onSubmit={submit}
            noValidate
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-6">
              <div className="rounded-[26px] bg-violet-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Chapter details"
                  description="Chapters group related episodes - students see them as sections of the course.">
                  <Input
                    label="Chapter title"
                    required
                    value={form.title}
                    onChange={(e) => {
                      setForm({ ...form, title: e.target.value });
                      setErrors({ ...errors, title: '' });
                    }}
                    error={errors.title || undefined}
                    placeholder="e.g. Getting started with FastAPI"
                  />
                  <Textarea
                    label="Description"
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    hint="Optional - a line or two on what this chapter covers."
                  />
                  <div className="sm:max-w-56">
                    <Input
                      label="Chapter number"
                      required
                      type="number"
                      min={1}
                      value={form.chapter_number}
                      onChange={(e) => {
                        setForm({ ...form, chapter_number: e.target.value });
                        setErrors({ ...errors, chapter_number: '' });
                      }}
                      error={errors.chapter_number || undefined}
                      hint="Position in the curriculum. Pre-filled with the next number."
                    />
                  </div>
                </FormSection>
              </div>
              <FormActions
                onCancel={() => router.push(`/admin/courses/${id}`)}
                submitLabel="Add chapter"
                submitting={saving}
              />
            </div>

            <div className="space-y-4 lg:sticky lg:top-24">
              <Card className="card-hover group overflow-hidden">
                <div
                  className={`h-1.5 w-full ${gradFor(course.id)}`}
                  aria-hidden
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={course.thumbnail_url || courseImage(course.id)}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.src = courseImage(course.id);
                  }}
                  className="h-32 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="p-5">
                  <p className="font-display font-bold text-slate-900">
                    {course.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {course.category_name || 'Uncategorised'} ·{' '}
                    {course.instructor_name || 'Instructor TBA'}
                  </p>
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-violet-600" />
                      {course.chapters?.length || 0} existing chapter
                      {(course.chapters?.length || 0) === 1 ? '' : 's'}
                    </p>
                    <p className="flex items-center gap-2">
                      <ListVideo className="h-4 w-4 text-pink-600" />
                      This will be chapter {form.chapter_number || '-'}
                      {form.title.trim() ? `: "${form.title.trim()}"` : ''}
                    </p>
                  </div>
                </div>
              </Card>
              {(course.chapters?.length || 0) > 0 && (
                <Card className="p-5">
                  <p className="text-sm font-bold text-slate-800">
                    Current curriculum
                  </p>
                  <ol className="mt-3 space-y-2">
                    {course.chapters.map((ch: any, i: number) => (
                      <li
                        key={ch.id}
                        className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm text-slate-600 transition ${HOVERS[i % HOVERS.length]}`}>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white ${GRADS[i % GRADS.length]}`}>
                          {ch.chapter_number}
                        </span>
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {ch.title}
                        </span>
                        <span className="shrink-0 text-xs text-slate-400">
                          {ch.episodes?.length || 0} ep.
                        </span>
                      </li>
                    ))}
                  </ol>
                </Card>
              )}
            </div>
          </form>
        </FadeIn>
      )}
    </Shell>
  );
}
