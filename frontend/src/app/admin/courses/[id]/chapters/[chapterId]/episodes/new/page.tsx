'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle2, Clock, HardDrive, ListVideo, Play } from 'lucide-react';
import { api, fmtDuration } from '@/lib/api';
import { Shell, PageHeader } from '@/components/layout';
import { useToast } from '@/components/toast';
import {
  Badge,
  Breadcrumbs,
  Card,
  ErrorState,
  FadeIn,
  FormActions,
  FormSection,
  Input,
  Skeleton,
  Switch,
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

export default function AddEpisodePage() {
  const { id, chapterId } = useParams<{ id: string; chapterId: string }>();
  const router = useRouter();
  const toast = useToast();
  const [course, setCourse] = useState<any>(null);
  const [chapter, setChapter] = useState<any>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    episode_number: '1',
    drive_url: '',
    thumbnail_url: '',
    duration_seconds: '0',
    is_preview: false,
    is_published: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [thumbBroken, setThumbBroken] = useState(false);

  const load = useCallback(() => {
    setError('');
    api(`/api/admin/courses/${id}`)
      .then((c: any) => {
        setCourse(c);
        const ch = (c.chapters || []).find(
          (x: any) => String(x.id) === String(chapterId),
        );
        setChapter(ch || null);
        if (ch)
          setForm((f) => ({
            ...f,
            episode_number: String((ch.episodes?.length || 0) + 1),
          }));
        else setError('That chapter could not be found in this course.');
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : 'Failed to load course'),
      );
  }, [id, chapterId]);
  useEffect(() => {
    load();
  }, [load]);

  const trimmedUrl = form.drive_url.trim();
  const driveFileId =
    trimmedUrl.match(/\/file\/d\/([^/?#]+)/)?.[1] ||
    trimmedUrl.match(/[?&]id=([^&#]+)/)?.[1] ||
    (trimmedUrl.startsWith('local:') ? trimmedUrl : '');
  const durationSec = Number(form.duration_seconds) || 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = 'Give the episode a title.';
    if (!form.episode_number || Number(form.episode_number) < 1)
      next.episode_number = 'Episode number must be 1 or higher.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await api(`/api/admin/chapters/${chapterId}/episodes`, {
        method: 'POST',
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description,
          episode_number: Number(form.episode_number),
          drive_url: form.drive_url,
          thumbnail_url: form.thumbnail_url,
          duration_seconds: Number(form.duration_seconds) || 0,
          is_preview: form.is_preview,
          is_published: form.is_published,
        }),
      });
      toast.success(
        'Episode added',
        `"${form.title.trim()}" is now in ${chapter?.title || 'the chapter'}.`,
      );
      router.push(`/admin/courses/${id}`);
    } catch (err) {
      toast.error(
        'Could not add episode',
        err instanceof Error ? err.message : 'Failed to add episode',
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
          {
            label: chapter
              ? `Chapter ${chapter.chapter_number}: ${chapter.title}`
              : 'Chapter',
            href: `/admin/courses/${id}`,
          },
          { label: 'Add episode' },
        ]}
      />
      <PageHeader
        eyebrow="Course builder"
        title="Add episode"
        subtitle={
          chapter
            ? `A new video episode in "${chapter.title}".`
            : 'A new video episode.'
        }
        actions={
          <Float className="hidden md:block">
            <CoursesArt className="w-32" />
          </Float>
        }
      />
      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !course || !chapter ? (
        <div
          aria-busy="true"
          aria-label="Loading chapter"
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <FadeIn>
          <form
            onSubmit={submit}
            noValidate
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-6">
              <div className="rounded-[26px] bg-blue-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Episode details"
                  description="What students see in the episode list and player.">
                  <Input
                    label="Episode title"
                    required
                    value={form.title}
                    onChange={(e) => {
                      setForm({ ...form, title: e.target.value });
                      setErrors({ ...errors, title: '' });
                    }}
                    error={errors.title || undefined}
                    placeholder="e.g. Setting up your first FastAPI project"
                  />
                  <Textarea
                    label="Description"
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    hint="Optional - what this episode covers, resources mentioned, and so on."
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Episode number"
                      required
                      type="number"
                      min={1}
                      value={form.episode_number}
                      onChange={(e) => {
                        setForm({ ...form, episode_number: e.target.value });
                        setErrors({ ...errors, episode_number: '' });
                      }}
                      error={errors.episode_number || undefined}
                      hint="Position within the chapter. Pre-filled with the next number."
                    />
                    <Input
                      label="Duration (seconds)"
                      type="number"
                      min={0}
                      value={form.duration_seconds}
                      onChange={(e) =>
                        setForm({ ...form, duration_seconds: e.target.value })
                      }
                      hint={
                        durationSec > 0
                          ? `Shown to students as ${fmtDuration(durationSec)}.`
                          : 'Shown to students next to the episode.'
                      }
                    />
                  </div>
                </FormSection>
              </div>

              <div className="rounded-[26px] bg-teal-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Video source"
                  description="Episodes stream from Google Drive - paste the file's share link.">
                  <Input
                    label="Google Drive share link"
                    value={form.drive_url}
                    onChange={(e) =>
                      setForm({ ...form, drive_url: e.target.value })
                    }
                    placeholder="https://drive.google.com/file/d/…/view"
                    hint="The Drive file ID is extracted automatically. See docs/google-drive-setup.md for sharing setup."
                  />
                  {form.drive_url.trim() &&
                    (driveFileId ? (
                      <p className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-3 text-sm font-medium text-emerald-800 ring-1 ring-inset ring-emerald-100">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        <span className="min-w-0 break-all">
                          Drive file detected - ID{' '}
                          <span className="font-mono font-bold">
                            {driveFileId}
                          </span>
                        </span>
                      </p>
                    ) : (
                      <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3 text-sm font-medium text-amber-800 ring-1 ring-inset ring-amber-100">
                        <HardDrive className="mt-0.5 h-4 w-4 shrink-0" />
                        No Drive file ID found in that link yet - expected a
                        drive.google.com/file/d/… share URL.
                      </p>
                    ))}
                  <Input
                    label="Thumbnail URL (optional)"
                    value={form.thumbnail_url}
                    onChange={(e) => {
                      setForm({ ...form, thumbnail_url: e.target.value });
                      setThumbBroken(false);
                    }}
                    placeholder="https://…"
                  />
                </FormSection>
              </div>

              <div className="rounded-[26px] bg-pink-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Access"
                  description="Decide who can watch this episode and when.">
                  <Switch
                    checked={form.is_preview}
                    onChange={(v) => setForm({ ...form, is_preview: v })}
                    label="Free preview"
                    description="Anyone can watch this episode without enrolling - great for a course trailer or first lesson."
                  />
                  <Switch
                    checked={form.is_published}
                    onChange={(v) => setForm({ ...form, is_published: v })}
                    label="Published"
                    description="Visible to students immediately. Turn off to keep it as a hidden draft."
                  />
                </FormSection>
              </div>

              <FormActions
                onCancel={() => router.push(`/admin/courses/${id}`)}
                submitLabel="Add episode"
                submitting={saving}
              />
            </div>

            <div className="space-y-4 lg:sticky lg:top-24">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                Episode preview
              </p>
              <Card className="card-hover group overflow-hidden">
                <div className="h-1.5 w-full bg-rainbow-gradient" aria-hidden />
                <div className="relative overflow-hidden">
                  {form.thumbnail_url && !thumbBroken ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.thumbnail_url}
                      alt=""
                      onError={() => setThumbBroken(true)}
                      className="h-40 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="bg-rainbow-soft flex h-40 w-full items-center justify-center">
                      <span className="bg-brand-gradient flex h-14 w-14 animate-float items-center justify-center rounded-full text-white shadow-glow transition">
                        <Play className="h-6 w-6 fill-current" />
                      </span>
                    </div>
                  )}
                  <span className="absolute bottom-3 right-3 rounded-lg bg-ink-950/70 px-2 py-0.5 text-xs font-bold text-white backdrop-blur">
                    {durationSec > 0 ? fmtDuration(durationSec) : '-'}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap gap-1.5">
                    {form.is_preview && (
                      <Badge tone="teal" dot>
                        Free preview
                      </Badge>
                    )}
                    <Badge tone={form.is_published ? 'green' : 'orange'} dot>
                      {form.is_published ? 'Published' : 'Unpublished'}
                    </Badge>
                  </div>
                  <p className="mt-3 font-display font-bold leading-snug text-slate-900">
                    {form.episode_number || '-'}.{' '}
                    {form.title.trim() || 'Your episode title'}
                  </p>
                  {form.description.trim() && (
                    <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-slate-500">
                      {form.description}
                    </p>
                  )}
                  <p className="mt-3 flex items-center gap-2 text-[13px] font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-orange-500" />
                    {durationSec > 0
                      ? fmtDuration(durationSec)
                      : 'Duration not set'}
                    <span aria-hidden>·</span>
                    <HardDrive className="h-3.5 w-3.5 text-teal-600" />
                    {driveFileId ? 'Drive linked' : 'No Drive link yet'}
                  </p>
                </div>
              </Card>

              <Card className="p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
                  <ListVideo className="h-4 w-4 text-pink-600" />
                  Chapter {chapter.chapter_number}: {chapter.title}
                </p>
                {chapter.episodes?.length ? (
                  <ol className="mt-3 space-y-2">
                    {chapter.episodes.map((ep: any, i: number) => (
                      <li
                        key={ep.id}
                        className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm text-slate-600 transition ${HOVERS[i % HOVERS.length]}`}>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white ${GRADS[i % GRADS.length]}`}>
                          {ep.episode_number}
                        </span>
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {ep.title}
                        </span>
                        <span className="shrink-0 text-xs text-slate-400">
                          {fmtDuration(ep.duration_seconds)}
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    This will be the first episode in the chapter.
                  </p>
                )}
              </Card>
            </div>
          </form>
        </FadeIn>
      )}
    </Shell>
  );
}
