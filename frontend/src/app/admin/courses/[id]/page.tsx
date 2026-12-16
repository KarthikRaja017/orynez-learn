"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Plus, Pencil, Trash2, ChevronLeft, Play, GripVertical, Eye } from "lucide-react";
import { api, fmtDuration } from "@/lib/api";
import { Shell } from "@/components/layout";
import { Button, Badge, Skeleton, ErrorState, Modal, Input, Textarea, Select, ConfirmDialog } from "@/components/ui";

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState<any>(null);
  const [error, setError] = useState("");
  const [chOpen, setChOpen] = useState(false);
  const [epOpen, setEpOpen] = useState(false);
  const [epChapter, setEpChapter] = useState<any>(null);
  const [chForm, setChForm] = useState({ title: "", description: "", chapter_number: 1 });
  const [epForm, setEpForm] = useState({ title: "", description: "", episode_number: 1, drive_url: "", thumbnail_url: "", duration_seconds: 0, is_preview: false, is_published: true });
  const [delEp, setDelEp] = useState<any>(null);
  const [delCh, setDelCh] = useState<any>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    try { setCourse(await api(`/api/admin/courses/${id}`)); } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
  }
  useEffect(() => { load(); }, [id]);

  async function addChapter() {
    try {
      await api(`/api/admin/courses/${id}/chapters`, { method: "POST", body: JSON.stringify({ ...chForm, chapter_number: Number(chForm.chapter_number) }) });
      setChOpen(false); setChForm({ title: "", description: "", chapter_number: 1 }); load();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Failed to add chapter"); }
  }
  async function addEpisode() {
    try {
      await api(`/api/admin/chapters/${epChapter.id}/episodes`, { method: "POST", body: JSON.stringify({ ...epForm, episode_number: Number(epForm.episode_number), duration_seconds: Number(epForm.duration_seconds) || 0 }) });
      setEpOpen(false); load();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Failed to add episode"); }
  }
  async function moveEpisode(ep: any, dir: number) {
    const ch = course.chapters.find((c: any) => c.id === ep.chapter_id);
    const order = ch.episodes.map((e: any) => ({ id: e.id, number: e.episode_number + (e.id === ep.id ? dir : 0) }));
    await api("/api/admin/episodes/reorder", { method: "POST", body: JSON.stringify({ order }) });
    load();
  }

  if (error) return <Shell admin><ErrorState message={error} /></Shell>;
  if (!course) return <Shell admin><Skeleton className="h-96 w-full" /></Shell>;

  return (
    <Shell admin>
      <Link href="/admin/courses" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-violet-600"><ChevronLeft className="h-4 w-4" /> All courses</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">{course.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{course.category_name || "Uncategorised"} · {course.instructor_name || "—"} · {course.chapter_count} chapters · {course.episode_count} episodes · {course.enrollment_count} enrolled</p>
          <div className="mt-2 flex gap-2"><Badge tone={course.status === "Published" ? "green" : "amber"}>{course.status}</Badge><Badge tone="slate">{course.visibility}</Badge></div>
        </div>
        <div className="flex gap-2">
          <Link href={`/learn/${course.id}`} target="_blank"><Button variant="secondary"><Eye className="h-4 w-4" /> Preview</Button></Link>
          <Button onClick={() => setChOpen(true)}><Plus className="h-4 w-4" /> Add chapter</Button>
        </div>
      </div>
      {msg && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{msg}</p>}
      <div className="mt-6 space-y-4">
        {course.chapters?.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">No chapters yet. Add your first chapter to start building the curriculum.</p>}
        {course.chapters?.map((ch: any) => (
          <div key={ch.id} className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-sm font-bold text-violet-700">{ch.chapter_number}</span>
              <div className="flex-1"><p className="font-bold">{ch.title}</p><p className="text-xs text-slate-500">{ch.description || "No description"} · {ch.episodes.length} episodes</p></div>
              <Button variant="secondary" className="!py-2 !text-xs" onClick={() => { setEpChapter(ch); setEpForm({ title: "", description: "", episode_number: ch.episodes.length + 1, drive_url: "", thumbnail_url: "", duration_seconds: 0, is_preview: false, is_published: true }); setEpOpen(true); }}><Plus className="h-3.5 w-3.5" /> Episode</Button>
              <Button variant="ghost" className="!py-2 !text-xs !text-rose-600" onClick={() => setDelCh(ch)}><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
            <div className="border-t border-slate-100">
              {ch.episodes.map((ep: any) => (
                <div key={ep.id} className="flex items-center gap-3 border-b border-slate-50 px-4 py-3 last:border-0">
                  <GripVertical className="h-4 w-4 text-slate-300" />
                  <Play className="h-4 w-4 shrink-0 text-violet-600" />
                  <span className="flex-1 text-sm font-medium">{ep.episode_number}. {ep.title}</span>
                  {ep.is_preview && <Badge tone="blue">Preview</Badge>}
                  {!ep.is_published && <Badge tone="slate">Unpublished</Badge>}
                  <span className="text-xs text-slate-500">{fmtDuration(ep.duration_seconds)}</span>
                  <span className="hidden max-w-40 truncate text-xs text-emerald-600 md:block" title={ep.drive_file_id || ""}>{ep.drive_file_id ? `Drive: ${ep.drive_file_id.slice(0, 12)}…` : "No Drive link"}</span>
                  <button className="rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100" onClick={() => moveEpisode(ep, -1)}>↑</button>
                  <button className="rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100" onClick={() => moveEpisode(ep, 1)}>↓</button>
                  <button className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" onClick={() => setDelEp(ep)}><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              {ch.episodes.length === 0 && <p className="px-4 py-3 text-sm text-slate-400">No episodes in this chapter yet.</p>}
            </div>
          </div>
        ))}
      </div>

      <Modal open={chOpen} onClose={() => setChOpen(false)} title="Add chapter">
        <div className="space-y-3">
          <Input label="Chapter title" value={chForm.title} onChange={(e) => setChForm({ ...chForm, title: e.target.value })} />
          <Textarea label="Description" value={chForm.description} onChange={(e) => setChForm({ ...chForm, description: e.target.value })} />
          <Input label="Chapter number" type="number" value={chForm.chapter_number} onChange={(e) => setChForm({ ...chForm, chapter_number: Number(e.target.value) })} />
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setChOpen(false)}>Cancel</Button><Button onClick={addChapter} disabled={!chForm.title.trim()}>Add chapter</Button></div>
        </div>
      </Modal>

      <Modal open={epOpen} onClose={() => setEpOpen(false)} title={`Add episode — ${epChapter?.title || ""}`}>
        <div className="space-y-3">
          <Input label="Episode title" value={epForm.title} onChange={(e) => setEpForm({ ...epForm, title: e.target.value })} />
          <Textarea label="Description" value={epForm.description} onChange={(e) => setEpForm({ ...epForm, description: e.target.value })} />
          <Input label="Google Drive share link" value={epForm.drive_url} onChange={(e) => setEpForm({ ...epForm, drive_url: e.target.value })} placeholder="https://drive.google.com/file/d/…/view" />
          <p className="text-xs text-slate-500">The Drive file ID is extracted automatically. See docs/google-drive-setup.md for sharing setup.</p>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Episode number" type="number" value={epForm.episode_number} onChange={(e) => setEpForm({ ...epForm, episode_number: Number(e.target.value) })} />
            <Input label="Duration (seconds)" type="number" value={epForm.duration_seconds} onChange={(e) => setEpForm({ ...epForm, duration_seconds: Number(e.target.value) })} />
          </div>
          <Input label="Thumbnail URL (optional)" value={epForm.thumbnail_url} onChange={(e) => setEpForm({ ...epForm, thumbnail_url: e.target.value })} />
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={epForm.is_preview} onChange={(e) => setEpForm({ ...epForm, is_preview: e.target.checked })} /> Free preview</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={epForm.is_published} onChange={(e) => setEpForm({ ...epForm, is_published: e.target.checked })} /> Published</label>
          </div>
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setEpOpen(false)}>Cancel</Button><Button onClick={addEpisode} disabled={!epForm.title.trim()}>Add episode</Button></div>
        </div>
      </Modal>

      <ConfirmDialog open={!!delEp} onClose={() => setDelEp(null)} title="Delete episode?" body={`Delete "${delEp?.title}"? Student progress for it will also be removed.`}
        onConfirm={async () => { await api(`/api/admin/episodes/${delEp.id}`, { method: "DELETE" }); load(); }} />
      <ConfirmDialog open={!!delCh} onClose={() => setDelCh(null)} title="Delete chapter?" body={`Delete "${delCh?.title}" and all its episodes?`}
        onConfirm={async () => { await api(`/api/admin/chapters/${delCh.id}`, { method: "DELETE" }); load(); }} />
    </Shell>
  );
}
