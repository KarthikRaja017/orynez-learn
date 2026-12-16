"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Bookmark, BookOpen, CalendarDays, Clock, NotebookPen, Play, Trash2,
} from "lucide-react";
import { api, fmtDuration, fmtDate } from "@/lib/api";
import { IMAGES } from "@/lib/images";
import { Shell, PageHeader } from "@/components/layout";
import {
  Badge, Button, ButtonLink, Card, ConfirmDialog, EmptyState, ErrorState,
  FadeIn, SearchInput, SkeletonRows, Stagger, StaggerItem,
} from "@/components/ui";
import { useToast } from "@/components/toast";
import { EmptyNotesArt, OrbitDecor } from "@/components/illustrations";

type Note = {
  id: string;
  content: string;
  course_title: string;
  episode_title: string;
  episode_id: string;
  timestamp_seconds?: number | null;
  created_at: string;
};
type BookmarkItem = {
  id: string;
  episode_id: string;
  episode_title: string;
  course_title: string;
  timestamp_seconds?: number | null;
  note?: string | null;
};

type PendingDelete =
  | { kind: "note"; item: Note }
  | { kind: "bookmark"; item: BookmarkItem }
  | null;

export default function NotesPage() {
  const toast = useToast();
  const [notes, setNotes] = useState<Note[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [pending, setPending] = useState<PendingDelete>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    Promise.all([api("/api/student/notes"), api("/api/student/bookmarks")])
      .then(([n, b]) => {
        setNotes(n as Note[]);
        setBookmarks(b as BookmarkItem[]);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  async function confirmDelete() {
    if (!pending) return;
    setDeleting(true);
    try {
      if (pending.kind === "note") {
        await api(`/api/student/notes/${pending.item.id}`, { method: "DELETE" });
        setNotes((prev) => prev.filter((n) => n.id !== pending.item.id));
        toast.success("Note deleted", "Your note has been removed.");
      } else {
        await api(`/api/student/bookmarks/${pending.item.id}`, { method: "DELETE" });
        setBookmarks((prev) => prev.filter((b) => b.id !== pending.item.id));
        toast.success("Bookmark removed", "The saved moment has been removed.");
      }
      setPending(null);
    } catch (e) {
      toast.error(
        "Could not delete",
        e instanceof Error ? e.message : "Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const needle = q.trim().toLowerCase();
  const visibleNotes = notes.filter(
    (n) =>
      !needle ||
      n.content.toLowerCase().includes(needle) ||
      n.course_title?.toLowerCase().includes(needle) ||
      n.episode_title?.toLowerCase().includes(needle),
  );
  const visibleBookmarks = bookmarks.filter(
    (b) =>
      !needle ||
      b.episode_title?.toLowerCase().includes(needle) ||
      b.course_title?.toLowerCase().includes(needle) ||
      (b.note || "").toLowerCase().includes(needle),
  );

  return (
    <Shell>
      <PageHeader
        tone="dark"
        eyebrow="Student portal"
        title="Notes & Saved"
        subtitle="Your private notes and bookmarked moments across all courses — jump back to the exact second you saved."
        actions={
          <SearchInput
            tone="dark"
            value={q}
            onChange={setQ}
            placeholder="Search notes & saved…"
            className="w-full sm:w-72"
          />
        }
      />

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2" aria-busy="true" aria-label="Loading notes">
          <SkeletonRows count={4} tone="dark" />
          <SkeletonRows count={4} tone="dark" />
        </div>
      ) : error ? (
        <ErrorState tone="dark" message={error} onRetry={load} />
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-2">
          {/* ---------- Notes column ---------- */}
          <section aria-label="My notes">
            <FadeIn>
              <div className="relative mb-5 overflow-hidden rounded-3xl shadow-card">
                <Image
                  src={IMAGES.notes}
                  alt=""
                  width={1000}
                  height={320}
                  className="h-28 w-full object-cover"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink-900/95 via-brand-900/70 to-transparent" />
                <div className="absolute inset-0 flex items-center gap-3.5 p-5">
                  <span className="bg-brand-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-glow">
                    <NotebookPen className="h-5.5 w-5.5" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold leading-tight">
                      My notes{" "}
                      <span className="gradient-text">({notes.length})</span>
                    </h2>
                    <p className="text-[13px] text-slate-300">
                      Thoughts captured at the exact lesson moment.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>

            {visibleNotes.length === 0 ? (
              <EmptyState
                tone="dark"
                illustration={<EmptyNotesArt className="h-auto w-full" />}
                title={notes.length === 0 ? "No notes yet" : "No notes match your search"}
                body={
                  notes.length === 0
                    ? "Add a note while watching any episode and it will be saved here with its timestamp."
                    : "Try a different search term to find your note."
                }
                action={
                  notes.length === 0 ? (
                    <ButtonLink href="/my-courses" variant="light">
                      <BookOpen className="h-4 w-4" /> Go to my courses
                    </ButtonLink>
                  ) : (
                    <Button variant="light" onClick={() => setQ("")}>
                      Clear search
                    </Button>
                  )
                }
              />
            ) : (
              <Stagger className="space-y-4">
                {visibleNotes.map((n) => (
                  <StaggerItem key={n.id}>
                    <Card tone="dark" className="card-hover relative overflow-hidden p-5">
                      <span aria-hidden className="bg-brand-gradient absolute inset-y-0 left-0 w-1" />
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-100">
                        {n.content}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-300">
                        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 ring-1 ring-inset ring-white/10">
                          <BookOpen className="h-3.5 w-3.5 shrink-0 text-brand-300" />
                          <span className="truncate">{n.course_title}</span>
                        </span>
                        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 ring-1 ring-inset ring-white/10">
                          <Play className="h-3.5 w-3.5 shrink-0 text-brand-300" />
                          <span className="truncate">{n.episode_title}</span>
                        </span>
                        {n.timestamp_seconds != null && (
                          <Badge tone="dark">
                            <Clock className="h-3 w-3" /> at {fmtDuration(n.timestamp_seconds)}
                          </Badge>
                        )}
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <CalendarDays className="h-3.5 w-3.5" /> {fmtDate(n.created_at)}
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
                        <ButtonLink href={`/watch/${n.episode_id}`} variant="light" size="sm">
                          <Play className="h-3.5 w-3.5" /> Open episode
                        </ButtonLink>
                        <Button
                          variant="dark-ghost"
                          size="sm"
                          className="!text-rose-300 hover:!bg-rose-500/15 hover:!text-rose-200"
                          onClick={() => setPending({ kind: "note", item: n })}
                          ariaLabel={`Delete note on ${n.episode_title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </Button>
                      </div>
                    </Card>
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </section>

          {/* ---------- Bookmarks column ---------- */}
          <section aria-label="Bookmarks">
            <FadeIn delay={0.06}>
              <div className="relative mb-5 overflow-hidden rounded-3xl shadow-card">
                <Image
                  src={IMAGES.bookStack}
                  alt=""
                  width={1000}
                  height={320}
                  className="h-28 w-full object-cover"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink-900/95 via-brand-900/70 to-transparent" />
                <OrbitDecor className="pointer-events-none absolute -right-6 -top-8 w-40 opacity-70" />
                <div className="absolute inset-0 flex items-center gap-3.5 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lift">
                    <Bookmark className="h-5.5 w-5.5" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold leading-tight">
                      Bookmarks{" "}
                      <span className="gradient-text">({bookmarks.length})</span>
                    </h2>
                    <p className="text-[13px] text-slate-300">
                      Moments you saved to revisit later.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>

            {visibleBookmarks.length === 0 ? (
              <EmptyState
                tone="dark"
                illustration={<EmptyNotesArt className="h-auto w-full" />}
                title={bookmarks.length === 0 ? "No bookmarks yet" : "No bookmarks match your search"}
                body={
                  bookmarks.length === 0
                    ? "Bookmark a moment in any episode and it will wait for you here, ready to replay."
                    : "Try a different search term to find your bookmark."
                }
                action={
                  bookmarks.length === 0 ? (
                    <ButtonLink href="/my-courses" variant="light">
                      <BookOpen className="h-4 w-4" /> Go to my courses
                    </ButtonLink>
                  ) : (
                    <Button variant="light" onClick={() => setQ("")}>
                      Clear search
                    </Button>
                  )
                }
              />
            ) : (
              <Stagger className="space-y-4">
                {visibleBookmarks.map((b) => (
                  <StaggerItem key={b.id}>
                    <Card tone="dark" className="card-hover relative overflow-hidden p-5">
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-amber-400 to-orange-500"
                      />
                      <div className="flex items-start gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-inset ring-amber-400/25">
                          <Bookmark className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-[16px] font-bold leading-snug">
                            {b.episode_title}
                          </h3>
                          <p className="mt-0.5 truncate text-[13px] text-slate-400">{b.course_title}</p>
                          {b.note && (
                            <p className="mt-2 text-sm leading-relaxed text-slate-300">{b.note}</p>
                          )}
                          <div className="mt-3">
                            <Badge tone="dark">
                              <Clock className="h-3 w-3" /> at {fmtDuration(b.timestamp_seconds || 0)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
                        <ButtonLink href={`/watch/${b.episode_id}`} variant="light" size="sm">
                          <Play className="h-3.5 w-3.5" /> Open episode
                        </ButtonLink>
                        <Button
                          variant="dark-ghost"
                          size="sm"
                          className="!text-rose-300 hover:!bg-rose-500/15 hover:!text-rose-200"
                          onClick={() => setPending({ kind: "bookmark", item: b })}
                          ariaLabel={`Remove bookmark on ${b.episode_title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </Button>
                      </div>
                    </Card>
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={pending !== null}
        onClose={() => setPending(null)}
        onConfirm={confirmDelete}
        busy={deleting}
        title={pending?.kind === "note" ? "Delete this note?" : "Remove this bookmark?"}
        body={
          pending?.kind === "note"
            ? "This note will be permanently deleted. This cannot be undone."
            : "This bookmarked moment will be removed from your saved list. This cannot be undone."
        }
        confirmLabel={pending?.kind === "note" ? "Delete note" : "Remove bookmark"}
      />
    </Shell>
  );
}
