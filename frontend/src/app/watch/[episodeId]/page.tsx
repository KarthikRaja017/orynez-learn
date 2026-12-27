'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Award,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  ListVideo,
  Pencil,
  Play,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { api, fmtDuration } from '@/lib/api';
import { Shell } from '@/components/layout';
import {
  Badge,
  Breadcrumbs,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  FadeIn,
  ProgressBar,
  Skeleton,
  Tabs,
  Textarea,
} from '@/components/ui';
import {
  ConfettiBurst,
  Float,
  NotesArt,
  SuccessArt,
  TrophyArt,
  EmptyNotesArt,
} from '@/components/illustrations';
import { useToast } from '@/components/toast';
import VideoPlayer, {
  fmtClock,
  type NextEpisode,
  type PlayerBookmark,
  type SaveResult,
  type StreamInfo,
  type VideoPlayerHandle,
} from './player';

type Resource = string | { url: string; title?: string };
type Note = { id: string; content: string; timestamp_seconds?: number | null };
type BookmarkItem = PlayerBookmark & {
  // legacy fields tolerated while older payloads roll out
  timestamp_seconds?: number | null;
  note?: string | null;
};

function normalizeBookmark(b: BookmarkItem): PlayerBookmark {
  const position = Math.max(
    0,
    Math.floor(b.position_seconds ?? b.timestamp_seconds ?? 0),
  );
  return {
    id: String(b.id),
    episode_id: b.episode_id,
    position_seconds: position,
    label: (
      b.label ||
      b.note ||
      `Bookmark at ${fmtTimestamp(position)}`
    ).trim(),
    created_at: b.created_at,
  };
}
const sortBookmarks = (list: PlayerBookmark[]) =>
  [...list].sort((a, b) => a.position_seconds - b.position_seconds);
type CurriculumItem = {
  id: string;
  title: string;
  is_completed?: boolean;
  chapter_title?: string;
  chapter_number?: number;
  episode_number?: number;
  duration_seconds?: number;
  progress_seconds?: number;
  resume_seconds?: number;
  percent?: number;
};
type Episode = {
  id: string;
  course_id: string;
  title: string;
  description?: string | null;
  duration_seconds: number;
  is_preview: boolean;
  stream?: StreamInfo | null;
  next_episode?: NextEpisode | null;
  resume_seconds?: number;
  progress?: {
    is_completed?: boolean;
    progress_seconds?: number;
    percent?: number;
    resume_seconds?: number;
  } | null;
  resources?: Resource[];
  notes?: Note[];
  bookmarks?: BookmarkItem[];
  prev_episode_id?: string | null;
  next_episode_id?: string | null;
  curriculum?: CurriculumItem[];
  viewer?: { roles: string[]; is_admin: boolean; admin_preview: boolean };
};

function fmtTimestamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(r).padStart(2, '0')}`;
}

function TimestampChip({
  seconds,
  tone = 0,
}: {
  seconds: number;
  tone?: number;
}) {
  const tones = [
    'bg-violet-100 text-violet-800 ring-violet-200',
    'bg-sky-100 text-sky-800 ring-sky-200',
    'bg-teal-100 text-teal-800 ring-teal-200',
    'bg-orange-100 text-orange-800 ring-orange-200',
    'bg-pink-100 text-pink-800 ring-pink-200',
  ];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums ring-1 ring-inset ${tones[tone % tones.length]}`}>
      <Clock className="h-3 w-3" />
      {fmtTimestamp(seconds)}
    </span>
  );
}

