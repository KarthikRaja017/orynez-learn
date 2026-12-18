"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Award, Bookmark, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock,
  Download, ExternalLink, Eye, FileText, Info, Play, StickyNote, Trophy,
} from "lucide-react";
import { api, fmtDuration } from "@/lib/api";
import { Shell } from "@/components/layout";
import {
  Badge, Breadcrumbs, Button, ButtonLink, Card, EmptyState, ErrorState, FadeIn,
  Input, Skeleton, Stagger, StaggerItem, Tabs, Textarea,
} from "@/components/ui";
import {
  ConfettiBurst, Float, LoginArt, NotesArt, SuccessArt, TrophyArt, EmptyNotesArt,
} from "@/components/illustrations";
import { useToast } from "@/components/toast";
import VideoPlayer, { fmtClock, type SaveResult } from "./player";

type Resource = string | { url: string; title?: string };
type Note = { id: string; content: string; timestamp_seconds?: number | null };
type BookmarkItem = { id: string; timestamp_seconds?: number | null; note?: string | null };
type CurriculumItem = {
  id: string;
  title: string;
  is_completed?: boolean;
  chapter_title?: string;
  chapter_number?: number;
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
  playback_mode?: "stream" | "preview" | null;
  stream_url?: string | null;
  preview_url?: string | null;
  playback_token?: string | null;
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
  "bg-violet-gradient", "bg-blue-gradient", "bg-teal-gradient",
  "bg-orange-gradient", "bg-pink-gradient", "bg-green-gradient", "bg-rainbow-gradient",
];
const SOFT_TILES = [
  "bg-violet-50 ring-violet-200", "bg-sky-50 ring-sky-200", "bg-teal-50 ring-teal-200",
  "bg-orange-50 ring-orange-200", "bg-pink-50 ring-pink-200", "bg-emerald-50 ring-emerald-200",
];

function fmtTimestamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(r).padStart(2, "0")}`;
}

function TimestampChip({ seconds, tone = 0 }: { seconds: number; tone?: number }) {
  const tones = [
    "bg-violet-100 text-violet-800 ring-violet-200", "bg-sky-100 text-sky-800 ring-sky-200",
    "bg-teal-100 text-teal-800 ring-teal-200", "bg-orange-100 text-orange-800 ring-orange-200",
    "bg-pink-100 text-pink-800 ring-pink-200",
  ];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums ring-1 ring-inset ${tones[tone % tones.length]}`}>
      <Clock className="h-3 w-3" />
      {fmtTimestamp(seconds)}
    </span>
  );
}

