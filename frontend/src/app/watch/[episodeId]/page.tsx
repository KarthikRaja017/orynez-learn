"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Award, Bookmark, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock,
  Download, ExternalLink, Eye, FileText, Info, Play, StickyNote, Trophy,
} from "lucide-react";
import { api, fmtDuration } from "@/lib/api";
import { Shell } from "@/components/layout";
import {
  Badge, Breadcrumbs, Button, ButtonLink, Card, EmptyState, ErrorState, FadeIn,
  Input, Skeleton, Tabs, Textarea,
} from "@/components/ui";
import { EmptyNotesArt, OrbitDecor, SuccessArt, TrophyArt } from "@/components/illustrations";
import { useToast } from "@/components/toast";

type Resource = string | { url: string; title?: string };
type Note = { id: string; content: string; timestamp_seconds?: number | null };
type BookmarkItem = { id: string; timestamp_seconds?: number | null; note?: string | null };
type CurriculumItem = { id: string; title: string; is_completed?: boolean };
type Episode = {
  id: string;
  course_id: string;
  title: string;
  description?: string | null;
  duration_seconds: number;
  is_preview: boolean;
  preview_url?: string | null;
  progress?: { is_completed?: boolean } | null;
  resources?: Resource[];
  notes?: Note[];
  bookmarks?: BookmarkItem[];
  prev_episode_id?: string | null;
  next_episode_id?: string | null;
  curriculum?: CurriculumItem[];
};

function fmtTimestamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(r).padStart(2, "0")}`;
}

function TimestampChip({ seconds }: { seconds: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-gradient-soft px-2.5 py-1 text-[11px] font-extrabold tabular-nums text-brand-200 ring-1 ring-inset ring-brand-400/30">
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

  // Record that the student opened this episode (existing behaviour).
  useEffect(() => {
    if (!ep) return;
    api("/api/student/progress", {
      method: "POST",
      body: JSON.stringify({ episode_id: episodeId, position_seconds: 0, duration_seconds: ep.duration_seconds || 0 }),
    }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ep?.id]);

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
    try {
      await api("/api/student/bookmarks", {
        method: "POST",
        body: JSON.stringify({ episode_id: episodeId, timestamp_seconds: noteTs ? parseInt(noteTs) : 0 }),
      });
      toast.success("Bookmarked", noteTs ? `Saved at ${fmtTimestamp(parseInt(noteTs))}.` : "Saved to your bookmarks.");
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
        <Breadcrumbs tone="dark" items={[{ label: "My Courses", href: "/my-courses" }, { label: "Lesson" }]} />
        <ErrorState tone="dark" message={error} onRetry={load} />
      </Shell>
    );
  }

  if (!ep) {
    return (
      <Shell>
        <div aria-busy="true" aria-label="Loading lesson">
          <Skeleton tone="dark" className="mb-4 h-5 w-72" />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <Skeleton tone="dark" className="aspect-video w-full !rounded-[2rem]" />
              <Skeleton tone="dark" className="h-52 w-full !rounded-3xl" />
            </div>
            <Skeleton tone="dark" className="h-96 w-full !rounded-3xl" />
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

  return (
    <Shell>
      <Breadcrumbs
        tone="dark"
        items={[
          { label: "My Courses", href: "/my-courses" },
          { label: "Course", href: `/learn/${ep.course_id}` },
          { label: ep.title },
        ]}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0">
          <FadeIn>
            {/* Theatre frame */}
            <div className="relative">
              <div
                aria-hidden
                className="absolute -inset-3 rounded-[2.5rem] bg-gradient-to-r from-brand-600/40 via-brand-500/20 to-accent-500/30 blur-2xl"
              />
              <div className="ring-gradient relative overflow-hidden rounded-[2rem] bg-ink-950 shadow-pop">
                {ep.preview_url ? (
                  <iframe
                    src={ep.preview_url}
                    className="aspect-video w-full"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                    title={ep.title}
                  />
                ) : (
                  <div className="relative flex aspect-video flex-col items-center justify-center overflow-hidden px-6 text-center">
                    <div aria-hidden className="bg-brand-gradient-soft absolute inset-0" />
                    <OrbitDecor className="pointer-events-none absolute -right-8 -top-6 w-72 opacity-80" />
                    <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow">
                      <Play className="ml-1 h-9 w-9 fill-current" />
                    </span>
                    <p className="relative mt-5 font-display text-lg font-bold text-white">No video linked yet</p>
                    <p className="relative mt-1 max-w-sm text-sm leading-relaxed text-slate-400">
                      Your instructor has not attached a video to this episode. You can still take notes,
                      bookmark it, and mark it complete.
                    </p>
                  </div>
                )}
              </div>
            </div>
            <p className="mt-4 flex items-start gap-2 px-1 text-xs leading-relaxed text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-400" />
              Video is streamed from Google Drive. Playback position resume is supported only where the Drive
              player permits it; your completion, notes and bookmarks are always saved on Orynez Learn.
            </p>
          </FadeIn>

          {/* Celebration */}
          {justCompleted && (
            <FadeIn className="mt-6">
              <Card tone="dark" className="ring-gradient overflow-hidden p-6 md:p-7">
                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                  {certificateId ? (
                    <TrophyArt className="w-40 shrink-0 sm:w-48" />
                  ) : (
                    <SuccessArt className="w-40 shrink-0 sm:w-48" />
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-emerald-300">
                      {certificateId ? "Course complete" : "Episode completed"}
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-extrabold text-white">
                      {certificateId ? "You earned your certificate!" : "Nice work — lesson done."}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {certificateId
                        ? `Certificate issued (ID: ${certificateId}). It is saved under My Certificates, ready to view and download.`
                        : "Your progress has been updated. Keep going while the momentum is with you."}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                      {certificateId && (
                        <ButtonLink href="/certificates">
                          <Award className="h-4 w-4" /> View certificate
                        </ButtonLink>
                      )}
                      {ep.next_episode_id && (
                        <ButtonLink href={`/watch/${ep.next_episode_id}`} variant={certificateId ? "light" : "primary"}>
                          Next lesson <ChevronRight className="h-4 w-4" />
                        </ButtonLink>
                      )}
                      <ButtonLink href={`/learn/${ep.course_id}`} variant="dark-ghost">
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
            <Card tone="dark" className="p-6 md:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    {currentIndex >= 0 && (
                      <Badge tone="dark">Lesson {currentIndex + 1} of {curriculum.length}</Badge>
                    )}
                    {ep.is_preview && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-bold text-sky-300 ring-1 ring-inset ring-sky-400/30">
                        <Eye className="h-3 w-3" /> Preview episode
                      </span>
                    )}
                    {completed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-300 ring-1 ring-inset ring-amber-400/30">
                        <Clock className="h-3.5 w-3.5" /> Not completed
                      </span>
                    )}
                  </div>
                  <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight text-white md:text-[28px]">
                    {ep.title}
                  </h1>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400">
                    <Clock className="h-4 w-4 text-brand-300" />
                    {fmtDuration(ep.duration_seconds)}
                    {ep.duration_seconds ? ` · ${fmtTimestamp(ep.duration_seconds)} runtime` : ""}
                  </p>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-300">
                {ep.description || "No description has been added for this episode yet."}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/[0.07] pt-5">
                {!completed ? (
                  <Button size="lg" loading={busy === "complete"} onClick={markComplete}>
                    <CheckCircle2 className="h-5 w-5" /> Mark as completed
                  </Button>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-200 ring-1 ring-inset ring-emerald-400/30">
                    <Check className="h-4 w-4" strokeWidth={3} /> Completed
                  </span>
                )}
                <Button variant="light" size="lg" loading={busy === "bookmark"} onClick={addBookmark}>
                  <Bookmark className="h-5 w-5" /> Bookmark
                </Button>
                <div className="ml-auto flex gap-2.5">
                  {ep.prev_episode_id && (
                    <ButtonLink href={`/watch/${ep.prev_episode_id}`} variant="light" size="lg">
                      <ChevronLeft className="h-5 w-5" /> <span className="hidden sm:inline">Previous</span>
                    </ButtonLink>
                  )}
                  {ep.next_episode_id && (
                    <ButtonLink href={`/watch/${ep.next_episode_id}`} variant="light" size="lg">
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
                tone="dark"
                value={tab}
                onChange={setTab}
                tabs={[
                  { value: "notes", label: "My notes", count: notes.length },
                  { value: "resources", label: "Resources", count: resources.length },
                ]}
              />
            </div>

            {tab === "notes" ? (
              <Card tone="dark" className="p-6 md:p-7">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  <StickyNote className="h-5 w-5 text-brand-300" /> Capture a thought
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Private notes for this lesson. Add a timestamp in seconds to pin the note — or a bookmark — to a moment.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                  <Input
                    tone="dark"
                    type="number"
                    min={0}
                    value={noteTs}
                    onChange={(e) => setNoteTs(e.target.value)}
                    placeholder="e.g. 125"
                    label="Timestamp (sec, optional)"
                    aria-label="Timestamp in seconds, optional"
                  />
                  <Textarea
                    tone="dark"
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
                  <Button variant="light" loading={busy === "bookmark"} onClick={addBookmark}>
                    <Bookmark className="h-4 w-4" />
                    Bookmark{noteTs ? ` at ${fmtTimestamp(parseInt(noteTs) || 0)}` : ""}
                  </Button>
                </div>

                <div className="mt-7 border-t border-white/[0.07] pt-5">
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-400">
                    Saved notes{notes.length ? ` (${notes.length})` : ""}
                  </h3>
                  {notes.length === 0 ? (
                    <EmptyState
                      tone="dark"
                      title="No notes yet for this episode"
                      body="Jot down key ideas, questions or timestamps while you watch — they will be saved here and under Notes & Saved."
                      illustration={<EmptyNotesArt className="w-full" />}
                    />
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {notes.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-inset ring-white/[0.07] transition hover:bg-white/[0.06]"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="min-w-0 whitespace-pre-line text-sm leading-relaxed text-slate-200">{n.content}</p>
                            {n.timestamp_seconds != null && <TimestampChip seconds={n.timestamp_seconds} />}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Card>
            ) : (
              <Card tone="dark" className="p-6 md:p-7">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  <Download className="h-5 w-5 text-brand-300" /> Downloadable resources
                </h2>
                {resources.length === 0 ? (
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    No resources are attached to this episode yet. Slides, worksheets or links from your
                    instructor will appear here.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {resources.map((r, i) => {
                      const url = typeof r === "string" ? r : r.url;
                      const title = typeof r === "string" ? r : r.title || r.url;
                      return (
                        <li key={i}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="card-hover group flex items-center gap-3.5 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-inset ring-white/[0.08] transition hover:ring-brand-400/50"
                          >
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow">
                              <FileText className="h-5 w-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold text-white">{title}</span>
                              <span className="mt-0.5 block text-xs text-slate-400">Opens in a new tab</span>
                            </span>
                            <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-brand-300" />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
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
                    className="card-hover group rounded-3xl glass p-5 transition hover:ring-1 hover:ring-brand-400/40"
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-slate-400">
                      <ChevronLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" /> Previous lesson
                    </span>
                    <span className="mt-2 block truncate font-display text-[15px] font-bold text-white">
                      {curriculum[currentIndex - 1]?.title ?? "Go to previous episode"}
                    </span>
                  </Link>
                ) : (
                  <span aria-hidden className="hidden sm:block" />
                )}
                {ep.next_episode_id && (
                  <Link
                    href={`/watch/${ep.next_episode_id}`}
                    className="card-hover group rounded-3xl glass p-5 text-right transition hover:ring-1 hover:ring-brand-400/40"
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-brand-300">
                      Next lesson <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-2 block truncate font-display text-[15px] font-bold text-white">
                      {curriculum[currentIndex + 1]?.title ?? "Go to next episode"}
                    </span>
                  </Link>
                )}
              </nav>
            </FadeIn>
          )}
        </div>

        {/* ---------- Rail ---------- */}
        <aside className="dark-scroll space-y-6 xl:sticky xl:top-24 xl:max-h-[calc(100vh-7.5rem)] xl:overflow-y-auto xl:pr-1">
          <FadeIn delay={0.08}>
            <Card tone="dark" className="overflow-hidden !p-0">
              <div className="flex items-center justify-between gap-3 p-5 pb-4">
                <h2 className="font-display text-base font-bold text-white">Curriculum</h2>
                <Badge tone="dark">
                  {currentIndex >= 0 ? `${currentIndex + 1} / ${curriculum.length}` : `${curriculum.length} lessons`}
                </Badge>
              </div>
              {curriculum.length === 0 ? (
                <p className="px-5 pb-5 text-sm text-slate-400">No other lessons are listed for this course yet.</p>
              ) : (
                <ol className="dark-scroll max-h-[480px] space-y-1 overflow-y-auto px-3 pb-4">
                  {curriculum.map((c, i) => {
                    const isCurrent = String(c.id) === String(episodeId);
                    const isDone = isCurrent ? completed : !!c.is_completed;
                    return (
                      <li key={c.id}>
                        <Link
                          href={`/watch/${c.id}`}
                          aria-current={isCurrent ? "page" : undefined}
                          className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition ${
                            isCurrent
                              ? "bg-brand-gradient font-bold text-white shadow-glow"
                              : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                              isCurrent
                                ? "bg-white/25 text-white"
                                : isDone
                                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/30"
                                  : "bg-white/[0.06] text-slate-400 ring-1 ring-inset ring-white/10"
                            }`}
                          >
                            {isDone && !isCurrent ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{c.title}</span>
                          {isCurrent && (
                            <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide">
                              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-white" />
                              Playing
                            </span>
                          )}
                          {!isCurrent && isDone && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
              <div className="border-t border-white/[0.07] p-4">
                <ButtonLink href={`/learn/${ep.course_id}`} variant="light" className="w-full">
                  <ChevronLeft className="h-4 w-4" /> Back to course overview
                </ButtonLink>
              </div>
            </Card>
          </FadeIn>

          <FadeIn delay={0.14}>
            <Card tone="dark" className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
                  <Bookmark className="h-5 w-5 text-brand-300" /> Bookmarks
                </h2>
                <Badge tone="dark">{bookmarks.length}</Badge>
              </div>
              {bookmarks.length === 0 ? (
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  No bookmarks yet. Save a moment you want to revisit — it will show up here with its timestamp.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {bookmarks.map((b) => (
                    <li
                      key={b.id}
                      className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-3.5 py-3 ring-1 ring-inset ring-white/[0.07]"
                    >
                      <Bookmark className="h-4 w-4 shrink-0 fill-brand-400 text-brand-400" />
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-200">
                        {b.note || "Saved moment"}
                      </span>
                      <TimestampChip seconds={b.timestamp_seconds || 0} />
                    </li>
                  ))}
                </ul>
              )}
              <Button
                variant="light"
                className="mt-4 w-full"
                loading={busy === "bookmark"}
                onClick={addBookmark}
              >
                <Bookmark className="h-4 w-4" />
                Bookmark this lesson{noteTs ? ` at ${fmtTimestamp(parseInt(noteTs) || 0)}` : ""}
              </Button>
              <p className="mt-2.5 text-center text-xs text-slate-500">
                Uses the timestamp from the notes form, or 0:00 if left blank.
              </p>
              {completed && !justCompleted && (
                <p className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-500/12 px-3.5 py-3 text-sm font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/25">
                  <Trophy className="h-4 w-4 shrink-0" /> You have completed this lesson.
                </p>
              )}
            </Card>
          </FadeIn>
        </aside>
      </div>
    </Shell>
  );
}
