'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  ClipboardCheck,
  Clock,
  Megaphone,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { api, fmtDate } from '@/lib/api';
import { Shell, PageHeader } from '@/components/layout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FadeIn,
  SkeletonRows,
  Tabs,
} from '@/components/ui';
import { useToast } from '@/components/toast';
import {
  AnnouncementArt,
  EmptyBellArt,
  Float,
} from '@/components/illustrations';

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  related_course_id?: string | null;
  related_episode_id?: string | null;
};

type Filter = 'all' | 'unread' | 'read';

/** Soft, cohesive icon styling per notification type. */
function typeStyle(type: string): {
  icon: typeof Bell;
  iconWrap: string;
  pillTone: 'violet' | 'blue' | 'teal' | 'amber' | 'pink' | 'slate';
  label: string;
} {
  const t = (type || '').toUpperCase();
  if (t.includes('CERT')) {
    return {
      icon: Award,
      iconWrap: 'bg-amber-50 text-amber-600 ring-amber-200/80',
      pillTone: 'amber',
      label: 'Certificate',
    };
  }
  if (t.includes('ANNOUNCE')) {
    return {
      icon: Megaphone,
      iconWrap: 'bg-violet-50 text-violet-600 ring-violet-200/80',
      pillTone: 'violet',
      label: 'Announcement',
    };
  }
  if (t.includes('EPISODE') || t.includes('LESSON') || t.includes('VIDEO')) {
    return {
      icon: PlayCircle,
      iconWrap: 'bg-sky-50 text-sky-600 ring-sky-200/80',
      pillTone: 'blue',
      label: 'New episode',
    };
  }
  if (t.includes('QUIZ') || t.includes('ASSESS') || t.includes('EXAM')) {
    return {
      icon: ClipboardCheck,
      iconWrap: 'bg-pink-50 text-pink-600 ring-pink-200/80',
      pillTone: 'pink',
      label: 'Assessment',
    };
  }
  if (t.includes('COURSE') || t.includes('ENROLL') || t.includes('ASSIGN')) {
    return {
      icon: BookOpen,
      iconWrap: 'bg-teal-50 text-teal-600 ring-teal-200/80',
      pillTone: 'teal',
      label: 'Course update',
    };
  }
  return {
    icon: Bell,
    iconWrap: 'bg-slate-100 text-slate-600 ring-slate-200/80',
    pillTone: 'slate',
    label: type ? type.replace(/_/g, ' ').toLowerCase() : 'Notification',
  };
}

function relativeTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fmtDate(iso);
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return fmtDate(iso);
}

function targetHref(n: NotificationItem): string | null {
  if (n.related_episode_id) return `/watch/${n.related_episode_id}`;
  if (n.related_course_id) return `/learn/${n.related_course_id}`;
  return null;
}

