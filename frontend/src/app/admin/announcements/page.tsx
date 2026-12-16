"use client";
import { useCallback, useEffect, useState } from "react";
import { BookOpen, Globe2, Megaphone, Plus, Trash2 } from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Badge, Button, ButtonLink, Card, ConfirmDialog, EmptyState, ErrorState,
  FadeIn, SearchInput, SkeletonRows, Stagger, StaggerItem, Tabs,
} from "@/components/ui";
import { AnnouncementArt, EmptySearchArt, Float } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */
const GRADS = ["bg-violet-gradient","bg-blue-gradient","bg-teal-gradient","bg-green-gradient","bg-orange-gradient","bg-pink-gradient","bg-rainbow-gradient"];
const HOVERS = ["hover:!bg-violet-50/70","hover:!bg-sky-50/70","hover:!bg-teal-50/70","hover:!bg-emerald-50/70","hover:!bg-orange-50/70","hover:!bg-pink-50/70"];
const hashOf = (seed: unknown) => { let h=0; const s=String(seed??""); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };
const gradFor = (seed: unknown) => GRADS[hashOf(seed)%GRADS.length];
const BADGE_TONES = ["violet","blue","teal","green","orange","pink"] as const;
const badgeFor = (seed: unknown) => BADGE_TONES[hashOf(seed)%BADGE_TONES.length];


type ScopeFilter = "all" | "platform" | "course";

export default function AnnouncementsPage() {
  const toast = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [del, setDel] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<ScopeFilter>("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await api("/api/admin/announcements") as any);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load announcements");
    }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function remove() {
    if (!del) return;
    setDeleting(true);
    try {
      await api(`/api/admin/announcements/${del.id}`, { method: "DELETE" });
      toast.success("Announcement deleted", `"${del.title}" was removed.`);
      setDel(null);
      load();
    } catch (e) {
      toast.error("Could not delete announcement", e instanceof Error ? e.message : "Delete failed");
    }
    setDeleting(false);
  }

  const platformCount = rows.filter((a) => a.scope === "platform").length;
  const courseCount = rows.length - platformCount;
  const filtered = rows.filter((a) => {
    if (scope !== "all" && a.scope !== scope) return false;
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    return [a.title, a.message, a.course_title].some((v) =>
      String(v || "").toLowerCase().includes(needle));
  });

  return (
    <Shell admin>
      <FadeIn>
        <div className="relative mb-7 overflow-hidden rounded-3xl bg-rainbow-soft p-6 ring-1 ring-inset ring-brand-100 shadow-card md:p-7">
          <div className="bg-dotgrid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1 basis-64">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">Content</p>
              <h1 className="mt-1 font-display text-[28px] font-extrabold leading-tight text-slate-900 md:text-[34px]">Announcements</h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">Platform-wide or course-specific announcements. Publishing notifies the relevant students.</p>
              <div className="mt-3.5 flex flex-wrap gap-2"><Badge tone="pink" dot>{platformCount} platform-wide</Badge><Badge tone="teal" dot>{courseCount} course</Badge><Badge tone="orange" dot>{rows.length} total</Badge></div>
            </div>
            <Float className="hidden shrink-0 sm:block"><AnnouncementArt className="w-40 lg:w-48" /></Float>
            <ButtonLink href="/admin/announcements/new"><Plus className="h-4 w-4" /> New announcement</ButtonLink>
          </div>
        </div>
      </FadeIn>

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 border-t-4 !border-t-pink-400 p-4">
          <Tabs<ScopeFilter>
            value={scope}
            onChange={setScope}
            tabs={[
              { value: "all", label: "All", count: rows.length },
              { value: "platform", label: "Platform-wide", count: platformCount },
              { value: "course", label: "Course", count: courseCount },
            ]}
          />
          <SearchInput value={q} onChange={setQ} placeholder="Search announcements…" className="w-full sm:ml-auto sm:w-72" />
        </Card>
      </FadeIn>

      {loading ? (
        <SkeletonRows count={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          illustration={<Float><AnnouncementArt className="w-full" /></Float>}
          title="No announcements yet"
          body="Publish your first announcement to reach all students or one course."
          action={<ButtonLink href="/admin/announcements/new"><Plus className="h-4 w-4" /> New announcement</ButtonLink>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          illustration={<Float slow><EmptySearchArt className="w-full" /></Float>}
          title="No announcements match"
          body="Try a different search term or audience filter."
          action={<Button variant="secondary" onClick={() => { setQ(""); setScope("all"); }}>Clear filters</Button>}
        />
      ) : (
        <Stagger className="space-y-4">
          {filtered.map((a: any, i: number) => (
            <StaggerItem key={a.id}>
              <Card className="card-hover group relative flex items-start gap-4 overflow-hidden p-5 md:p-6">
                <span className={`absolute inset-y-0 left-0 w-1.5 ${a.scope === "platform" ? "bg-rainbow-gradient" : gradFor(a.course_title || a.id)}`} aria-hidden />
                <span className={`shrink-0 rounded-2xl p-3 text-white shadow-card transition duration-300 group-hover:scale-110 group-hover:-rotate-3 ${
                  a.scope === "platform" ? "bg-rainbow-gradient" : "bg-blue-gradient"
                }`}>
                  <Megaphone className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="font-display text-lg font-bold leading-snug text-slate-900">{a.title}</p>
                    {a.scope === "platform" ? (
                      <Badge tone="pink" dot><Globe2 className="h-3 w-3" /> Platform-wide</Badge>
                    ) : (
                      <Badge tone="teal" dot><BookOpen className="h-3 w-3" /> {a.course_title || "Course"}</Badge>
                    )}
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">{a.message}</p>
                  <p className="mt-2.5 text-xs font-semibold text-slate-400">{fmtDate(a.created_at)}</p>
                </div>
                <Button variant="ghost" size="sm" className="!text-rose-600 hover:!bg-rose-50"
                  ariaLabel={`Delete announcement ${a.title}`} onClick={() => setDel(a)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <ConfirmDialog
        open={!!del} onClose={() => setDel(null)} title="Delete announcement?"
        body={`Delete "${del?.title}"? Students will no longer see it.`}
        busy={deleting} onConfirm={remove}
      />
    </Shell>
  );
}
