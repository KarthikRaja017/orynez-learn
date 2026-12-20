'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, BookOpen, Globe2, Megaphone } from 'lucide-react';
import { api } from '@/lib/api';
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
  Select,
  Skeleton,
  Textarea,
} from '@/components/ui';
import { AnnouncementArt, Float } from '@/components/illustrations';

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function NewAnnouncementPage() {
  const router = useRouter();
  const toast = useToast();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    message: '',
    scope: 'platform',
    course_id: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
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

  const course = courses.find((c) => String(c.id) === form.course_id);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = 'Give the announcement a title.';
    if (!form.message.trim()) next.message = 'Write the announcement message.';
    if (form.scope === 'course' && !form.course_id)
      next.course_id = 'Choose which course this announcement is for.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await api('/api/admin/announcements', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title.trim(),
          message: form.message,
          scope: form.scope,
          course_id: form.scope === 'course' ? form.course_id : null,
        }),
      });
      toast.success(
        'Announcement published',
        form.scope === 'platform'
          ? 'All students have been notified.'
          : `Students in ${course?.title || 'the course'} have been notified.`,
      );
      router.push('/admin/announcements');
    } catch (err) {
      toast.error(
        'Could not publish announcement',
        err instanceof Error ? err.message : 'Publish failed',
      );
      setSaving(false);
    }
  }

  return (
    <Shell admin>
      <Breadcrumbs
        items={[
          { label: 'Announcements', href: '/admin/announcements' },
          { label: 'New announcement' },
        ]}
      />
      <PageHeader
        eyebrow="Content"
        title="New announcement"
        subtitle="Publishing notifies the relevant students right away."
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <div
          aria-busy="true"
          aria-label="Loading courses"
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <FadeIn>
          <form
            onSubmit={submit}
            noValidate
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="min-w-0 space-y-6">
              <div className="rounded-[26px] bg-pink-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Announcement"
                  description="Keep it short and clear - students see this in their notifications.">
                  <Input
                    label="Title"
                    required
                    value={form.title}
                    onChange={(e) => {
                      setForm({ ...form, title: e.target.value });
                      setErrors({ ...errors, title: '' });
                    }}
                    error={errors.title || undefined}
                    placeholder="e.g. New live session this Saturday"
                  />
                  <Textarea
                    label="Message"
                    required
                    rows={6}
                    value={form.message}
                    onChange={(e) => {
                      setForm({ ...form, message: e.target.value });
                      setErrors({ ...errors, message: '' });
                    }}
                    error={errors.message || undefined}
                    hint={`${form.message.length} characters`}
                    placeholder="Tell students what is happening, when, and what they need to do."
                  />
                </FormSection>
              </div>

              <div className="rounded-[26px] bg-blue-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Audience"
                  description="Who receives this announcement.">
                  <div
                    className="grid gap-3 sm:grid-cols-2"
                    role="radiogroup"
                    aria-label="Audience">
                    {[
                      {
                        value: 'platform',
                        icon: Globe2,
                        title: 'All students',
                        body: 'Platform-wide - every student is notified.',
                      },
                      {
                        value: 'course',
                        icon: BookOpen,
                        title: 'One course only',
                        body: 'Only students enrolled in the chosen course.',
                      },
                    ].map((opt) => {
                      const active = form.scope === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setForm({ ...form, scope: opt.value })}
                          className={`group rounded-2xl border p-4 text-left transition duration-300 hover:-translate-y-0.5 active:scale-[0.99] ${
                            active
                              ? 'border-fuchsia-300 bg-rainbow-soft shadow-card ring-2 ring-fuchsia-100'
                              : 'border-line bg-white hover:border-brand-200 hover:bg-brand-50/40'
                          }`}>
                          <span
                            className={`inline-flex rounded-xl p-2 text-white shadow-card transition duration-300 ${
                              opt.value === 'platform'
                                ? 'bg-rainbow-gradient'
                                : 'bg-blue-gradient'
                            } ${active ? '' : 'opacity-70'}`}>
                            <opt.icon className="h-4.5 w-4.5" />
                          </span>
                          <span className="mt-2.5 block text-sm font-bold text-slate-800">
                            {opt.title}
                          </span>
                          <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-500">
                            {opt.body}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {form.scope === 'course' && (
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
                  )}
                </FormSection>
              </div>

              <FormActions
                onCancel={() => router.push('/admin/announcements')}
                submitLabel="Publish announcement"
                submitting={saving}
              />
            </div>

            {/* Live student preview */}
            <div className="space-y-4 lg:sticky lg:top-24">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                How students see it
              </p>
              <div className="overflow-hidden rounded-2xl bg-rainbow-soft shadow-card ring-1 ring-inset ring-brand-100">
                <div className="h-1.5 w-full bg-rainbow-gradient" aria-hidden />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <span className="rounded-lg bg-orange-gradient p-1.5 text-white shadow-card">
                        <Bell className="h-3.5 w-3.5 animate-pulse-dot rounded-full" />
                      </span>{' '}
                      Notifications
                    </p>
                    <Badge tone="orange">Just now</Badge>
                  </div>
                  <div className="mt-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-inset ring-line transition duration-300 hover:-translate-y-0.5">
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 rounded-xl bg-rainbow-gradient p-2.5 text-white shadow-glow">
                        <Megaphone className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-bold leading-snug text-slate-900">
                          {form.title.trim() || 'Announcement title'}
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                          {form.message.trim() ||
                            'Your announcement message will appear here for students.'}
                        </p>
                        <div className="mt-3">
                          {form.scope === 'platform' ? (
                            <Badge tone="pink">
                              <Globe2 className="h-3 w-3" /> Platform-wide
                            </Badge>
                          ) : (
                            <Badge tone="teal">
                              <BookOpen className="h-3 w-3" />{' '}
                              {course?.title || 'Select a course'}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 text-[13px] leading-relaxed text-slate-500">
                    {form.scope === 'platform'
                      ? 'Every student on Orynez Learn will be notified.'
                      : course
                        ? `Only students enrolled in ${course.title} will be notified.`
                        : 'Choose a course to target its enrolled students.'}
                  </p>
                </div>
              </div>
              <Card className="bg-rainbow-soft px-6 py-4">
                <Float>
                  <AnnouncementArt className="mx-auto w-full max-w-[180px]" />
                </Float>
              </Card>
            </div>
          </form>
        </FadeIn>
      )}
    </Shell>
  );
}