export default function NotificationsPage() {
  const toast = useToast();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api('/api/student/notifications')
      .then((d) => setItems(Array.isArray(d) ? (d as NotificationItem[]) : []))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const unread = useMemo(() => items.filter((n) => !n.is_read), [items]);
  const visible = useMemo(
    () =>
      items.filter((n) =>
        filter === 'all' ? true : filter === 'unread' ? !n.is_read : n.is_read,
      ),
    [items, filter],
  );

  async function markRead(id: string) {
    setMarkingId(id);
    try {
      await api(`/api/student/notifications/${id}/read`, { method: 'POST' });
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      );
    } catch (e) {
      toast.error(
        'Could not mark as read',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setMarkingId(null);
    }
  }

  async function markAllRead() {
    if (unread.length === 0) return;
    setMarkingAll(true);
    const results = await Promise.allSettled(
      unread.map((n) =>
        api(`/api/student/notifications/${n.id}/read`, { method: 'POST' }),
      ),
    );
    const doneIds = new Set(
      unread
        .filter((_, i) => results[i].status === 'fulfilled')
        .map((n) => n.id),
    );
    setItems((prev) =>
      prev.map((n) => (doneIds.has(n.id) ? { ...n, is_read: true } : n)),
    );
    setMarkingAll(false);
    if (doneIds.size === unread.length) {
      toast.success('All caught up', 'Every notification is marked as read.');
    } else {
      toast.error(
        'Some could not be marked read',
        `${doneIds.size} of ${unread.length} updated. Please try again.`,
      );
    }
  }

  return (
    <Shell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <PageHeader
            tone="light"
            eyebrow="Student portal"
            title="Notifications"
            subtitle="Course assignments, new episodes, announcements and certificates — everything new in your learning."
            actions={
              unread.length > 0 ? (
                <Button
                  variant="light"
                  onClick={markAllRead}
                  loading={markingAll}>
                  {!markingAll && <CheckCheck className="h-4 w-4 text-brand-700" />}
                  {markingAll ? 'Marking…' : `Mark all read (${unread.length})`}
                </Button>
              ) : undefined
            }
          />
        </div>
        <Float className="hidden w-32 shrink-0 sm:block lg:w-40">
          <AnnouncementArt className="h-auto w-full" />
        </Float>
      </div>

      {loading ? (
        <SkeletonRows count={5} tone="light" />
      ) : error ? (
        <ErrorState tone="light" message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState
          tone="light"
          illustration={<EmptyBellArt className="h-auto w-full" />}
          title="No notifications yet"
          body="When something new happens in your courses — a new episode, an announcement or a certificate — it will show up here."
        />
      ) : (
        <FadeIn>
          <Card className="overflow-hidden border border-slate-200/80 bg-white shadow-card">
            {/* Toolbar header inside the unified inbox card */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3.5 sm:px-6">
              <Tabs<Filter>
                tone="light"
                value={filter}
                onChange={setFilter}
                tabs={[
                  { value: 'all', label: 'All', count: items.length },
                  { value: 'unread', label: 'Unread', count: unread.length },
                  {
                    value: 'read',
                    label: 'Read',
                    count: items.length - unread.length,
                  },
                ]}
              />
              {unread.length === 0 ? (
                <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
                  <Sparkles className="h-3.5 w-3.5" /> All caught up
                </p>
              ) : (
                <p className="text-xs font-semibold text-slate-500">
                  {unread.length} unread update{unread.length === 1 ? '' : 's'}
                </p>
              )}
            </div>

            {visible.length === 0 ? (
              <div className="px-6 py-12">
                <EmptyState
                  tone="light"
                  illustration={<EmptyBellArt className="h-auto w-full" />}
                  title={
                    filter === 'unread' ? 'Nothing unread' : 'No read notifications yet'
                  }
                  body={
                    filter === 'unread'
                      ? 'You have read every notification. New updates will appear here.'
                      : 'Notifications you mark as read will appear here.'
                  }
                  action={
                    <Button variant="light" onClick={() => setFilter('all')}>
                      Show all notifications
                    </Button>
                  }
                />
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {visible.map((n) => {
                  const s = typeStyle(n.type);
                  const Icon = s.icon;
                  const href = targetHref(n);
                  return (
                    <li
                      key={n.id}
                      className={`group relative transition-colors ${
                        n.is_read
                          ? 'bg-white hover:bg-slate-50/80'
                          : 'bg-violet-50/45 hover:bg-violet-50/75'
                      }`}>
                      {!n.is_read && (
                        <span
                          aria-hidden
                          className="absolute inset-y-0 left-0 w-[3px] bg-brand-600"
                        />
                      )}
                      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:gap-4 sm:px-6 sm:py-5">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${s.iconWrap}`}>
                          <Icon className="h-5 w-5" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {!n.is_read && (
                              <span
                                aria-hidden
                                className="h-2 w-2 shrink-0 rounded-full bg-brand-600"
                              />
                            )}
                            <h2
                              className={`font-display text-[15px] leading-snug ${
                                n.is_read
                                  ? 'font-semibold text-slate-700'
                                  : 'font-extrabold text-slate-900'
                              }`}>
                              {n.title}
                            </h2>
                            <Badge tone={s.pillTone}>{s.label}</Badge>
                          </div>

                          <p
                            className={`mt-1.5 text-sm leading-relaxed ${
                              n.is_read ? 'text-slate-500' : 'text-slate-700'
                            }`}>
                            {n.message}
                          </p>

                          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-400">
                            <span
                              className="inline-flex items-center gap-1"
                              title={fmtDate(n.created_at)}>
                              <Clock className="h-3.5 w-3.5" />
                              {relativeTime(n.created_at)}
                            </span>
                            <span aria-hidden>·</span>
                            <span>{fmtDate(n.created_at)}</span>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end sm:pt-0.5">
                          {href && (
                            <Link
                              href={href}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-200 transition hover:bg-brand-50">
                              Open
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          {!n.is_read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="!px-2.5 !py-1.5 !text-xs !text-slate-600 hover:!bg-white hover:!text-brand-700"
                              loading={markingId === n.id}
                              onClick={() => markRead(n.id)}
                              ariaLabel={`Mark “${n.title}” as read`}>
                              {markingId !== n.id && (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              Mark read
                            </Button>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </FadeIn>
      )}
    </Shell>
  );
}
