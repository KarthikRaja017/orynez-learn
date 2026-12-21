'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Eye,
  ImageIcon,
  Layers,
  User,
} from 'lucide-react';
import { api } from '@/lib/api';
import { courseImage } from '@/lib/images';
import { useToast } from '@/components/toast';
import {
  Badge,
  Card,
  FadeIn,
  FormActions,
  FormSection,
  Input,
  Select,
  Textarea,
} from '@/components/ui';
import { CoursesArt, Float } from '@/components/illustrations';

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
const CHECK_COLORS = [
  'text-emerald-500',
  'text-sky-500',
  'text-pink-500',
  'text-orange-500',
];

export type CourseFormValues = {
  title: string;
  subtitle: string;
  description: string;
  thumbnail_url: string;
  banner_url: string;
  category_id: string;
  instructor_name: string;
  difficulty: string;
  estimated_duration_minutes: string;
  status: string;
  visibility: string;
  learning_objectives: string;
  prerequisites: string;
  what_you_will_learn: string;
};

export const EMPTY_COURSE: CourseFormValues = {
  title: '',
  subtitle: '',
  description: '',
  thumbnail_url: '',
  banner_url: '',
  category_id: '',
  instructor_name: '',
  difficulty: 'Beginner',
  estimated_duration_minutes: '0',
  status: 'Draft',
  visibility: 'enrolled',
  learning_objectives: '',
  prerequisites: '',
  what_you_will_learn: '',
};

