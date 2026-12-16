"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { CheckCircle2, ChevronLeft, ChevronRight, Bookmark, StickyNote, Download, Play, Lock } from "lucide-react";
import { api, fmtDuration } from "@/lib/api";
import { Shell } from "@/components/layout";
import { Button, ProgressBar, Badge, Skeleton, ErrorState, Input, Textarea } from "@/components/ui";

export default function WatchPage() {
  const { episodeId } = useParams();
  const [ep, setEp] = useState<any>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [noteTs, setNoteTs] = useState("");
  const [msg, setMsg] = useState("");
  const [completed, setCompleted] = useState(false);

  async function load() {
    try {
      const d: any = await api(`/api/student/episodes/${episodeId}`);
      setEp(d); setCompleted(d.progress?.is_completed || false);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load episode"); }
  }
  useEffect(() => { load(); }, [episodeId]);

  async function saveProgress() {
    try { await api("/api/student/progress", { method: "POST", body: JSON.stringify({ episode_id: episodeId, position_seconds: 0, duration_seconds: ep?.duration_seconds || 0 }) }); } catch { /* ignore */ }
  }
  useEffect(() => { if (ep) saveProgress(); }, [ep?.id]);

  async function markComplete() {
    try {
      const d: any = await api(`/api/student/episodes/${episodeId}/complete`, { method: "POST" });
      setCompleted(true);
      setMsg(d.certificate ? `Course complete! Certificate issued: ${d.certificate.certificate_id}` : "Marked as completed. Progress updated.");
      load();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not mark complete"); }
  }

  async function addNote() {
    if (!note.trim()) return;
    try {
      await api("/api/student/notes", { method: "POST", body: JSON.stringify({ episode_id: episodeId, content: note, timestamp_seconds: noteTs ? parseInt(noteTs) : null }) });
      setNote(""); setNoteTs(""); setMsg("Note saved."); load();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not save note"); }
  }

  async function addBookmark() {
    try {
      await api("/api/student/bookmarks", { method: "POST", body: JSON.stringify({ episode_id: episodeId, timestamp_seconds: noteTs ? parseInt(noteTs) : 0 }) });
      setMsg("Bookmarked."); load();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not bookmark"); }
  }

  if (error) return <Shell><ErrorState message={error} /></Shell>;
  if (!ep) return <Shell><Skeleton className="h-96 w-full" /></Shell>;

  return (
    <Shell>
      <Link href={`/learn/${ep.course_id}`} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-violet-400"><ChevronLeft className="h-4 w-4" /> Back to course</Link>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-black">
            {ep.preview_url ? (
              <iframe src={ep.preview_url} className="aspect-video w-full" allow="autoplay; fullscreen" allowFullScreen title={ep.title} />
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center gap-2 text-slate-400">
                <Play className="h-12 w-12" /><p>No video linked for this episode yet.</p>
              </div>
            )}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Video is streamed from Google Drive. Playback position resume is supported only where the Drive player permits it;
            your completion and notes are always saved on Orynez Learn.
          </p>
          <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">{ep.title}</h1>
                <p className="mt-1 text-sm text-slate-400">{fmtDuration(ep.duration_seconds)}{ep.is_preview ? " · Preview episode" : ""}</p>
              </div>
              {completed ? <Badge tone="green">Completed</Badge> : <Badge tone="amber">Not completed</Badge>}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{ep.description || "No description."}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {!completed && <Button onClick={markComplete}><CheckCircle2 className="h-4 w-4" /> Mark as Completed</Button>}
              <Button variant="light" onClick={addBookmark}><Bookmark className="h-4 w-4" /> Bookmark</Button>
              {ep.prev_episode_id && <Link href={`/watch/${ep.prev_episode_id}`}><Button variant="light"><ChevronLeft className="h-4 w-4" /> Previous</Button></Link>}
              {ep.next_episode_id && <Link href={`/watch/${ep.next_episode_id}`}><Button variant="light">Next <ChevronRight className="h-4 w-4" /></Button></Link>}
            </div>
            {msg && <p className="mt-3 text-sm font-medium text-emerald-300">{msg}</p>}
            {ep.resources?.length > 0 && (
              <div className="mt-5">
                <h3 className="font-bold">Downloadable resources</h3>
                <ul className="mt-2 space-y-2">{ep.resources.map((r: any, i: number) => (
                  <li key={i}><a href={typeof r === "string" ? r : r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:underline"><Download className="h-4 w-4" />{typeof r === "string" ? r : r.title || r.url}</a></li>
                ))}</ul>
              </div>
            )}
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold"><StickyNote className="h-5 w-5 text-violet-400" /> My notes</h2>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input value={noteTs} onChange={(e) => setNoteTs(e.target.value)} placeholder="Timestamp (sec, optional)" type="number" className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none sm:w-48" />
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write a private note…" className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none" />
              <Button onClick={addNote}>Save note</Button>
            </div>
            <ul className="mt-4 space-y-3">
              {ep.notes?.map((n: any) => (
                <li key={n.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm">{n.content}</p>
                  {n.timestamp_seconds != null && <p className="mt-1 text-xs text-violet-300">at {fmtDuration(n.timestamp_seconds)}</p>}
                </li>
              ))}
              {(!ep.notes || ep.notes.length === 0) && <p className="text-sm text-slate-400">No notes yet for this episode.</p>}
            </ul>
          </div>
        </div>

        <div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-5">
            <h2 className="font-bold">Curriculum</h2>
            <div className="mt-3 space-y-1">
              {ep.curriculum?.map((c: any) => (
                <Link key={c.id} href={`/watch/${c.id}`} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${String(c.id) === String(episodeId) ? "bg-violet-600 font-bold text-white" : "text-slate-300 hover:bg-white/5"}`}>
                  <Play className="h-4 w-4 shrink-0" /><span className="truncate">{c.title}</span>
                </Link>
              ))}
            </div>
          </div>
          {ep.bookmarks?.length > 0 && (
            <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.05] p-5">
              <h2 className="font-bold">Bookmarks</h2>
              <ul className="mt-3 space-y-2">{ep.bookmarks.map((b: any) => (
                <li key={b.id} className="text-sm text-slate-300">at {fmtDuration(b.timestamp_seconds || 0)}{b.note ? ` — ${b.note}` : ""}</li>
              ))}</ul>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
