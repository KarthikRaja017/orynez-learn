"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowDown, ArrowUp, BookOpen, Clock, Eye, Layers, Pencil, Play,
  PlayCircle, Plus, Trash2, Users,
} from "lucide-react";
import { api, fmtDuration } from "@/lib/api";
import { courseImage } from "@/lib/images";
import { Shell } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Badge, Breadcrumbs, Button, ButtonLink, Card, ConfirmDialog, EmptyState,
  ErrorState, FadeIn, Skeleton, Stagger, StaggerItem,
} from "@/components/ui";
import { EmptyCoursesArt } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function CourseBuilder() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [course, setCourse] = useState<any>(null);
  const [error, setError] = useState("");
  const [delEp, setDelEp] = useState<any>(null);
  const [delCh, setDelCh] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [movingId, setMovingId] = useState<string>("");

  const load = useCallback(async () => {
    try {
      setCourse(await api(`/api/admin/courses/${id}`));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load course");
    }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function moveEpisode(ch: any, ep: any, dir: number) {
    const order = ch.episodes.map((e: any) => ({
      id: e.id,
      number: e.episode_number + (e.id === ep.id ? dir : 0),
    }));
    setMovingId(ep.id);
    try {
      await api("/api/admin/episodes/reorder", { method: "POST", body: JSON.stringify({ order }) });
      await load();
    } catch (e) {
      toast.error("Could not reorder episode", e instanceof Error ? e.message : "Reorder failed");
    }
    setMovingId("");
  }

  async function deleteEpisode() {
    if (!delEp) return;
    setBusy(true);
    try {
      await api(`/api/admin/episodes/${delEp.id}`, { method: "DELETE" });
      toast.success("Episode deleted", `"${delEp.title}" was removed.`);
      setDelEp(null);
      await load();
    } catch (e) {
      toast.error("Could not delete episode", e instanceof Error ? e.message : "Delete failed");
    }
    setBusy(false);
  }

  async function deleteChapter() {
    if (!delCh) return;
    setBusy(true);
    try {
      await api(`/api/admin/chapters/${delCh.id}`, { method: "DELETE" });
      toast.success("Chapter deleted", `"${delCh.title}" and its episodes were removed.`);
      setDelCh(null);
      await load();
    } catch (e) {
      toast.error("Could not delete chapter", e instanceof Error ? e.message : "Delete failed");
    }
    setBusy(false);
  }

  if (error) {
    return (
      <Shell admin>
        <Breadcrumbs items={[{ label: "Courses", href: "/admin/courses" }, { label: "Course builder" }]} />
        <ErrorState message={error} onRetry={load} />
      </Shell>
    );
  }
  if (!course) {
    return (
      <Shell admin>
        <div aria-busy="true" aria-label="Loading course">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="mt-5 h-40 w-full" />
          <Skeleton className="mt-5 h-40 w-full" />
        </div>
      </Shell>
    );
  }

  const chapters: any[] = course.chapters || [];
  const totalDuration = chapters.reduce(
    (sum, ch) => sum + (ch.episodes || []).reduce((s: number, ep: any) => s + (ep.duration_seconds || 0), 0),
    0,
  );

  return (
    <Shell admin>
      <Breadcrumbs items={[
        { label: "Courses", href: "/admin/courses" },
        { label: course.title },
      ]} />

      {/* Course header */}
      <FadeIn>
        <Card className="overflow-hidden">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={course.banner_url || course.thumbnail_url || courseImage(course.id)} alt=""
              onError={(e) => { e.currentTarget.src = courseImage(course.id); }}
              className="h-44 w-full object-cover md:h-52" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-ink-950/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 md:p-6">
              <div className="min-w-0 text-white">
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={course.status === "Published" ? "green" : course.status === "Archived" ? "slate" : "amber"} dot>
                    {course.status}
                  </Badge>
                  <Badge tone="dark">{course.visibility}</Badge>
                  {course.difficulty && <Badge tone="dark">{course.difficulty}</Badge>}
                </div>
                <h1 className="mt-2.5 font-display text-2xl font-extrabold leading-tight md:text-[32px]">{course.title}</h1>
                <p className="mt-1 text-sm font-medium text-white/80">
                  {course.category_name || "Uncategorised"} · {course.instructor_name || "Instructor TBA"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ButtonLink href={`/learn/${course.id}`} target="_blank" variant="light">
                  <Eye className="h-4 w-4" /> Preview
                </ButtonLink>
                <ButtonLink href={`/admin/courses/${course.id}/edit`} variant="light">
                  <Pencil className="h-4 w-4" /> Edit course
                </ButtonLink>
                <ButtonLink href={`/admin/courses/${course.id}/chapters/new`}>
                  <Plus className="h-4 w-4" /> Add chapter
                </ButtonLink>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 divide-x divide-line sm:grid-cols-4">
            {[
              { icon: Layers, label: "Chapters", value: course.chapter_count ?? chapters.length },
              { icon: PlayCircle, label: "Episodes", value: course.episode_count ?? chapters.reduce((n, ch) => n + (ch.episodes?.length || 0), 0) },
              { icon: Users, label: "Enrolled", value: course.enrollment_count ?? 0 },
              { icon: Clock, label: "Watch time", value: totalDuration ? fmtDuration(totalDuration) : "—" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3 px-5 py-4">
                <span className="rounded-xl bg-brand-50 p-2 text-brand-600 ring-1 ring-inset ring-brand-100">
                  <s.icon className="h-4.5 w-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-lg font-extrabold leading-none text-slate-900">{s.value}</span>
                  <span className="mt-1 block text-xs font-bold uppercase tracking-wide text-slate-400">{s.label}</span>
                </span>
              </div>
            ))}
          </div>
        </Card>
      </FadeIn>

      {/* Curriculum */}
      <div className="mb-4 mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900">Curriculum</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {chapters.length} chapter{chapters.length === 1 ? "" : "s"} · use the arrows to reorder episodes
          </p>
        </div>
        <ButtonLink href={`/admin/courses/${course.id}/chapters/new`} variant="secondary">
          <Plus className="h-4 w-4" /> Add chapter
        </ButtonLink>
      </div>

      {chapters.length === 0 ? (
        <EmptyState
          illustration={<EmptyCoursesArt className="w-full" />}
          title="No chapters yet"
          body="Add your first chapter to start building the curriculum, then add video episodes inside it."
          action={<ButtonLink href={`/admin/courses/${course.id}/chapters/new`}><Plus className="h-4 w-4" /> Add first chapter</ButtonLink>}
        />
      ) : (
        <Stagger className="space-y-5">
          {chapters.map((ch: any) => (
            <StaggerItem key={ch.id}>
              <Card className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-3.5 bg-paper/70 px-5 py-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient font-display text-base font-extrabold text-white shadow-glow">
                    {ch.chapter_number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-bold text-slate-900">{ch.title}</p>
                    <p className="mt-0.5 truncate text-[13px] text-slate-500">
                      {ch.description || "No description"} · {ch.episodes.length} episode{ch.episodes.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <ButtonLink
                    href={`/admin/courses/${course.id}/chapters/${ch.id}/episodes/new`}
                    variant="secondary" size="sm"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add episode
                  </ButtonLink>
                  <Button variant="ghost" size="sm" className="!text-rose-600 hover:!bg-rose-50"
                    ariaLabel={`Delete chapter ${ch.title}`} onClick={() => setDelCh(ch)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {ch.episodes.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-5">
                    <p className="flex items-center gap-2 text-sm text-slate-500">
                      <BookOpen className="h-4 w-4 text-slate-300" /> No episodes in this chapter yet.
                    </p>
                    <ButtonLink href={`/admin/courses/${course.id}/chapters/${ch.id}/episodes/new`} size="sm">
                      <Plus className="h-3.5 w-3.5" /> Add episode
                    </ButtonLink>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 border-t border-line">
                    {ch.episodes.map((ep: any, idx: number) => (
                      <li key={ep.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3.5 transition hover:bg-brand-50/40">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                          <Play className="h-4 w-4 fill-current" />
                        </span>
                        <span className="min-w-0 flex-1 basis-48">
                          <span className="block truncate text-sm font-bold text-slate-800">
                            {ep.episode_number}. {ep.title}
                          </span>
                          <span className="mt-0.5 block truncate text-xs font-medium text-slate-400" title={ep.drive_file_id || ""}>
                            {ep.drive_file_id ? `Drive: ${ep.drive_file_id.slice(0, 12)}…` : "No Drive link"}
                          </span>
                        </span>
                        {ep.is_preview && <Badge tone="blue" dot>Free preview</Badge>}
                        {!ep.is_published && <Badge tone="slate" dot>Unpublished</Badge>}
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                          <Clock className="h-3.5 w-3.5" /> {fmtDuration(ep.duration_seconds)}
                        </span>
                        <span className="flex items-center gap-1">
                          <button type="button" aria-label={`Move ${ep.title} up`}
                            disabled={idx === 0 || movingId === ep.id}
                            onClick={() => moveEpisode(ch, ep, -1)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30">
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button type="button" aria-label={`Move ${ep.title} down`}
                            disabled={idx === ch.episodes.length - 1 || movingId === ep.id}
                            onClick={() => moveEpisode(ch, ep, 1)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30">
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button type="button" aria-label={`Delete episode ${ep.title}`}
                            onClick={() => setDelEp(ep)}
                            className="rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-50 hover:text-rose-600">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <ConfirmDialog
        open={!!delEp} onClose={() => setDelEp(null)} title="Delete episode?"
        body={`Delete "${delEp?.title}"? Student progress for it will also be removed.`}
        busy={busy} onConfirm={deleteEpisode}
      />
      <ConfirmDialog
        open={!!delCh} onClose={() => setDelCh(null)} title="Delete chapter?"
        body={`Delete "${delCh?.title}" and all its episodes?`}
        busy={busy} onConfirm={deleteChapter}
      />
    </Shell>
  );
}
