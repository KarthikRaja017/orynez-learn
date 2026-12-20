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
  Info,
  ListVideo,
  Pencil,
  Play,
  StickyNote,
  Trash2,
  Trophy,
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
  Input,
  ProgressBar,
  Skeleton,
  Stagger,
  StaggerItem,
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

/* Rotating colorful palette */
const GRADIENTS = [
  'bg-violet-gradient',
  'bg-blue-gradient',
  'bg-teal-gradient',
  'bg-orange-gradient',
  'bg-pink-gradient',
  'bg-green-gradient',
  'bg-rainbow-gradient',
];
const SOFT_TILES = [
  'bg-violet-50 ring-violet-200',
  'bg-sky-50 ring-sky-200',
  'bg-teal-50 ring-teal-200',
  'bg-orange-50 ring-orange-200',
  'bg-pink-50 ring-pink-200',
  'bg-emerald-50 ring-emerald-200',
];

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
  const [tab, setTab] = useState<'notes' | 'resources'>('notes');
  const [railTab, setRailTab] = useState<'playlist' | 'bookmarks'>('playlist');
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
      <Breadcrumbs
        items={[
          { label: 'My Courses', href: '/my-courses' },
          { label: 'Course', href: `/learn/${ep.course_id}` },
          { label: ep.title },
        ]}
      />

      {adminPreview && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 ring-1 ring-inset ring-amber-200">
          <Eye className="h-5 w-5 shrink-0 text-amber-600" />
          <p className="min-w-0 flex-1 text-sm font-semibold text-amber-900">
            Admin preview - you are seeing the student view. Student actions are
            hidden; to change the video, use Admin → Courses → this course →
            Add/Edit episode.
          </p>
          <ButtonLink
            href={`/admin/courses/${ep.course_id}`}
            variant="secondary">
            Open in Admin
          </ButtonLink>
        </div>
      )}

      <div
        className={`grid grid-cols-[minmax(0,1fr)] items-start gap-6 ${
          theatre ? '' : 'xl:grid-cols-[minmax(0,1fr)_360px]'
        }`}>
        {/* ---------- Main column ---------- */}
        <div className="min-w-0">
          <FadeIn>
            {/* Player - signed in-app stream only; frame dark, chrome light */}
            <div ref={playerWrapRef} className="relative scroll-mt-28">
              <div
                aria-hidden
                className="bg-rainbow-gradient absolute -inset-2 rounded-[2.5rem] opacity-25 blur-2xl"
              />
              <div className="relative">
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
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
              <p className="flex min-w-0 max-w-2xl flex-1 items-start gap-2 text-xs leading-relaxed text-slate-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                {ep.stream?.available
                  ? 'Your position is saved automatically as you watch - leave anytime and this lesson continues exactly where you stopped. Watching 90% marks it complete. Press B to bookmark a moment.'
                  : 'Your completion, notes and bookmarks are always saved on Orynez Learn.'}
              </p>
              {ep.stream?.available && (
                <p
                  className="hidden shrink-0 items-center gap-2 text-[11px] font-bold text-slate-400 lg:flex"
                  aria-hidden>
                  <kbd className="rounded-md bg-white px-1.5 py-0.5 ring-1 ring-inset ring-line">
                    Space
                  </kbd>{' '}
                  play
                  <kbd className="rounded-md bg-white px-1.5 py-0.5 ring-1 ring-inset ring-line">
                    ←
                  </kbd>
                  <kbd className="rounded-md bg-white px-1.5 py-0.5 ring-1 ring-inset ring-line">
                    →
                  </kbd>{' '}
                  10s
                  <kbd className="rounded-md bg-white px-1.5 py-0.5 ring-1 ring-inset ring-line">
                    B
                  </kbd>{' '}
                  bookmark
                  <kbd className="rounded-md bg-white px-1.5 py-0.5 ring-1 ring-inset ring-line">
                    F
                  </kbd>{' '}
                  fullscreen
                </p>
              )}
            </div>
          </FadeIn>

          {/* Celebration */}
          {justCompleted && (
            <FadeIn className="mt-6">
              <Card className="ring-gradient relative overflow-hidden p-5 md:p-6">
                <div aria-hidden className="bg-rainbow-soft absolute inset-0" />
                <ConfettiBurst />
                <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                  <Float className="shrink-0">
                    {certificateId ? (
                      <TrophyArt className="w-40 sm:w-48" />
                    ) : (
                      <SuccessArt className="w-40 sm:w-48" />
                    )}
                  </Float>
                  <div className="min-w-0">
                    <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                      {certificateId ? 'Course complete' : 'Episode completed'}
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
                      {certificateId
                        ? 'You earned your certificate!'
                        : 'Nice work - lesson done.'}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {certificateId
                        ? `Certificate issued (ID: ${certificateId}). It is saved under My Certificates, ready to view and download.`
                        : 'Your progress has been updated. Keep going while the momentum is with you.'}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                      {certificateId && (
                        <ButtonLink
                          href="/certificates"
                          className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                          <Award className="h-4 w-4" /> View certificate
                        </ButtonLink>
                      )}
                      {nextId && (
                        <ButtonLink
                          href={`/watch/${nextId}`}
                          variant={certificateId ? 'secondary' : 'primary'}
                          className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                          Next lesson <ChevronRight className="h-4 w-4" />
                        </ButtonLink>
                      )}
                      <ButtonLink
                        href={`/learn/${ep.course_id}`}
                        variant="ghost">
                        Back to course
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </Card>
            </FadeIn>
          )}

          {/* Episode header */}
          <FadeIn delay={0.05} className="mt-6">
            <Card className="card-hover relative overflow-hidden p-5 hover:shadow-lift md:p-6">
              <div
                aria-hidden
                className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5"
              />
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    {currentIndex >= 0 && (
                      <Badge tone="violet">
                        Lesson {currentIndex + 1} of {curriculum.length}
                      </Badge>
                    )}
                    {currentItem?.chapter_title && (
                      <Badge tone="blue">
                        {currentItem.chapter_number
                          ? `Chapter ${currentItem.chapter_number} · `
                          : ''}
                        {currentItem.chapter_title}
                      </Badge>
                    )}
                    {resumeAt >= 5 && !completed && (
                      <Badge tone="pink">
                        <Play className="h-3 w-3 fill-current" /> Resume at{' '}
                        {fmtClock(resumeAt)}
                      </Badge>
                    )}
                    {ep.is_preview && (
                      <Badge tone="blue">
                        <Eye className="h-3 w-3" /> Preview episode
                      </Badge>
                    )}
                    {completed ? (
                      <Badge tone="green">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                      </Badge>
                    ) : (
                      <Badge tone="orange">
                        <Clock className="h-3.5 w-3.5" /> Not completed
                      </Badge>
                    )}
                  </div>
                  <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">
                    {ep.title}
                  </h1>
                  <p className="mt-2 inline-flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-500">
                    <span className="bg-orange-gradient rounded-lg p-1 text-white">
                      <Clock className="h-3.5 w-3.5" />
                    </span>
                    {fmtDuration(ep.duration_seconds)}
                    {ep.duration_seconds
                      ? ` · ${fmtTimestamp(ep.duration_seconds)} runtime`
                      : ''}
                    {curriculum.length > 0 && (
                      <span className="ml-2 inline-flex shrink-0 items-center gap-2">
                        <span className="block w-24 shrink-0">
                          <ProgressBar value={coursePct} height="h-1.5" />
                        </span>
                        <span className="whitespace-nowrap text-xs font-bold text-brand-700">
                          {completedCount}/{curriculum.length} lessons done
                        </span>
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">
                {ep.description ||
                  'No description has been added for this episode yet.'}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-line pt-5">
                {adminPreview ? (
                  <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-500">
                    <Eye className="h-4 w-4" /> Preview only - completion is a
                    student action
                  </span>
                ) : !completed ? (
                  <Button
                    size="lg"
                    loading={busy === 'complete'}
                    onClick={markComplete}>
                    <CheckCircle2 className="h-5 w-5" /> Mark as completed
                  </Button>
                ) : (
                  <motion.span
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    className="bg-green-gradient inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-card">
                    <Check className="h-4 w-4" strokeWidth={3} /> Completed
                  </motion.span>
                )}
                {!adminPreview && (
                  <Button variant="secondary" size="lg" onClick={addBookmark}>
                    <Bookmark className="h-5 w-5 text-pink-600" /> Bookmark
                  </Button>
                )}
                <div className="ml-auto flex gap-2.5">
                  {ep.prev_episode_id && (
                    <ButtonLink
                      href={`/watch/${ep.prev_episode_id}`}
                      variant="secondary"
                      size="lg"
                      className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                      <ChevronLeft className="h-5 w-5" />{' '}
                      <span className="hidden sm:inline">Previous</span>
                    </ButtonLink>
                  )}
                  {nextId && (
                    <ButtonLink
                      href={`/watch/${nextId}`}
                      variant="secondary"
                      size="lg"
                      className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                      <span className="hidden sm:inline">Next</span>{' '}
                      <ChevronRight className="h-5 w-5" />
                    </ButtonLink>
                  )}
                </div>
              </div>
            </Card>
          </FadeIn>

          {/* Notes / resources tabs */}
          <FadeIn delay={0.1} className="mt-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <Tabs
                value={tab}
                onChange={setTab}
                tabs={
                  adminPreview
                    ? [
                        {
                          value: 'resources',
                          label: 'Resources',
                          count: resources.length,
                        },
                      ]
                    : [
                        {
                          value: 'notes',
                          label: 'My notes',
                          count: notes.length,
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

            {tab === 'notes' && !adminPreview ? (
              <Card className="card-hover p-5 hover:shadow-lift md:p-6">
                <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                  <span className="bg-pink-gradient rounded-2xl p-2 text-white shadow-card">
                    <StickyNote className="h-5 w-5" />
                  </span>
                  Capture a thought
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Private notes for this lesson. Pin a note to a moment with a
                  timestamp, or press B in the player to bookmark with a name.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                  <Input
                    type="number"
                    min={0}
                    value={noteTs}
                    onChange={(e) => setNoteTs(e.target.value)}
                    placeholder="e.g. 125"
                    label="Timestamp (sec, optional)"
                    aria-label="Timestamp in seconds, optional"
                  />
                  <Textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Write a private note about this lesson…"
                    label="Note"
                    aria-label="Write a private note"
                  />
                </div>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Button
                    loading={busy === 'note'}
                    disabled={!note.trim()}
                    onClick={addNote}>
                    <StickyNote className="h-4 w-4" /> Save note
                  </Button>
                  <Button variant="secondary" onClick={addBookmark}>
                    <Bookmark className="h-4 w-4 text-pink-600" />
                    Bookmark at{' '}
                    {fmtTimestamp(
                      noteTs ? parseInt(noteTs) || 0 : Math.floor(playerTime),
                    )}
                  </Button>
                  {ep.stream?.available && (
                    <Button
                      variant="ghost"
                      onClick={() => setNoteTs(String(Math.floor(playerTime)))}>
                      <Clock className="h-4 w-4" /> Use current time (
                      {fmtClock(playerTime)})
                    </Button>
                  )}
                </div>

                <div className="mt-7 border-t border-line pt-5">
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
                    Saved notes{notes.length ? ` (${notes.length})` : ''}
                  </h3>
                  {notes.length === 0 ? (
                    <div className="mt-4">
                      <EmptyState
                        title="No notes yet for this episode"
                        body="Jot down key ideas, questions or timestamps while you watch - they will be saved here and under Notes & Saved."
                        illustration={
                          <Float>
                            <EmptyNotesArt className="w-full" />
                          </Float>
                        }
                      />
                    </div>
                  ) : (
                    <Stagger className="mt-4 space-y-3">
                      {notes.map((n, ni) => (
                        <StaggerItem key={n.id}>
                          <div
                            className={`rounded-2xl p-4 ring-1 ring-inset transition hover:-translate-y-0.5 hover:shadow-card ${SOFT_TILES[ni % SOFT_TILES.length]}`}>
                            <div className="flex items-start justify-between gap-3">
                              <p className="min-w-0 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                                {n.content}
                              </p>
                              {n.timestamp_seconds != null && (
                                <TimestampChip
                                  seconds={n.timestamp_seconds}
                                  tone={ni}
                                />
                              )}
                            </div>
                          </div>
                        </StaggerItem>
                      ))}
                    </Stagger>
                  )}
                </div>
              </Card>
            ) : (
              <Card className="card-hover p-5 hover:shadow-lift md:p-6">
                <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                  <span className="bg-blue-gradient rounded-2xl p-2 text-white shadow-card">
                    <Download className="h-5 w-5" />
                  </span>
                  Downloadable resources
                </h2>
                {resources.length === 0 ? (
                  <>
                    <Float slow className="mt-2">
                      <EmptyNotesArt className="mx-auto w-full max-w-[180px]" />
                    </Float>
                    <p className="text-center text-sm leading-relaxed text-slate-500">
                      No resources are attached to this episode yet. Slides,
                      worksheets or links from your instructor will appear here.
                    </p>
                  </>
                ) : (
                  <Stagger className="mt-4 space-y-3">
                    {resources.map((r, i) => {
                      const url = typeof r === 'string' ? r : r.url;
                      const title =
                        typeof r === 'string' ? r : r.title || r.url;
                      return (
                        <StaggerItem key={i}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className={`card-hover group flex items-center gap-3.5 rounded-2xl bg-white p-4 ring-1 ring-inset transition hover:shadow-lift ${SOFT_TILES[i % SOFT_TILES.length].split(' ')[1]}`}>
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-card transition ${GRADIENTS[i % GRADIENTS.length]}`}>
                              <FileText className="h-5 w-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold text-slate-900">
                                {title}
                              </span>
                              <span className="mt-0.5 block text-xs text-slate-500">
                                Opens in a new tab
                              </span>
                            </span>
                            <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-brand-600" />
                          </a>
                        </StaggerItem>
                      );
                    })}
                  </Stagger>
                )}
              </Card>
            )}
          </FadeIn>

          {/* Prev / next cards */}
          {(ep.prev_episode_id || nextId) && (
            <FadeIn delay={0.14} className="mt-6">
              <nav
                aria-label="Lesson navigation"
                className="grid gap-3 sm:grid-cols-2">
                {ep.prev_episode_id ? (
                  <Link
                    href={`/watch/${ep.prev_episode_id}`}
                    className="card-hover group relative overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-card transition hover:shadow-lift">
                    <span
                      aria-hidden
                      className="bg-blue-gradient absolute inset-y-0 left-0 w-1.5"
                    />
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-sky-700">
                      <ChevronLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" />{' '}
                      Previous lesson
                    </span>
                    <span className="mt-2 block truncate font-display text-[15px] font-bold text-slate-900">
                      {curriculum[currentIndex - 1]?.title ??
                        'Go to previous episode'}
                    </span>
                  </Link>
                ) : (
                  <span aria-hidden className="hidden sm:block" />
                )}
                {nextId && (
                  <Link
                    href={`/watch/${nextId}`}
                    className="card-hover group relative overflow-hidden rounded-2xl border border-line bg-white p-5 text-right shadow-card transition hover:shadow-lift">
                    <span
                      aria-hidden
                      className="bg-rainbow-gradient absolute inset-y-0 right-0 w-1.5"
                    />
                    <span className="gradient-text inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide">
                      Next lesson{' '}
                      <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-2 block truncate font-display text-[15px] font-bold text-slate-900">
                      {curriculum[currentIndex + 1]?.title ??
                        'Go to next episode'}
                    </span>
                  </Link>
                )}
              </nav>
            </FadeIn>
          )}
        </div>

        {/* ---------- Rail: Playlist | Bookmarks ---------- */}
        <aside
          className={`min-w-0 ${
            theatre
              ? ''
              : 'xl:sticky xl:top-24 xl:max-h-[calc(100vh-7.5rem)] xl:overflow-y-auto xl:pr-1'
          }`}>
          <FadeIn delay={0.08}>
            <Card className="card-hover relative overflow-hidden !p-0 hover:shadow-lift">
              <div
                aria-hidden
                className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5"
              />
              <div className="p-4 pb-3 pt-5 sm:p-5 sm:pb-3 sm:pt-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                    <span className="bg-violet-gradient rounded-xl p-1.5 text-white">
                      {railTab === 'playlist' ? (
                        <ListVideo className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4 fill-current" />
                      )}
                    </span>
                    {railTab === 'playlist' ? 'Playlist' : 'Bookmarks'}
                  </h2>
                  <Badge tone={railTab === 'playlist' ? 'violet' : 'pink'}>
                    {railTab === 'playlist'
                      ? currentIndex >= 0
                        ? `${currentIndex + 1} / ${curriculum.length}`
                        : `${curriculum.length} lessons`
                      : bookmarks.length}
                  </Badge>
                </div>
                <div className="mt-3.5">
                  <Tabs
                    value={railTab}
                    onChange={setRailTab}
                    tabs={[
                      {
                        value: 'playlist',
                        label: 'Playlist',
                        count: curriculum.length,
                      },
                      {
                        value: 'bookmarks',
                        label: 'Bookmarks',
                        count: bookmarks.length,
                      },
                    ]}
                  />
                </div>
                {railTab === 'playlist' && curriculum.length > 0 && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">Course progress</span>
                      <span className="tabular-nums text-brand-700">
                        {completedCount}/{curriculum.length} ·{' '}
                        {Math.round(coursePct)}%
                      </span>
                    </div>
                    <ProgressBar
                      value={coursePct}
                      height="h-2"
                      className="mt-1.5"
                    />
                  </div>
                )}
              </div>

              {railTab === 'playlist' ? (
                curriculum.length === 0 ? (
                  <p className="px-5 pb-5 text-sm text-slate-500">
                    No other lessons are listed for this course yet.
                  </p>
                ) : (
                  <ol
                    className={`space-y-1 overflow-y-auto px-3 pb-4 ${theatre ? 'max-h-[560px] sm:grid sm:grid-cols-2 sm:gap-x-2' : 'max-h-[480px]'}`}>
                    {curriculum.map((c, i) => {
                      const isCurrent = String(c.id) === String(episodeId);
                      const isDone = isCurrent ? completed : !!c.is_completed;
                      const inProgress =
                        !isDone && (c.resume_seconds ?? 0) >= 5;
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
                            <p className="px-3 pb-1 pt-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-600 first:pt-1">
                              {c.chapter_number
                                ? `Chapter ${c.chapter_number} · `
                                : ''}
                              {c.chapter_title}
                            </p>
                          )}
                          <Link
                            href={`/watch/${c.id}`}
                            aria-current={isCurrent ? 'page' : undefined}
                            className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition hover:translate-x-0.5 ${
                              isCurrent
                                ? 'bg-rainbow-gradient font-bold text-white shadow-glow'
                                : 'font-medium text-slate-700 hover:bg-brand-50 hover:text-slate-900'
                            }`}>
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition ${
                                isCurrent
                                  ? 'bg-white/25 text-white'
                                  : isDone
                                    ? 'bg-green-gradient text-white shadow-card'
                                    : `text-white shadow-card ${GRADIENTS[i % GRADIENTS.length]}`
                              }`}>
                              {isDone && !isCurrent ? (
                                <Check className="h-4 w-4" strokeWidth={3} />
                              ) : (
                                i + 1
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate">{c.title}</span>
                              {(inProgress ||
                                (c.duration_seconds ?? 0) > 0) && (
                                <span className="mt-1 flex items-center gap-2">
                                  {inProgress ? (
                                    <>
                                      <span
                                        className={`h-1 flex-1 overflow-hidden rounded-full ${isCurrent ? 'bg-white/30' : 'bg-brand-100'}`}>
                                        <span
                                          className={`block h-full rounded-full ${isCurrent ? 'bg-white' : 'bg-rainbow-gradient'}`}
                                          style={{
                                            width: `${Math.min(100, c.percent ?? 0)}%`,
                                          }}
                                        />
                                      </span>
                                      <span
                                        className={`shrink-0 text-[11px] font-bold tabular-nums ${isCurrent ? 'text-white/90' : 'text-brand-600'}`}>
                                        {fmtClock(c.resume_seconds ?? 0)}
                                        {(c.duration_seconds ?? 0) > 0
                                          ? ` / ${fmtClock(c.duration_seconds ?? 0)}`
                                          : ''}
                                      </span>
                                    </>
                                  ) : (
                                    <span
                                      className={`inline-flex items-center gap-1 text-[11px] font-bold tabular-nums ${isCurrent ? 'text-white/85' : 'text-slate-400'}`}>
                                      <Clock className="h-3 w-3" />{' '}
                                      {fmtDuration(c.duration_seconds ?? 0)}
                                    </span>
                                  )}
                                </span>
                              )}
                            </span>
                            {isCurrent ? (
                              <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide">
                                <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-white" />
                                {ep.stream?.available ? 'Playing' : 'Current'}
                              </span>
                            ) : isDone ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                )
              ) : (
                <div className="px-4 pb-4 sm:px-5">
                  {bookmarks.length === 0 ? (
                    <div className="pb-1 text-center">
                      <Float slow>
                        <NotesArt className="mx-auto w-full max-w-[160px]" />
                      </Float>
                      <p className="mt-1 font-display text-[15px] font-bold text-slate-900">
                        No bookmarks yet
                      </p>
                      <p className="mx-auto mt-1 max-w-[260px] text-sm leading-relaxed text-slate-500">
                        Press{' '}
                        <kbd className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-extrabold ring-1 ring-inset ring-line">
                          B
                        </kbd>{' '}
                        or the bookmark button in the player to save a named
                        moment - it appears here and as a marker on the seek
                        bar.
                      </p>
                    </div>
                  ) : (
                    <Stagger className="space-y-2.5">
                      {bookmarks.map((b, bi) => (
                        <StaggerItem key={b.id}>
                          <div
                            className={`group flex items-center gap-2.5 rounded-2xl px-3 py-2.5 ring-1 ring-inset transition hover:-translate-y-0.5 hover:shadow-card ${SOFT_TILES[bi % SOFT_TILES.length]}`}>
                            <button
                              type="button"
                              onClick={() => seekToBookmark(b)}
                              aria-label={`Play from ${fmtTimestamp(b.position_seconds)}: ${b.label}`}
                              className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                              <Bookmark className="h-4 w-4 shrink-0 fill-pink-500 text-pink-500" />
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
                                      void renameBookmark(
                                        b.id,
                                        editingBookmark.label,
                                      );
                                    if (e.key === 'Escape')
                                      setEditingBookmark(null);
                                  }}
                                  maxLength={120}
                                  aria-label="Bookmark label"
                                  className="h-9 min-w-0 flex-1 rounded-lg border border-brand-300 bg-white px-2.5 text-sm font-semibold text-slate-900 outline-none ring-4 ring-brand-100"
                                />
                              ) : (
                                <span
                                  title={b.label}
                                  className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
                                  {b.label}
                                </span>
                              )}
                              <TimestampChip
                                seconds={b.position_seconds}
                                tone={bi + 1}
                              />
                            </button>
                            {editingBookmark?.id === b.id ? (
                              <>
                                <button
                                  type="button"
                                  aria-label="Save bookmark name"
                                  onClick={() =>
                                    void renameBookmark(
                                      b.id,
                                      editingBookmark.label,
                                    )
                                  }
                                  className="shrink-0 rounded-full bg-emerald-500 p-1.5 text-white transition hover:bg-emerald-600 active:scale-95">
                                  <Check
                                    className="h-3.5 w-3.5"
                                    strokeWidth={3}
                                  />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Cancel rename"
                                  onClick={() => setEditingBookmark(null)}
                                  className="shrink-0 rounded-full bg-white p-1.5 text-slate-500 ring-1 ring-inset ring-line transition hover:text-slate-800 active:scale-95">
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : (
                              !adminPreview && (
                                <>
                                  <button
                                    type="button"
                                    aria-label={`Rename bookmark ${b.label}`}
                                    onClick={() =>
                                      setEditingBookmark({
                                        id: b.id,
                                        label: b.label,
                                      })
                                    }
                                    className="shrink-0 rounded-full p-1.5 text-slate-400 transition hover:bg-white hover:text-brand-600 active:scale-95">
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Delete bookmark ${b.label}`}
                                    onClick={() => void deleteBookmark(b.id)}
                                    className="shrink-0 rounded-full p-1.5 text-slate-400 transition hover:bg-white hover:text-rose-600 active:scale-95">
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </>
                              )
                            )}
                          </div>
                        </StaggerItem>
                      ))}
                    </Stagger>
                  )}
                  {!adminPreview && (
                    <Button
                      variant="secondary"
                      className="mt-4 w-full"
                      onClick={addBookmark}>
                      <Bookmark className="h-4 w-4 text-pink-600" />
                      Bookmark at{' '}
                      {fmtTimestamp(
                        noteTs ? parseInt(noteTs) || 0 : Math.floor(playerTime),
                      )}
                    </Button>
                  )}
                  {completed && !justCompleted && (
                    <p className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-3.5 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                      <Trophy className="h-4 w-4 shrink-0 text-amber-500" /> You
                      have completed this lesson.
                    </p>
                  )}
                </div>
              )}

              <div className="border-t border-line bg-slate-50/70 p-4">
                <ButtonLink
                  href={`/learn/${ep.course_id}`}
                  variant="secondary"
                  className="w-full transition hover:-translate-y-0.5 active:scale-[0.98]">
                  <ChevronLeft className="h-4 w-4" /> Back to course overview
                </ButtonLink>
              </div>
            </Card>
          </FadeIn>
        </aside>
      </div>
    </Shell>
  );
}
