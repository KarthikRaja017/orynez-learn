"use client";

export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Copy, Eye, Trash2, Pencil } from "lucide-react";
import { api } from "@/lib/api";
import { courseImage } from "@/lib/images";
import { Shell, PageHeader } from "@/components/layout";
import { Button, Badge, Skeleton, EmptyState, ErrorState, SearchInput, Modal, Input, Textarea, Select, ConfirmDialog } from "@/components/ui";

const EMPTY = { title: "", subtitle: "", description: "", thumbnail_url: "", banner_url: "", category_id: "", instructor_name: "", difficulty: "Beginner", estimated_duration_minutes: 0, status: "Draft", visibility: "enrolled", learning_objectives: "", prerequisites: "", what_you_will_learn: "" };

export default function AdminCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY);
  const [del, setDel] = useState<any>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    try {
      const d: any = await api(`/api/admin/courses?q=${encodeURIComponent(q)}${status ? `&status=${status}` : ""}`);
      setCourses(d);
      setCats(await api("/api/admin/categories") as any);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    setLoading(false);
  }
  useEffect(() => { const v = new URLSearchParams(window.location.search).get("q"); if (v) setQ(v); load(); }, []);

  function openNew() { setEditing(null); setForm(EMPTY); setFormOpen(true); }
  function openEdit(c: any) {
    setEditing(c);
    setForm({ ...EMPTY, ...c, category_id: c.category_id || "", learning_objectives: (c.learning_objectives || []).join("\n"), prerequisites: (c.prerequisites || []).join("\n"), what_you_will_learn: (c.what_you_will_learn || []).join("\n") });
    setFormOpen(true);
  }
  async function save() {
    const payload = { ...form, estimated_duration_minutes: Number(form.estimated_duration_minutes) || 0, category_id: form.category_id || null,
      learning_objectives: form.learning_objectives.split("\n").map((s: string) => s.trim()).filter(Boolean),
      prerequisites: form.prerequisites.split("\n").map((s: string) => s.trim()).filter(Boolean),
      what_you_will_learn: form.what_you_will_learn.split("\n").map((s: string) => s.trim()).filter(Boolean) };
    try {
      if (editing) await api(`/api/admin/courses/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
      else await api("/api/admin/courses", { method: "POST", body: JSON.stringify(payload) });
      setFormOpen(false); load();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Save failed"); }
  }
  async function duplicate(c: any) { await api(`/api/admin/courses/${c.id}/duplicate`, { method: "POST" }); load(); }
  async function togglePublish(c: any) { await api(`/api/admin/courses/${c.id}/${c.status === "Published" ? "unpublish" : "publish"}`, { method: "POST" }); load(); }

  return (
    <Shell admin>
      <PageHeader title="Courses" subtitle="Create, publish and manage all courses." actions={<Button onClick={openNew}><Plus className="h-4 w-4" /> New course</Button>} />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="w-full sm:w-72"><SearchInput value={q} onChange={setQ} placeholder="Search courses…" /></div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">
          <option value="">All statuses</option><option>Draft</option><option>Published</option><option>Archived</option>
        </select>
        <Button variant="secondary" onClick={load}>Search</Button>
      </div>
      {msg && <p className="mb-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{msg}</p>}
      {loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-64" />)}</div>
        : error ? <ErrorState message={error} />
        : courses.length === 0 ? <EmptyState title="No courses yet" body="Create your first course to start teaching." />
        : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c: any) => (
            <div key={c.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="relative h-44">
                <Image src={c.thumbnail_url || courseImage(c.id)} alt={c.title} fill className="object-cover" />
                <span className="absolute left-3 top-3"><Badge tone={c.status === "Published" ? "green" : c.status === "Archived" ? "slate" : "amber"}>{c.status}</Badge></span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold leading-snug">{c.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{c.category_name || "Uncategorised"} · {c.instructor_name || "—"} · {c.chapter_count} chapters · {c.episode_count} episodes · {c.enrollment_count} enrolled</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/admin/courses/${c.id}`}><Button variant="secondary" className="!py-2 !text-xs"><Eye className="h-3.5 w-3.5" /> Manage</Button></Link>
                  <Button variant="secondary" className="!py-2 !text-xs" onClick={() => openEdit(c)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                  <Button variant="secondary" className="!py-2 !text-xs" onClick={() => duplicate(c)}><Copy className="h-3.5 w-3.5" /> Duplicate</Button>
                  <Button variant="secondary" className="!py-2 !text-xs" onClick={() => togglePublish(c)}>{c.status === "Published" ? "Unpublish" : "Publish"}</Button>
                  <Button variant="ghost" className="!py-2 !text-xs !text-rose-600" onClick={() => setDel(c)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
                </div>
              </div>
            </div>
          ))}
        </div>}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? "Edit course" : "New course"}>
        <div className="space-y-3">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <option value="">— None —</option>{cats.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Select label="Difficulty" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All Levels</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option>Draft</option><option>Published</option><option>Archived</option>
            </Select>
            <Select label="Visibility" value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}>
              <option value="enrolled">Enrolled students</option><option value="public">Public (recommended)</option><option value="hidden">Hidden</option>
            </Select>
          </div>
          <Input label="Instructor name" value={form.instructor_name} onChange={(e) => setForm({ ...form, instructor_name: e.target.value })} />
          <Input label="Thumbnail URL" value={form.thumbnail_url} onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })} placeholder="https://… (leave blank for auto image)" />
          <Input label="Banner URL" value={form.banner_url} onChange={(e) => setForm({ ...form, banner_url: e.target.value })} placeholder="https://… (optional)" />
          <Input label="Estimated duration (minutes)" type="number" value={form.estimated_duration_minutes} onChange={(e) => setForm({ ...form, estimated_duration_minutes: e.target.value })} />
          <Textarea label="What students will learn (one per line)" value={form.what_you_will_learn} onChange={(e) => setForm({ ...form, what_you_will_learn: e.target.value })} />
          <Textarea label="Learning objectives (one per line)" value={form.learning_objectives} onChange={(e) => setForm({ ...form, learning_objectives: e.target.value })} />
          <Textarea label="Prerequisites (one per line)" value={form.prerequisites} onChange={(e) => setForm({ ...form, prerequisites: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={!form.title.trim()}>Save course</Button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} title="Delete course?"
        body={`Delete "${del?.title}"? All its chapters, episodes, enrollments and progress will be removed.`}
        onConfirm={async () => { await api(`/api/admin/courses/${del.id}`, { method: "DELETE" }); load(); }} />
    </Shell>
  );
}