export default function WatchPage() {
  const params = useParams();
  const episodeId = String(params.episodeId ?? "");
  const toast = useToast();
  const [ep, setEp] = useState<Episode | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [noteTs, setNoteTs] = useState("");
  const [completed, setCompleted] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [certificateId, setCertificateId] = useState("");
  const [busy, setBusy] = useState<"complete" | "note" | "bookmark" | null>(null);
  const [tab, setTab] = useState<"notes" | "resources">("notes");
  const [playerTime, setPlayerTime] = useState(0);

  const load = useCallback(async () => {
    try {
      const d = (await api(`/api/student/episodes/${episodeId}`)) as Episode;
      setEp(d);
      setCompleted(d.progress?.is_completed || false);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load episode");
    }
  }, [episodeId]);

  useEffect(() => { load(); }, [load]);

  // NOTE: opening a lesson must never save position 0 — that would wipe
  // the student's resume point. The player saves the real position while
  // playing, on pause, and on tab close; it restores it on return.
  const onPlayerSaved = useCallback(
    (r: SaveResult) => {
      if (r.auto_completed) {
        setCompleted(true);
        setJustCompleted(true);
        if (r.certificate) {
          setCertificateId(r.certificate.certificate_id);
          toast.success("Course complete!", "Your certificate has been issued — congratulations!");
        } else {
          toast.success("Lesson completed", "You watched 90% — marked complete automatically.");
        }
      }
    },
    [toast]
  );

  async function markComplete() {
    setBusy("complete");
    try {
      const d = (await api(`/api/student/episodes/${episodeId}/complete`, { method: "POST" })) as {
        certificate?: { certificate_id: string };
      };
      setCompleted(true);
      setJustCompleted(true);
      if (d.certificate) {
        setCertificateId(d.certificate.certificate_id);
        toast.success("Course complete!", "Your certificate has been issued — congratulations!");
      } else {
        toast.success("Episode completed", "Your progress has been updated.");
      }
      load();
    } catch (e) {
      toast.error("Could not mark complete", e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function addNote() {
    if (!note.trim()) return;
    setBusy("note");
    try {
      await api("/api/student/notes", {
        method: "POST",
        body: JSON.stringify({ episode_id: episodeId, content: note, timestamp_seconds: noteTs ? parseInt(noteTs) : null }),
      });
      setNote("");
      setNoteTs("");
      toast.success("Note saved", "Find it anytime under Notes & Saved.");
      load();
    } catch (e) {
      toast.error("Could not save note", e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function addBookmark() {
    setBusy("bookmark");
    const ts = noteTs ? parseInt(noteTs) : Math.floor(playerTime);
    try {
      await api("/api/student/bookmarks", {
        method: "POST",
        body: JSON.stringify({ episode_id: episodeId, timestamp_seconds: ts }),
      });
      toast.success("Bookmarked", `Saved at ${fmtTimestamp(ts)}.`);
      load();
    } catch (e) {
      toast.error("Could not bookmark", e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(null);
    }
  }

  if (error) {
    return (
      <Shell>
        <Breadcrumbs items={[{ label: "My Courses", href: "/my-courses" }, { label: "Lesson" }]} />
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
  const bookmarks = ep.bookmarks ?? [];
  const resources = ep.resources ?? [];
  const curriculum = ep.curriculum ?? [];
  const currentIndex = curriculum.findIndex((c) => String(c.id) === String(episodeId));
  // Admins browsing student screens are previewing: student-only actions
  // (mark complete, notes, bookmarks) are hidden, and Drive video upload
  // lives only in Admin -> Courses -> course -> Add episode.
  const adminPreview = !!ep.viewer?.admin_preview;

  return (
    <Shell>
      <Breadcrumbs
        items={[
          { label: "My Courses", href: "/my-courses" },
          { label: "Course", href: `/learn/${ep.course_id}` },
          { label: ep.title },
        ]}
      />

      {adminPreview && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 ring-1 ring-inset ring-amber-200">
          <Eye className="h-5 w-5 shrink-0 text-amber-600" />
          <p className="min-w-0 flex-1 text-sm font-semibold text-amber-900">
            Admin preview — you are seeing the student view. Student actions are hidden;
            to change the video, use Admin → Courses → this course → Add/Edit episode.
          </p>
          <ButtonLink href={`/admin/courses/${ep.course_id}`} variant="secondary">
            Open in Admin
          </ButtonLink>
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0">
          <FadeIn>
            {/* Player — the video frame stays dark, all chrome around it is light */}
            <div className="relative">
              <div
                aria-hidden
                className="bg-rainbow-gradient absolute -inset-2 rounded-[2.5rem] opacity-30 blur-2xl"
              />
              {ep.playback_mode ? (
                <VideoPlayer
                  key={ep.id}
                  ep={ep}
                  onSaved={onPlayerSaved}
                  onTimeUpdate={(s) => setPlayerTime((prev) => (Math.abs(prev - s) >= 1 ? s : prev))}
                />
              ) : (
                <div className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                  <div aria-hidden className="bg-rainbow-soft absolute inset-0" />
                  <div aria-hidden className="bg-dotgrid absolute inset-0 opacity-60" />
                  <div aria-hidden className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5" />
                  <div className="relative flex flex-col items-center justify-center px-6 py-8 text-center sm:py-10">
                    <Float>
                      <LoginArt className="w-full max-w-[300px]" />
                    </Float>
                    <span className="bg-rainbow-gradient -mt-2 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-glow">
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </span>
                    <p className="mt-4 font-display text-lg font-bold text-slate-900">No video linked yet</p>
                    <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
                      Your instructor has not attached a video to this episode. You can still take notes,
                      bookmark it, and mark it complete.
                    </p>
                  </div>
                </div>
              )}
            </div>
            <p className="mt-4 flex items-start gap-2 px-1 text-xs leading-relaxed text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
              {ep.playback_mode === "stream"
                ? "Your position is saved automatically as you watch — leave anytime and this lesson will continue exactly where you stopped. Watching 90% marks it complete."
                : ep.playback_mode === "preview"
                  ? "This lesson plays in the Google Drive preview player, so the exact position cannot be saved inside it. Your completion, notes and bookmarks are always saved on Orynez Learn — use “Mark as completed” when you finish."
                  : "Your completion, notes and bookmarks are always saved on Orynez Learn."}
            </p>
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
                      {certificateId ? "Course complete" : "Episode completed"}
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
                      {certificateId ? "You earned your certificate!" : "Nice work — lesson done."}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {certificateId
                        ? `Certificate issued (ID: ${certificateId}). It is saved under My Certificates, ready to view and download.`
                        : "Your progress has been updated. Keep going while the momentum is with you."}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                      {certificateId && (
                        <ButtonLink href="/certificates" className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                          <Award className="h-4 w-4" /> View certificate
                        </ButtonLink>
                      )}
                      {ep.next_episode_id && (
                        <ButtonLink href={`/watch/${ep.next_episode_id}`} variant={certificateId ? "secondary" : "primary"} className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                          Next lesson <ChevronRight className="h-4 w-4" />
                        </ButtonLink>
                      )}
                      <ButtonLink href={`/learn/${ep.course_id}`} variant="ghost">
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
              <div aria-hidden className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5" />
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    {currentIndex >= 0 && (
                      <Badge tone="violet">Lesson {currentIndex + 1} of {curriculum.length}</Badge>
                    )}
                    {ep.is_preview && (
                      <Badge tone="blue"><Eye className="h-3 w-3" /> Preview episode</Badge>
                    )}
                    {completed ? (
                      <Badge tone="green"><CheckCircle2 className="h-3.5 w-3.5" /> Completed</Badge>
                    ) : (
                      <Badge tone="orange"><Clock className="h-3.5 w-3.5" /> Not completed</Badge>
                    )}
                  </div>
                  <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">
                    {ep.title}
                  </h1>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500">
                    <span className="bg-orange-gradient rounded-lg p-1 text-white"><Clock className="h-3.5 w-3.5" /></span>
                    {fmtDuration(ep.duration_seconds)}
                    {ep.duration_seconds ? ` · ${fmtTimestamp(ep.duration_seconds)} runtime` : ""}
                  </p>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">
                {ep.description || "No description has been added for this episode yet."}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-line pt-5">
                {adminPreview ? (
                  <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-500">
                    <Eye className="h-4 w-4" /> Preview only — completion is a student action
                  </span>
                ) : !completed ? (
                  <Button size="lg" loading={busy === "complete"} onClick={markComplete}>
                    <CheckCircle2 className="h-5 w-5" /> Mark as completed
                  </Button>
                ) : (
                  <motion.span
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 18 }}
                    className="bg-green-gradient inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-card"
                  >
                    <Check className="h-4 w-4" strokeWidth={3} /> Completed
                  </motion.span>
                )}
                {!adminPreview && (
                  <Button variant="secondary" size="lg" loading={busy === "bookmark"} onClick={addBookmark}>
                    <Bookmark className="h-5 w-5 text-pink-600" /> Bookmark
                  </Button>
                )}
                <div className="ml-auto flex gap-2.5">
                  {ep.prev_episode_id && (
                    <ButtonLink href={`/watch/${ep.prev_episode_id}`} variant="secondary" size="lg" className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                      <ChevronLeft className="h-5 w-5" /> <span className="hidden sm:inline">Previous</span>
                    </ButtonLink>
                  )}
                  {ep.next_episode_id && (
                    <ButtonLink href={`/watch/${ep.next_episode_id}`} variant="secondary" size="lg" className="transition hover:-translate-y-0.5 active:scale-[0.98]">
                      <span className="hidden sm:inline">Next</span> <ChevronRight className="h-5 w-5" />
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
                tabs={adminPreview
                  ? [{ value: "resources", label: "Resources", count: resources.length }]
                  : [
                      { value: "notes", label: "My notes", count: notes.length },
                      { value: "resources", label: "Resources", count: resources.length },
                    ]}
              />
            </div>

            {tab === "notes" && !adminPreview ? (
              <Card className="card-hover p-5 hover:shadow-lift md:p-6">
                <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                  <span className="bg-pink-gradient rounded-2xl p-2 text-white shadow-card"><StickyNote className="h-5 w-5" /></span>
                  Capture a thought
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Private notes for this lesson. Add a timestamp in seconds to pin the note — or a bookmark — to a moment.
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
                  <Button loading={busy === "note"} disabled={!note.trim()} onClick={addNote}>
                    <StickyNote className="h-4 w-4" /> Save note
                  </Button>
                  <Button variant="secondary" loading={busy === "bookmark"} onClick={addBookmark}>
                    <Bookmark className="h-4 w-4 text-pink-600" />
                    Bookmark at {fmtTimestamp(noteTs ? parseInt(noteTs) || 0 : Math.floor(playerTime))}
                  </Button>
                  {ep.playback_mode === "stream" && (
                    <Button
                      variant="ghost"
                      onClick={() => setNoteTs(String(Math.floor(playerTime)))}
                    >
                      <Clock className="h-4 w-4" /> Use current time ({fmtClock(playerTime)})
                    </Button>
                  )}
                </div>

                <div className="mt-7 border-t border-line pt-5">
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
                    Saved notes{notes.length ? ` (${notes.length})` : ""}
                  </h3>
                  {notes.length === 0 ? (
                    <div className="mt-4">
                      <EmptyState
                        title="No notes yet for this episode"
                        body="Jot down key ideas, questions or timestamps while you watch — they will be saved here and under Notes & Saved."
                        illustration={<Float><EmptyNotesArt className="w-full" /></Float>}
                      />
                    </div>
                  ) : (
                    <Stagger className="mt-4 space-y-3">
                      {notes.map((n, ni) => (
                        <StaggerItem key={n.id}>
                          <div className={`rounded-2xl p-4 ring-1 ring-inset transition hover:-translate-y-0.5 hover:shadow-card ${SOFT_TILES[ni % SOFT_TILES.length]}`}>
                            <div className="flex items-start justify-between gap-3">
                              <p className="min-w-0 whitespace-pre-line text-sm leading-relaxed text-slate-700">{n.content}</p>
                              {n.timestamp_seconds != null && <TimestampChip seconds={n.timestamp_seconds} tone={ni} />}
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
                  <span className="bg-blue-gradient rounded-2xl p-2 text-white shadow-card"><Download className="h-5 w-5" /></span>
                  Downloadable resources
                </h2>
                {resources.length === 0 ? (
                  <>
                    <Float slow className="mt-2">
                      <EmptyNotesArt className="mx-auto w-full max-w-[180px]" />
                    </Float>
                    <p className="text-center text-sm leading-relaxed text-slate-500">
                      No resources are attached to this episode yet. Slides, worksheets or links from your
                      instructor will appear here.
                    </p>
                  </>
                ) : (
                  <Stagger className="mt-4 space-y-3">
                    {resources.map((r, i) => {
                      const url = typeof r === "string" ? r : r.url;
                      const title = typeof r === "string" ? r : r.title || r.url;
                      return (
                        <StaggerItem key={i}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className={`card-hover group flex items-center gap-3.5 rounded-2xl bg-white p-4 ring-1 ring-inset transition hover:shadow-lift ${SOFT_TILES[i % SOFT_TILES.length].split(" ")[1]}`}
                          >
                            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-card transition ${GRADIENTS[i % GRADIENTS.length]}`}>
                              <FileText className="h-5 w-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold text-slate-900">{title}</span>
                              <span className="mt-0.5 block text-xs text-slate-500">Opens in a new tab</span>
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
          {(ep.prev_episode_id || ep.next_episode_id) && (
            <FadeIn delay={0.14} className="mt-6">
              <nav aria-label="Lesson navigation" className="grid gap-3 sm:grid-cols-2">
                {ep.prev_episode_id ? (
                  <Link
                    href={`/watch/${ep.prev_episode_id}`}
                    className="card-hover group relative overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-card transition hover:shadow-lift"
                  >
                    <span aria-hidden className="bg-blue-gradient absolute inset-y-0 left-0 w-1.5" />
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-sky-700">
                      <ChevronLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" /> Previous lesson
                    </span>
                    <span className="mt-2 block truncate font-display text-[15px] font-bold text-slate-900">
                      {curriculum[currentIndex - 1]?.title ?? "Go to previous episode"}
                    </span>
                  </Link>
                ) : (
                  <span aria-hidden className="hidden sm:block" />
                )}
                {ep.next_episode_id && (
                  <Link
                    href={`/watch/${ep.next_episode_id}`}
                    className="card-hover group relative overflow-hidden rounded-2xl border border-line bg-white p-5 text-right shadow-card transition hover:shadow-lift"
                  >
                    <span aria-hidden className="bg-rainbow-gradient absolute inset-y-0 right-0 w-1.5" />
                    <span className="gradient-text inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide">
                      Next lesson <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-2 block truncate font-display text-[15px] font-bold text-slate-900">
                      {curriculum[currentIndex + 1]?.title ?? "Go to next episode"}
                    </span>
                  </Link>
                )}
              </nav>
            </FadeIn>
          )}
        </div>

        {/* ---------- Rail ---------- */}
        <aside className="min-w-0 space-y-6 xl:sticky xl:top-24 xl:max-h-[calc(100vh-7.5rem)] xl:overflow-y-auto xl:pr-1">
          <FadeIn delay={0.08}>
            <Card className="card-hover relative overflow-hidden !p-0 hover:shadow-lift">
              <div aria-hidden className="bg-rainbow-gradient absolute inset-x-0 top-0 h-1.5" />
              <div className="flex items-center justify-between gap-3 p-5 pb-4 pt-6">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                  <span className="bg-violet-gradient rounded-xl p-1.5 text-white"><Play className="h-4 w-4 fill-current" /></span>
                  Curriculum
                </h2>
                <Badge tone="violet">
                  {currentIndex >= 0 ? `${currentIndex + 1} / ${curriculum.length}` : `${curriculum.length} lessons`}
                </Badge>
              </div>
              {curriculum.length === 0 ? (
                <p className="px-5 pb-5 text-sm text-slate-500">No other lessons are listed for this course yet.</p>
              ) : (
                <ol className="max-h-[480px] space-y-1 overflow-y-auto px-3 pb-4">
                  {curriculum.map((c, i) => {
                    const isCurrent = String(c.id) === String(episodeId);
                    const isDone = isCurrent ? completed : !!c.is_completed;
                    const inProgress = !isDone && (c.resume_seconds ?? 0) >= 5;
                    const showChapter =
                      c.chapter_title &&
                      (i === 0 || curriculum[i - 1].chapter_title !== c.chapter_title);
                    return (
                      <li key={c.id}>
                        {showChapter && (
                          <p className="px-3 pb-1 pt-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-600 first:pt-1">
                            {c.chapter_number ? `Chapter ${c.chapter_number} · ` : ""}
                            {c.chapter_title}
                          </p>
                        )}
                        <Link
                          href={`/watch/${c.id}`}
                          aria-current={isCurrent ? "page" : undefined}
                          className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition hover:translate-x-0.5 ${
                            isCurrent
                              ? "bg-rainbow-gradient font-bold text-white shadow-glow"
                              : "font-medium text-slate-700 hover:bg-brand-50 hover:text-slate-900"
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition ${
                              isCurrent
                                ? "bg-white/25 text-white"
                                : isDone
                                  ? "bg-green-gradient text-white shadow-card"
                                  : `text-white shadow-card ${GRADIENTS[i % GRADIENTS.length]}`
                            }`}
                          >
                            {isDone && !isCurrent ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate">{c.title}</span>
                            {inProgress && (
                              <span className="mt-1.5 flex items-center gap-2">
                                <span
                                  className={`h-1 flex-1 overflow-hidden rounded-full ${
                                    isCurrent ? "bg-white/30" : "bg-brand-100"
                                  }`}
                                >
                                  <span
                                    className={`block h-full rounded-full ${
                                      isCurrent ? "bg-white" : "bg-rainbow-gradient"
                                    }`}
                                    style={{ width: `${Math.min(100, c.percent ?? 0)}%` }}
                                  />
                                </span>
                                <span
                                  className={`shrink-0 text-[11px] font-bold tabular-nums ${
                                    isCurrent ? "text-white/90" : "text-brand-600"
                                  }`}
                                >
                                  {fmtClock(c.resume_seconds ?? 0)}
                                </span>
                              </span>
                            )}
                          </span>
                          {isCurrent && (
                            <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide">
                              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-white" />
                              Playing
                            </span>
                          )}
                          {!isCurrent && isDone && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
              <div className="border-t border-line bg-slate-50/70 p-4">
                <ButtonLink href={`/learn/${ep.course_id}`} variant="secondary" className="w-full transition hover:-translate-y-0.5 active:scale-[0.98]">
                  <ChevronLeft className="h-4 w-4" /> Back to course overview
                </ButtonLink>
              </div>
            </Card>
          </FadeIn>

          <FadeIn delay={0.14}>
            <Card className="card-hover relative overflow-hidden p-5 hover:shadow-lift">
              <div aria-hidden className="bg-pink-gradient absolute inset-x-0 top-0 h-1.5" />
              <div className="flex items-center justify-between gap-3 pt-1">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                  <span className="bg-pink-gradient rounded-xl p-1.5 text-white"><Bookmark className="h-4 w-4" /></span>
                  Bookmarks
                </h2>
                <Badge tone="pink">{bookmarks.length}</Badge>
              </div>
              {bookmarks.length === 0 ? (
                <>
                  <Float slow className="mt-1">
                    <NotesArt className="mx-auto w-full max-w-[150px]" />
                  </Float>
                  <p className="text-center text-sm leading-relaxed text-slate-500">
                    No bookmarks yet. Save a moment you want to revisit — it will show up here with its timestamp.
                  </p>
                </>
              ) : (
                <Stagger className="mt-4 space-y-2.5">
                  {bookmarks.map((b, bi) => (
                    <StaggerItem key={b.id}>
                      <div className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 ring-1 ring-inset transition hover:-translate-y-0.5 hover:shadow-card ${SOFT_TILES[bi % SOFT_TILES.length]}`}>
                        <Bookmark className="h-4 w-4 shrink-0 fill-pink-500 text-pink-500" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700">
                          {b.note || "Saved moment"}
                        </span>
                        <TimestampChip seconds={b.timestamp_seconds || 0} tone={bi + 1} />
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
              )}
              <Button
                variant="secondary"
                className="mt-4 w-full"
                loading={busy === "bookmark"}
                onClick={addBookmark}
              >
                <Bookmark className="h-4 w-4 text-pink-600" />
                Bookmark at {fmtTimestamp(noteTs ? parseInt(noteTs) || 0 : Math.floor(playerTime))}
              </Button>
              <p className="mt-2.5 text-center text-xs text-slate-500">
                Uses the timestamp from the notes form, or the current player position.
              </p>
              {completed && !justCompleted && (
                <p className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-3.5 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                  <Trophy className="h-4 w-4 shrink-0 text-amber-500" /> You have completed this lesson.
                </p>
              )}
            </Card>
          </FadeIn>
        </aside>
      </div>
    </Shell>
  );
}
