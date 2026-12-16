"use client";
import { useEffect, useState } from "react";
import { Plus, Megaphone, Trash2 } from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Button, Badge, Skeleton, EmptyState, ErrorState, Modal, Input, Textarea, Select, ConfirmDialog } from "@/components/ui";

export default function AnnouncementsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState<any>(null);
  const [form, setForm] = useState({ title: "", message: "", scope: "platform", course_id: "" });

  async function load() {
    setLoading(true);
    try { setRows(await api("/api/admin/announcements") as any); setCourses(await api("/api/admin/courses?per_page=100") as any); }
    catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    try {
      await api("/api/admin/announcements", { method: "POST", body: JSON.stringify({ ...form, course_id: form.scope === "course" ? form.course_id : null }) });
      setOpen(false); setForm({ title: "", message: "", scope: "platform", course_id: "" }); load();
    } catch (e) { alert(e instanceof Error ? e.message : "Publish failed"); }
  }

  return (
    <Shell admin>
      <PageHeader title="Announcements" subtitle="Platform-wide or course-specific announcements. Publishing notifies the relevant students."
        actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New announcement</Button>} />
      {loading ? <Skeleton className="h-96 w-full" /> : error ? <ErrorState message={error} />
        : rows.length === 0 ? <EmptyState title="No announcements yet" body="Publish your first announcement to reach all students or one course." />
        : rows.map((a: any) => (
          <div key={a.id} className="mb-3 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
            <div className="flex-1">
              <p className="font-bold">{a.title} <Badge tone={a.scope === "platform" ? "violet" : "blue"}>{a.scope === "platform" ? "Platform-wide" : `Course: ${a.course_title || ""}`}</Badge></p>
              <p className="mt-1 text-sm text-slate-600">{a.message}</p>
              <p className="mt-1 text-xs text-slate-400">{fmtDate(a.created_at)}</p>
            </div>
            <Button variant="ghost" className="!text-rose-600" onClick={() => setDel(a)}><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
      <Modal open={open} onClose={() => setOpen(false)} title="New announcement">
        <div className="space-y-3">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Textarea label="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <Select label="Audience" value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })}>
            <option value="platform">All students (platform-wide)</option>
            <option value="course">One course only</option>
          </Select>
          {form.scope === "course" && (
            <Select label="Course" value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })}>
              <option value="">— Select course —</option>{courses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </Select>
          )}
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save} disabled={!form.title.trim() || !form.message.trim()}>Publish announcement</Button></div>
        </div>
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} title="Delete announcement?" body={`Delete "${del?.title}"?`}
        onConfirm={async () => { await api(`/api/admin/announcements/${del.id}`, { method: "DELETE" }); load(); }} />
    </Shell>
  );
}