/** Map an API course object onto editable form values. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function courseToForm(c: any): CourseFormValues {
  return {
    ...EMPTY_COURSE,
    title: c.title || '',
    subtitle: c.subtitle || '',
    description: c.description || '',
    thumbnail_url: c.thumbnail_url || '',
    banner_url: c.banner_url || '',
    category_id: c.category_id || '',
    instructor_name: c.instructor_name || '',
    difficulty: c.difficulty || 'Beginner',
    estimated_duration_minutes: String(c.estimated_duration_minutes ?? 0),
    status: c.status || 'Draft',
    visibility: c.visibility || 'enrolled',
    learning_objectives: (c.learning_objectives || []).join('\n'),
    prerequisites: (c.prerequisites || []).join('\n'),
    what_you_will_learn: (c.what_you_will_learn || []).join('\n'),
  };
}

const lines = (s: string) =>
  s
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);
const errMsg = (e: unknown, fallback: string) =>
  e instanceof Error ? e.message : fallback;

function PreviewImage({
  src,
  fallback,
  alt,
  className,
}: {
  src: string;
  fallback: string;
  alt: string;
  className: string;
}) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  // Plain <img>: thumbnail/banner URLs are arbitrary admin-supplied hosts,
  // which next/image would reject without remotePatterns entries.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={!src || broken ? fallback : src}
      alt={alt}
      onError={() => setBroken(true)}
      className={className}
    />
  );
}

export function CourseForm({
  mode,
  courseId,
  initial,
  cancelHref,
}: {
  mode: 'create' | 'edit';
  courseId?: string;
  initial: CourseFormValues;
  cancelHref: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState<CourseFormValues>(initial);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [cats, setCats] = useState<any[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(initial),
    [form, initial],
  );

  useEffect(() => {
    api('/api/admin/categories')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((d: any) => setCats(Array.isArray(d) ? d : []))
      .catch(() => setCats([]));
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);

  const set =
    (key: keyof CourseFormValues) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((er) => ({ ...er, [key]: '' }));
    };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setErrors({ title: 'Give the course a title.' });
      toast.error('Title is required', 'Add a course title before saving.');
      return;
    }
    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle,
      description: form.description,
      thumbnail_url: form.thumbnail_url,
      banner_url: form.banner_url,
      category_id: form.category_id || null,
      instructor_name: form.instructor_name,
      difficulty: form.difficulty,
      estimated_duration_minutes: Number(form.estimated_duration_minutes) || 0,
      status: form.status,
      visibility: form.visibility,
      learning_objectives: lines(form.learning_objectives),
      prerequisites: lines(form.prerequisites),
      what_you_will_learn: lines(form.what_you_will_learn),
    };
    setSaving(true);
    try {
      if (mode === 'edit' && courseId) {
        await api(`/api/admin/courses/${courseId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        toast.success('Course updated', `"${payload.title}" has been saved.`);
        router.push(`/admin/courses/${courseId}`);
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const created: any = await api('/api/admin/courses', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast.success(
          'Course created',
          `"${payload.title}" is ready - add chapters and episodes next.`,
        );
        router.push(
          created?.id ? `/admin/courses/${created.id}` : '/admin/courses',
        );
      }
    } catch (err) {
      toast.error(
        mode === 'edit' ? 'Could not save course' : 'Could not create course',
        errMsg(err, 'Save failed'),
      );
      setSaving(false);
    }
  }

  const learnItems = lines(form.what_you_will_learn).slice(0, 4);
  const duration = Number(form.estimated_duration_minutes) || 0;

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="relative overflow-hidden rounded-2xl bg-rainbow-soft p-5 ring-1 ring-inset ring-brand-100 shadow-card xl:col-span-2">
        <div
          className="bg-dotgrid pointer-events-none absolute inset-0 opacity-50"
          aria-hidden
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1 basis-60">
            <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
              {mode === 'create' ? 'New course' : 'Edit course'}
            </p>
            <p className="mt-1 line-clamp-2 break-words font-display text-xl font-extrabold text-slate-900">
              {form.title.trim() || 'Design your next course'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge
                tone={
                  form.status === 'Published'
                    ? 'green'
                    : form.status === 'Archived'
                      ? 'slate'
                      : 'amber'
                }
                dot>
                {form.status}
              </Badge>
              <Badge tone="pink">{form.difficulty}</Badge>
              <Badge tone="teal">
                {form.visibility === 'public'
                  ? 'Public'
                  : form.visibility === 'hidden'
                    ? 'Hidden'
                    : 'Enrolled only'}
              </Badge>
              {duration > 0 && (
                <Badge tone="orange">
                  {Math.floor(duration / 60)}h {duration % 60}m
                </Badge>
              )}
            </div>
          </div>
          <Float className="hidden shrink-0 sm:block">
            <CoursesArt className="w-32 lg:w-40" />
          </Float>
        </div>
      </div>
      <div className="min-w-0 space-y-5">
        <FadeIn>
          <div className="rounded-[18px] bg-violet-gradient p-[1.5px] shadow-card">
            <FormSection
              title="Basics"
              description="How the course is named and introduced to students.">
              <Input
                label="Course title"
                required
                value={form.title}
                onChange={set('title')}
                error={errors.title || undefined}
                placeholder="e.g. Full-Stack Development with React & FastAPI"
              />
              <Input
                label="Subtitle"
                value={form.subtitle}
                onChange={set('subtitle')}
                hint="One short line shown under the title on the course card."
                placeholder="Build and ship production web apps, end to end"
              />
              <Textarea
                label="Description"
                rows={5}
                value={form.description}
                onChange={set('description')}
                hint="The full overview students read before enrolling."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Category"
                  value={form.category_id}
                  onChange={set('category_id')}>
                  <option value="">- None -</option>
                  {cats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Difficulty"
                  value={form.difficulty}
                  onChange={set('difficulty')}>
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                  <option>All Levels</option>
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Instructor name"
                  value={form.instructor_name}
                  onChange={set('instructor_name')}
                  placeholder="e.g. Karthik Raja"
                />
                <Input
                  label="Estimated duration (minutes)"
                  type="number"
                  min={0}
                  value={form.estimated_duration_minutes}
                  onChange={set('estimated_duration_minutes')}
                  hint={
                    duration > 0
                      ? `≈ ${Math.floor(duration / 60)}h ${duration % 60}m of content`
                      : 'Total watch time across all episodes.'
                  }
                />
              </div>
            </FormSection>
          </div>
        </FadeIn>

        <FadeIn delay={0.05}>
          <div className="rounded-[18px] bg-pink-gradient p-[1.5px] shadow-card">
            <FormSection
              title="Media"
              description="Artwork for the course card and detail page. Leave blank to use an auto image.">
              <Input
                label="Thumbnail URL"
                value={form.thumbnail_url}
                onChange={set('thumbnail_url')}
                placeholder="https://… (leave blank for auto image)"
              />
              <Input
                label="Banner URL"
                value={form.banner_url}
                onChange={set('banner_url')}
                placeholder="https://… (optional wide banner)"
              />
            </FormSection>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="rounded-[18px] bg-teal-gradient p-[1.5px] shadow-card">
            <FormSection
              title="Curriculum details"
              description="One point per line - each line becomes a bullet on the course page.">
              <Textarea
                label="What students will learn"
                rows={4}
                value={form.what_you_will_learn}
                onChange={set('what_you_will_learn')}
                placeholder={
                  'Build REST APIs with FastAPI\nModel data in PostgreSQL\nDeploy to production'
                }
              />
              <Textarea
                label="Learning objectives"
                rows={4}
                value={form.learning_objectives}
                onChange={set('learning_objectives')}
                placeholder={
                  'Design a normalised schema\nSecure endpoints with JWT'
                }
              />
              <Textarea
                label="Prerequisites"
                rows={3}
                value={form.prerequisites}
                onChange={set('prerequisites')}
                placeholder={'Basic Python\nA laptop with internet access'}
              />
            </FormSection>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="rounded-[18px] bg-orange-gradient p-[1.5px] shadow-card">
            <FormSection
              title="Publishing"
              description="Control whether students can see and open this course.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Status"
                  value={form.status}
                  onChange={set('status')}
                  hint={
                    form.status === 'Published'
                      ? 'Live for students now.'
                      : form.status === 'Archived'
                        ? 'Retired - hidden from new enrollments.'
                        : 'Work in progress - not visible to students.'
                  }>
                  <option>Draft</option>
                  <option>Published</option>
                  <option>Archived</option>
                </Select>
                <Select
                  label="Visibility"
                  value={form.visibility}
                  onChange={set('visibility')}
                  hint={
                    form.visibility === 'public'
                      ? 'Anyone can discover it (recommended).'
                      : form.visibility === 'hidden'
                        ? 'Only reachable by direct link.'
                        : 'Only enrolled students can open it.'
                  }>
                  <option value="enrolled">Enrolled students</option>
                  <option value="public">Public (recommended)</option>
                  <option value="hidden">Hidden</option>
                </Select>
              </div>
            </FormSection>
          </div>
        </FadeIn>

        <FormActions
          onCancel={() => router.push(cancelHref)}
          submitLabel={mode === 'edit' ? 'Save changes' : 'Create course'}
          submitting={saving}
        />
      </div>

      {/* Live preview */}
      <div className="space-y-4 xl:sticky xl:top-24">
        <p className="gradient-text flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em]">
          <Eye className="h-3.5 w-3.5" /> Student preview
        </p>
        <Card className="card-hover group overflow-hidden">
          <div
            className={`h-1.5 w-full ${gradFor(form.title || 'new-course')}`}
            aria-hidden
          />
          <div className="relative overflow-hidden">
            <PreviewImage
              src={form.banner_url || form.thumbnail_url}
              fallback={courseImage(form.title || 'new-course')}
              alt=""
              className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <span className="absolute left-3 top-3">
              <Badge
                tone={
                  form.status === 'Published'
                    ? 'green'
                    : form.status === 'Archived'
                      ? 'slate'
                      : 'amber'
                }
                dot>
                {form.status}
              </Badge>
            </span>
            {form.thumbnail_url && form.banner_url && (
              <PreviewImage
                src={form.thumbnail_url}
                fallback={courseImage(form.title || 'new-course')}
                alt=""
                className="absolute -bottom-6 left-4 h-16 w-24 rounded-xl border-2 border-white object-cover shadow-lift"
              />
            )}
          </div>
          <div className="p-5 pt-6">
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="pink">{form.difficulty}</Badge>
              <Badge tone="teal">
                {form.visibility === 'public'
                  ? 'Public'
                  : form.visibility === 'hidden'
                    ? 'Hidden'
                    : 'Enrolled only'}
              </Badge>
            </div>
            <h3 className="mt-3 line-clamp-2 break-words font-display text-lg font-bold leading-snug text-slate-900">
              {form.title.trim() || 'Your course title'}
            </h3>
            {form.subtitle.trim() && (
              <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500">
                {form.subtitle}
              </p>
            )}
            <div className="mt-4 space-y-1.5 text-sm text-slate-500">
              <p className="flex min-w-0 items-center gap-2">
                <User className="h-4 w-4 shrink-0 text-violet-600" />{' '}
                {form.instructor_name.trim() || 'Instructor to be announced'}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-orange-500" />{' '}
                {duration > 0
                  ? `${Math.floor(duration / 60)}h ${duration % 60}m estimated`
                  : 'Duration not set'}
              </p>
              <p className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-teal-600" />{' '}
                {cats.find((c) => String(c.id) === String(form.category_id))
                  ?.name || 'Uncategorised'}
              </p>
            </div>
            {learnItems.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-slate-800">
                  What you will learn
                </p>
                <ul className="mt-2 space-y-1.5">
                  {learnItems.map((item, i) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${CHECK_COLORS[i % CHECK_COLORS.length]}`}
                      />{' '}
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
        <Card className="flex items-start gap-3 bg-rainbow-soft p-4">
          <span className="rounded-xl bg-rainbow-gradient p-2 text-white shadow-glow">
            <ImageIcon className="h-4 w-4" />
          </span>
          <p className="text-sm leading-relaxed text-slate-500">
            {mode === 'create'
              ? 'After creating the course you will land in the course builder to add chapters and episodes.'
              : 'Changes apply immediately. Chapters and episodes are managed in the course builder.'}
          </p>
        </Card>
      </div>
    </form>
  );
}