export default function WatchPage() {
  const params = useParams();
  const episodeId = String(params.episodeId ?? '');
  const toast = useToast();
  const [ep, setEp] = useState<Episode | null>(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [noteTs, setNoteTs] = useState('');
  const [completed, setCompleted] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [certificateId, setCertificateId] = useState('');
  const [busy, setBusy] = useState<'complete' | 'note' | null>(null);
  const [tab, setTab] = useState<'overview' | 'notes' | 'bookmarks' | 'resources'>('overview');
  const [playerTime, setPlayerTime] = useState(0);
  const [bookmarks, setBookmarks] = useState<PlayerBookmark[]>([]);
  const [theatre, setTheatre] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const playerRef = useRef<VideoPlayerHandle | null>(null);
  const playerWrapRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    try {
      const d = (await api(`/api/student/episodes/${episodeId}`)) as Episode;
      setEp(d);
      setBookmarks(sortBookmarks((d.bookmarks ?? []).map(normalizeBookmark)));
      setCompleted(d.progress?.is_completed || false);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load episode');
    }
  }, [episodeId]);

  useEffect(() => {
    load();
  }, [load]);

  // NOTE: opening a lesson must never save position 0 - that would wipe
  // the student's resume point. The player saves the real position while
  // playing, on pause, and on tab close; it restores it on return.
  const celebratedRef = useRef(false);
  const onPlayerSaved = useCallback(
    (r: SaveResult) => {
      if (r.auto_completed && !celebratedRef.current) {
        celebratedRef.current = true;
        setCompleted(true);
        setJustCompleted(true);
        if (r.certificate) {
          setCertificateId(r.certificate.certificate_id);
          toast.success(
            'Course complete!',
            'Your certificate has been issued - congratulations!',
          );
        } else {
          toast.success(
            'Lesson completed',
            'You watched 90% - marked complete automatically.',
          );
        }
      }
    },
    [toast],
  );

  async function markComplete() {
    setBusy('complete');
    try {
      const d = (await api(`/api/student/episodes/${episodeId}/complete`, {
        method: 'POST',
      })) as {
        certificate?: { certificate_id: string };
      };
      setCompleted(true);
      setJustCompleted(true);
      if (d.certificate) {
        setCertificateId(d.certificate.certificate_id);
        toast.success(
          'Course complete!',
          'Your certificate has been issued - congratulations!',
        );
      } else {
        toast.success('Episode completed', 'Your progress has been updated.');
      }
      load();
    } catch (e) {
      toast.error(
        'Could not mark complete',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setBusy(null);
    }
  }

  async function addNote() {
    if (!note.trim()) return;
    setBusy('note');
    try {
      await api('/api/student/notes', {
        method: 'POST',
        body: JSON.stringify({
          episode_id: episodeId,
          content: note,
          timestamp_seconds: noteTs ? parseInt(noteTs) : null,
        }),
      });
      setNote('');
      setNoteTs('');
      toast.success('Note saved', 'Find it anytime under Notes & Saved.');
      load();
    } catch (e) {
      toast.error(
        'Could not save note',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setBusy(null);
    }
  }

  /** Fresh signed stream URL for the player after expiry / a 403. */
  const refreshStream = useCallback(async (): Promise<string | null> => {
    const d = (await api(`/api/student/episodes/${episodeId}`)) as Episode;
    setEp((prev) =>
      prev ? { ...prev, stream: d.stream, next_episode: d.next_episode } : d,
    );
    return d.stream?.available ? d.stream.url : null;
  }, [episodeId]);

  /** Optimistic bookmark create; throws after rollback so the popover stays open. */
  const addBookmarkAt = useCallback(
    async (positionSeconds: number, label: string) => {
      const position = Math.max(0, Math.floor(positionSeconds));
      const tempId = `temp-${Date.now()}`;
      const optimistic: PlayerBookmark = {
        id: tempId,
        episode_id: episodeId,
        position_seconds: position,
        label,
      };
      setBookmarks((prev) => sortBookmarks([...prev, optimistic]));
      try {
        const created = (await api('/api/student/bookmarks', {
          method: 'POST',
          body: JSON.stringify({
            episode_id: episodeId,
            position_seconds: position,
            label,
          }),
        })) as BookmarkItem;
        const saved = normalizeBookmark({ ...optimistic, ...created });
        setBookmarks((prev) =>
          sortBookmarks(prev.map((b) => (b.id === tempId ? saved : b))),
        );
        toast.success(
          'Bookmarked',
          `“${saved.label}” saved at ${fmtTimestamp(position)}.`,
        );
      } catch (e) {
        setBookmarks((prev) => prev.filter((b) => b.id !== tempId));
        toast.error(
          'Could not bookmark',
          e instanceof Error ? e.message : 'Please try again.',
        );
        throw e;
      }
    },
    [episodeId, toast],
  );

  async function renameBookmark(id: string, label: string) {
    const clean = label.trim();
    if (!clean) return;
    const before = bookmarks;
    setBookmarks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, label: clean } : b)),
    );
    setEditingBookmark(null);
    try {
      await api(`/api/student/bookmarks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ label: clean }),
      });
      toast.success('Bookmark renamed', `Now called “${clean}”.`);
    } catch (e) {
      setBookmarks(before);
      toast.error(
        'Could not rename',
        e instanceof Error ? e.message : 'Please try again.',
      );
    }
  }

  async function deleteBookmark(id: string) {
    const before = bookmarks;
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
    if (editingBookmark?.id === id) setEditingBookmark(null);
    try {
      await api(`/api/student/bookmarks/${id}`, { method: 'DELETE' });
      toast.success('Bookmark removed', 'The saved moment has been removed.');
    } catch (e) {
      setBookmarks(before);
      toast.error(
        'Could not remove bookmark',
        e instanceof Error ? e.message : 'Please try again.',
      );
    }
  }

  function seekToBookmark(b: PlayerBookmark) {
    playerRef.current?.seekTo(b.position_seconds);
    playerWrapRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }

  /** Header / notes-form bookmark button: named popover in-player when the
   *  video is playing; a typed timestamp in the notes form saves directly. */
  function addBookmark() {
    if (noteTs) {
      void addBookmarkAt(
        parseInt(noteTs) || 0,
        `Bookmark at ${fmtTimestamp(parseInt(noteTs) || 0)}`,
      ).catch(() => undefined);
      return;
    }
    if (ep?.stream?.available) {
      playerWrapRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      playerRef.current?.openBookmark();
    } else {
      void addBookmarkAt(
        Math.floor(playerTime),
        `Bookmark at ${fmtTimestamp(Math.floor(playerTime))}`,
      ).catch(() => undefined);
    }
  }

  if (error) {
    return (
      <Shell>
        <Breadcrumbs
          items={[
            { label: 'My Courses', href: '/my-courses' },
            { label: 'Lesson' },
          ]}
        />
        <ErrorState message={error} onRetry={load} />
      </Shell>
    );
  }

  if (!ep) {
    return (
      <Shell>
        <div aria-busy="true" aria-label="Loading lesson">
          <Skeleton className="mb-4 h-5 w-72" />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <Skeleton className="aspect-video w-full !rounded-2xl" />
              <Skeleton className="h-52 w-full !rounded-2xl" />
            </div>
            <Skeleton className="h-96 w-full !rounded-2xl" />
          </div>
        </div>
      </Shell>
    );
  }

  const notes = ep.notes ?? [];
  const resources = ep.resources ?? [];
  const curriculum = ep.curriculum ?? [];
  const currentIndex = curriculum.findIndex(
    (c) => String(c.id) === String(episodeId),
  );
  const currentItem = currentIndex >= 0 ? curriculum[currentIndex] : undefined;
  const nextId: string | null =
    ep.next_episode?.id ?? ep.next_episode_id ?? null;
  const completedCount = curriculum.filter((c) =>
    String(c.id) === String(episodeId) ? completed : c.is_completed,
  ).length;
  const coursePct = curriculum.length
    ? (completedCount / curriculum.length) * 100
    : 0;
  const resumeAt = ep.resume_seconds ?? ep.progress?.resume_seconds ?? 0;
  // Admins browsing student screens are previewing: student-only actions
  // (mark complete, notes, bookmarks) are hidden in this view.
  const adminPreview = !!ep.viewer?.admin_preview;

  return (
    <Shell>
      {/* Compact top context strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5 text-sm">
          <Link
            href={`/learn/${ep.course_id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-violet-200/80 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700">
            <ChevronLeft className="h-3.5 w-3.5" />
            Course overview
          </Link>
          {currentItem?.chapter_title && (
            <span className="hidden truncate text-xs font-semibold text-slate-500 sm:inline">
              {currentItem.chapter_number
                ? `Ch ${currentItem.chapter_number} · `
                : ''}
              {currentItem.chapter_title}
            </span>
          )}
          {curriculum.length > 0 && currentIndex >= 0 && (
            <span className="lms-tabular inline-flex shrink-0 items-center gap-2 rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-brand-700 ring-1 ring-inset ring-violet-200/70">
              <span>
                Lesson {currentIndex + 1}/{curriculum.length}
              </span>
              <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-violet-200/80 sm:block">
                <span
                  className="bg-brand-gradient block h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, coursePct)}%` }}
                />
              </span>
              <span className="hidden sm:inline">{Math.round(coursePct)}%</span>
            </span>
          )}
        </div>
        {adminPreview && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-inset ring-amber-200">
              <Eye className="h-3.5 w-3.5" /> Admin preview
            </span>
            <ButtonLink
              href={`/admin/courses/${ep.course_id}`}
              variant="secondary"
              size="sm">
              Open in Admin
            </ButtonLink>
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-[minmax(0,1fr)] items-start gap-6 ${
          theatre ? '' : 'xl:grid-cols-[minmax(0,1fr)_360px]'
        }`}>
        {/* ---------- Main cinema column ---------- */}
        <div className="min-w-0">
          {/* Dark cinema frame */}
          <div
            ref={playerWrapRef}
            className="relative scroll-mt-24 overflow-hidden rounded-2xl bg-[#0c081c] ring-1 ring-violet-500/20 shadow-[0_24px_56px_-26px_rgba(18,11,45,0.68)]">
            <VideoPlayer
              ref={playerRef}
              key={ep.id}
              ep={{
                id: ep.id,
                title: ep.title,
                subtitle: currentItem?.chapter_title
                  ? `${currentItem.chapter_number ? `Chapter ${currentItem.chapter_number} · ` : ''}${currentItem.chapter_title}`
                  : null,
                course_id: ep.course_id,
                stream: ep.stream ?? null,
                next_episode: ep.next_episode ?? null,
                prev_episode_id: ep.prev_episode_id ?? null,
                resume_seconds: resumeAt,
              }}
              bookmarks={bookmarks}
              canBookmark={!adminPreview}
              theatre={theatre}
              onToggleTheatre={() => setTheatre((t) => !t)}
              certificateId={certificateId}
              onSaved={onPlayerSaved}
              onTimeUpdate={(s) =>
                setPlayerTime((prev) =>
                  Math.abs(prev - s) >= 1 ? s : prev,
                )
              }
              onAddBookmark={addBookmarkAt}
              onRefreshStream={refreshStream}
            />
          </div>

          {/* Quiet shortcut hint row */}
          {ep.stream?.available && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-semibold text-slate-400">
              <span>Auto-saved as you watch · 90% completes lesson</span>
              <span className="hidden items-center gap-2 lg:flex" aria-hidden>
                <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 ring-1 ring-inset ring-slate-200">
                  Space
                </kbd>{' '}
                play
                <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 ring-1 ring-inset ring-slate-200">
                  ←/→
                </kbd>{' '}
                10s
                <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 ring-1 ring-inset ring-slate-200">
                  B
                </kbd>{' '}
                bookmark
                <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 ring-1 ring-inset ring-slate-200">
                  F
                </kbd>{' '}
                fullscreen
              </span>
            </div>
          )}

          {/* Obsidian-violet completion celebration */}
          {justCompleted && (
            <FadeIn className="mt-5">
              <div className="lms-aurora-hero rounded-3xl p-6">
                <ConfettiBurst />
                <div className="relative z-10 flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                  <Float className="shrink-0">
                    {certificateId ? (
                      <TrophyArt className="w-32 sm:w-36" />
                    ) : (
                      <SuccessArt className="w-32 sm:w-36" />
                    )}
                  </Float>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-200">
                      {certificateId ? 'Course complete' : 'Lesson completed'}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                      {certificateId
                        ? 'You earned your certificate!'
                        : 'Nice work — lesson done.'}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-violet-100/80">
                      {certificateId
                        ? `Certificate ID: ${certificateId}. Saved under My Certificates.`
                        : 'Your progress is updated. Keep your streak going.'}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                      {certificateId && (
                        <Link
                          href="/certificates"
                          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#241357] transition hover:bg-violet-50">
                          <Award className="h-4 w-4 text-brand-700" /> View certificate
                        </Link>
                      )}
                      {nextId && (
                        <Link
                          href={`/watch/${nextId}`}
                          className="lms-hero-chip inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20">
                          Next lesson <ChevronRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          )}

          {/* Unified title & primary action bar */}
          <div className="mt-5 flex flex-col gap-4 border-b border-violet-200/55 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-slate-500">
                {completed ? (
                  <Badge tone="green">
                    <CheckCircle2 className="h-3 w-3" /> Completed
                  </Badge>
                ) : resumeAt >= 5 ? (
                  <Badge tone="violet">
                    <Play className="h-3 w-3 fill-current" /> Resume{' '}
                    {fmtClock(resumeAt)}
                  </Badge>
                ) : ep.is_preview ? (
                  <Badge tone="blue">
                    <Eye className="h-3 w-3" /> Preview
                  </Badge>
                ) : null}
                {currentItem?.chapter_title && (
                  <span>
                    {currentItem.chapter_number
                      ? `Chapter ${currentItem.chapter_number}`
                      : currentItem.chapter_title}
                  </span>
                )}
                {ep.duration_seconds > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {fmtDuration(ep.duration_seconds)}
                  </span>
                )}
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold leading-[1.12] tracking-[-0.025em] text-[#14102e] md:text-[30px]">
                {ep.title}
              </h1>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {adminPreview ? null : !completed ? (
                <Button
                  size="md"
                  loading={busy === 'complete'}
                  onClick={markComplete}>
                  <CheckCircle2 className="h-4 w-4" /> Mark complete
                </Button>
              ) : (
                <motion.span
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white shadow-sm">
                  <Check className="h-4 w-4" strokeWidth={3} /> Completed
                </motion.span>
              )}
              {!adminPreview && (
                <Button variant="secondary" size="md" onClick={addBookmark}>
                  <Bookmark className="h-4 w-4 text-brand-600" /> Bookmark
                </Button>
              )}
              {ep.prev_episode_id && (
                <ButtonLink
                  href={`/watch/${ep.prev_episode_id}`}
                  variant="secondary"
                  size="md"
                  className="!px-3">
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Prev</span>
                </ButtonLink>
              )}
              {nextId && (
                <ButtonLink
                  href={`/watch/${nextId}`}
                  variant="secondary"
                  size="md"
                  className="!px-3">
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="h-4 w-4" />
                </ButtonLink>
              )}
            </div>
          </div>

          {/* Unified Study Tabs: Overview | Notes | Bookmarks | Resources */}
          <div className="mt-5">
            <div className="no-scrollbar -mx-1 mb-4 overflow-x-auto px-1">
              <Tabs
                value={tab}
                onChange={setTab}
                tabs={
                  adminPreview
                    ? [
                        { value: 'overview', label: 'Overview' },
                        {
                          value: 'resources',
                          label: 'Resources',
                          count: resources.length,
                        },
                      ]
                    : [
                        { value: 'overview', label: 'Overview' },
                        {
                          value: 'notes',
                          label: 'Notes',
                          count: notes.length,
                        },
                        {
                          value: 'bookmarks',
                          label: 'Bookmarks',
                          count: bookmarks.length,
                        },
                        {
                          value: 'resources',
                          label: 'Resources',
                          count: resources.length,
                        },
                      ]
                }
              />
            </div>

            {tab === 'overview' && (
              <Card className="p-5 md:p-6">
                <h2 className="font-display text-base font-bold text-[#14102e]">
                  About this lesson
                </h2>
                <p className="mt-2.5 max-w-3xl whitespace-pre-line text-[15px] leading-relaxed text-slate-600">
                  {ep.description ||
                    'No description has been added for this episode yet.'}
                </p>
                {nextId && (
                  <div className="mt-6 border-t border-violet-100 pt-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      Up next
                    </p>
                    <Link
                      href={`/watch/${nextId}`}
                      className="group mt-2 flex items-center justify-between gap-4 rounded-xl border border-violet-200/60 bg-violet-50/45 p-4 transition hover:border-brand-300 hover:bg-violet-50">
                      <div className="min-w-0">
                        <p className="truncate font-display text-[15px] font-bold text-[#14102e] group-hover:text-brand-700">
                          {curriculum[currentIndex + 1]?.title ??
                            ep.next_episode?.title ??
                            'Continue to next lesson'}
                        </p>
                        {curriculum[currentIndex + 1]?.duration_seconds ? (
                          <p className="mt-0.5 text-xs font-semibold text-slate-500">
                            {fmtDuration(
                              curriculum[currentIndex + 1].duration_seconds ?? 0,
                            )}
                          </p>
                        ) : null}
                      </div>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand-700 shadow-sm transition group-hover:translate-x-0.5 group-hover:bg-brand-600 group-hover:text-white">
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </Link>
                  </div>
                )}
              </Card>
            )}

            {tab === 'notes' && !adminPreview && (
              <Card className="p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#14102e]">
                    <StickyNote className="h-4 w-4 text-brand-600" />
                    Private lesson notes
                  </h2>
                  {ep.stream?.available && (
                    <button
                      type="button"
                      onClick={() => setNoteTs(String(Math.floor(playerTime)))}
                      className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-brand-700 transition hover:bg-violet-100">
                      <Clock className="h-3.5 w-3.5" />
                      Pin at{' '}
                      {fmtClock(noteTs ? parseInt(noteTs) || 0 : playerTime)}
                    </button>
                  )}
                </div>

                <div className="mt-4">
                  <Textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Capture a key takeaway or question from this lesson…"
                    aria-label="Write a private note"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      {noteTs ? (
                        <button
                          type="button"
                          onClick={() => setNoteTs('')}
                          className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-1 text-brand-700">
                          @ {fmtTimestamp(parseInt(noteTs) || 0)}
                          <X className="h-3 w-3" />
                        </button>
                      ) : (
                        <span>Optional: click “Pin at” to attach a timestamp.</span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      loading={busy === 'note'}
                      disabled={!note.trim()}
                      onClick={addNote}>
                      <StickyNote className="h-3.5 w-3.5" /> Save note
                    </Button>
                  </div>
                </div>

                <div className="mt-6 border-t border-violet-100 pt-5">
                  {notes.length === 0 ? (
                    <EmptyState
                      title="No notes yet"
                      body="Your private notes for this lesson will appear here and under Notes & Saved."
                      illustration={<EmptyNotesArt className="w-36" />}
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {notes.map((n) => (
                        <div
                          key={n.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-violet-200/50 bg-violet-50/35 p-4">
                          <p className="min-w-0 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                            {n.content}
                          </p>
                          {n.timestamp_seconds != null && (
                            <TimestampChip seconds={n.timestamp_seconds} tone={0} />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            )}

            {tab === 'bookmarks' && !adminPreview && (
              <Card className="p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#14102e]">
                    <Bookmark className="h-4 w-4 text-brand-600" />
                    Saved moments
                  </h2>
                  <Button variant="secondary" size="sm" onClick={addBookmark}>
                    <Bookmark className="h-3.5 w-3.5 text-brand-600" />
                    Add at {fmtClock(playerTime)}
                  </Button>
                </div>

                {bookmarks.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      title="No bookmarks yet"
                      body="Press B while watching or click Add above to save a clickable timestamp on the seek bar."
                      illustration={<NotesArt className="w-36" />}
                    />
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-violet-100">
                    {bookmarks.map((b) => (
                      <div
                        key={b.id}
                        className="group flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                        <button
                          type="button"
                          onClick={() => seekToBookmark(b)}
                          aria-label={`Play from ${fmtTimestamp(b.position_seconds)}: ${b.label}`}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left">
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-extrabold tabular-nums text-brand-700 ring-1 ring-inset ring-violet-200/80 transition group-hover:bg-brand-600 group-hover:text-white">
                            <Play className="h-2.5 w-2.5 fill-current" />
                            {fmtTimestamp(b.position_seconds)}
                          </span>
                          {editingBookmark?.id === b.id ? (
                            <input
                              autoFocus
                              value={editingBookmark.label}
                              onChange={(e) =>
                                setEditingBookmark({
                                  id: b.id,
                                  label: e.target.value,
                                })
                              }
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter')
                                  void renameBookmark(b.id, editingBookmark.label);
                                if (e.key === 'Escape') setEditingBookmark(null);
                              }}
                              maxLength={120}
                              aria-label="Bookmark label"
                              className="h-9 min-w-0 flex-1 rounded-lg border border-brand-300 bg-white px-2.5 text-sm font-semibold text-slate-900 outline-none ring-4 ring-brand-100"
                            />
                          ) : (
                            <span
                              title={b.label}
                              className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800 group-hover:text-brand-700">
                              {b.label}
                            </span>
                          )}
                        </button>
                        {editingBookmark?.id === b.id ? (
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              aria-label="Save bookmark name"
                              onClick={() =>
                                void renameBookmark(b.id, editingBookmark.label)
                              }
                              className="rounded-lg bg-emerald-600 p-1.5 text-white transition hover:bg-emerald-700">
                              <Check className="h-3.5 w-3.5" strokeWidth={3} />
                            </button>
                            <button
                              type="button"
                              aria-label="Cancel rename"
                              onClick={() => setEditingBookmark(null)}
                              className="rounded-lg bg-slate-100 p-1.5 text-slate-600 transition hover:bg-slate-200">
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              aria-label={`Rename bookmark ${b.label}`}
                              onClick={() =>
                                setEditingBookmark({ id: b.id, label: b.label })
                              }
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-brand-700">
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete bookmark ${b.label}`}
                              onClick={() => void deleteBookmark(b.id)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {tab === 'resources' && (
              <Card className="p-5 md:p-6">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#14102e]">
                  <Download className="h-4 w-4 text-brand-600" />
                  Downloadable resources
                </h2>
                {resources.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      title="No resources attached"
                      body="Slides, worksheets or links added by your instructor will appear here."
                      illustration={<EmptyNotesArt className="w-36" />}
                    />
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-violet-100">
                    {resources.map((r, i) => {
                      const url = typeof r === 'string' ? r : r.url;
                      const title =
                        typeof r === 'string' ? r : r.title || r.url;
                      return (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-center gap-3.5 py-3.5 first:pt-1 last:pb-1">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-brand-700 ring-1 ring-inset ring-violet-200/70 transition group-hover:bg-brand-600 group-hover:text-white">
                            <FileText className="h-4.5 w-4.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-slate-900 group-hover:text-brand-700">
                              {title}
                            </span>
                            <span className="block text-xs text-slate-400">
                              Opens in a new tab
                            </span>
                          </span>
                          <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-brand-600" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>

        {/* ---------- Calm Curriculum-only Rail ---------- */}
        <aside
          className={`min-w-0 ${
            theatre
              ? ''
              : 'xl:sticky xl:top-20 xl:max-h-[calc(100vh-6.25rem)] xl:overflow-hidden'
          }`}>
          <Card className="flex flex-col overflow-hidden !p-0 xl:max-h-[calc(100vh-6.25rem)]">
            {/* Compact obsidian-violet curriculum header */}
            <div className="lms-aurora-hero shrink-0 px-5 py-4">
              <div className="relative z-10 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                  <ListVideo className="h-4 w-4 text-violet-200" />
                  Course curriculum
                </h2>
                <span className="lms-tabular rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {completedCount}/{curriculum.length}
                </span>
              </div>
              {curriculum.length > 0 && (
                <div className="relative z-10 mt-3 flex items-center gap-3">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                    <span
                      className="block h-full rounded-full bg-white transition-all duration-300"
                      style={{ width: `${Math.min(100, coursePct)}%` }}
                    />
                  </span>
                  <span className="lms-tabular text-[11px] font-bold text-violet-100">
                    {Math.round(coursePct)}%
                  </span>
                </div>
              )}
            </div>

            {curriculum.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No lessons listed for this course yet.
              </p>
            ) : (
              <ol
                className={`flex-1 space-y-1 overflow-y-auto p-3 ${
                  theatre
                    ? 'max-h-[520px] sm:grid sm:grid-cols-2 sm:gap-x-2 sm:space-y-0'
                    : 'max-h-[540px] xl:max-h-none'
                }`}>
                {curriculum.map((c, i) => {
                  const isCurrent = String(c.id) === String(episodeId);
                  const isDone = isCurrent ? completed : !!c.is_completed;
                  const inProgress = !isDone && (c.resume_seconds ?? 0) >= 5;
                  const showChapter =
                    c.chapter_title &&
                    (i === 0 ||
                      curriculum[i - 1].chapter_title !== c.chapter_title);
                  return (
                    <li
                      key={c.id}
                      className={
                        showChapter && theatre ? 'sm:col-span-2' : ''
                      }>
                      {showChapter && (
                        <p className="px-2.5 pb-1 pt-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400 first:pt-1">
                          {c.chapter_number
                            ? `Chapter ${c.chapter_number} · `
                            : ''}
                          {c.chapter_title}
                        </p>
                      )}
                      <Link
                        href={`/watch/${c.id}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm transition ${
                          isCurrent
                            ? 'bg-brand-gradient font-bold text-white shadow-[0_10px_22px_-10px_rgba(91,33,182,0.68)]'
                            : 'font-medium text-slate-700 hover:bg-violet-50/80 hover:text-[#14102e]'
                        }`}>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            isCurrent
                              ? 'bg-white/20 text-white'
                              : isDone
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'border border-slate-200 bg-white text-slate-500'
                          }`}>
                          {isDone && !isCurrent ? (
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          ) : isCurrent ? (
                            <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                          ) : (
                            i + 1
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] leading-snug">
                            {c.title}
                          </span>
                          {inProgress && (
                            <span
                              className={`mt-1 block h-1 w-full overflow-hidden rounded-full ${
                                isCurrent ? 'bg-white/25' : 'bg-violet-100'
                              }`}>
                              <span
                                className={`block h-full rounded-full ${
                                  isCurrent ? 'bg-white' : 'bg-brand-500'
                                }`}
                                style={{
                                  width: `${Math.min(100, c.percent ?? 0)}%`,
                                }}
                              />
                            </span>
                          )}
                        </span>
                        {(c.duration_seconds ?? 0) > 0 && (
                          <span
                            className={`lms-tabular shrink-0 text-[11px] font-semibold ${
                              isCurrent ? 'text-violet-100' : 'text-slate-400'
                            }`}>
                            {fmtClock(c.duration_seconds ?? 0)}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        </aside>
      </div>
    </Shell>
  );
}
