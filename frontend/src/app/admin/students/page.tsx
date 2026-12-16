"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Upload, KeyRound, Trash2, Eye } from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Button, Badge, Skeleton, EmptyState, ErrorState, SearchInput, Modal, Input, Select, ConfirmDialog } from "@/components/ui";

export default function AdminStudents() {
  const [students, setStudents] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", username: "", password: "" });
  const [created, setCreated] = useState<any>(null);
  const [del, setDel] = useState<any>(null);
  const [reset, setReset] = useState<any>(null);
  const [bulk, setBulk] = useState<any>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    try { const d: any = await api(`/api/admin/students?q=${encodeURIComponent(q)}${status ? `&status=${status}` : ""}`); setStudents(d); }
    catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    try {
      const d: any = await api("/api/admin/students", { method: "POST", body: JSON.stringify(form) });
      setCreated(d); setFormOpen(false); load();
    } catch (e) { alert(e instanceof Error ? e.message : "Create failed"); }
  }
  async function doReset(s: any) {
    const d: any = await api(`/api/admin/students/${s.id}/reset-password`, { method: "POST" });
    setReset({ ...s, temporary_password: d.temporary_password });
  }
  async function uploadBulk(file: File) {
    const fd = new FormData(); fd.append("file", file);
    const token = localStorage.getItem("ol_access");
    const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const r = await fetch(`${API}/api/admin/students/bulk-upload`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
    const j = await r.json();
    if (!r.ok) { alert(j.detail?.message || "Upload failed"); return; }
    setBulk(j.data); load();
  }

  return (
    <Shell admin>
      <PageHeader title="Students" subtitle="Manage student accounts, enrollments and access."
        actions={<><input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => e.target.files?.[0] && uploadBulk(e.target.files[0])} />
          <Button variant="secondary" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Bulk upload (CSV / Excel)</Button>
          <Button onClick={() => setFormOpen(true)}><Plus className="h-4 w-4" /> New student</Button></>} />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="w-full sm:w-72"><SearchInput value={q} onChange={setQ} placeholder="Search name, email…" /></div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">
          <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option>
        </select>
        <Button variant="secondary" onClick={load}>Search</Button>
      </div>
      {created?.temporary_password && <p className="mb-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">Student created. Temporary password (share once, securely): <b>{created.temporary_password}</b></p>}
      {reset && <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">New temporary password for {reset.full_name}: <b>{reset.temporary_password}</b> — share it once, securely.</p>}
      {loading ? <Skeleton className="h-96 w-full" /> : error ? <ErrorState message={error} />
        : students.length === 0 ? <EmptyState title="No students yet" body="Create a student or bulk-upload a CSV/Excel file." />
        : <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
              <th className="px-4 py-3">Student</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Enrollments</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Registered</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody>{students.map((s: any) => (
              <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold">{s.full_name}<span className="block text-xs font-normal text-slate-400">@{s.username}</span></td>
                <td className="px-4 py-3">{s.email}</td><td className="px-4 py-3">{s.phone || "—"}</td>
                <td className="px-4 py-3">{s.active_enrollments}</td>
                <td className="px-4 py-3"><Badge tone={s.status === "active" ? "green" : "slate"}>{s.status}</Badge></td>
                <td className="px-4 py-3 text-slate-500">{fmtDate(s.created_at)}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/students/${s.id}`}><Button variant="ghost" className="!px-2 !py-1.5 !text-xs"><Eye className="h-4 w-4" /></Button></Link>
                  <Button variant="ghost" className="!px-2 !py-1.5 !text-xs" onClick={() => doReset(s)} title="Reset password"><KeyRound className="h-4 w-4" /></Button>
                  <Button variant="ghost" className="!px-2 !py-1.5 !text-xs !text-rose-600" onClick={() => setDel(s)}><Trash2 className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="New student">
        <div className="space-y-3">
          <Input label="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Username (optional)" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <Input label="Password (optional — a temporary one is generated if blank)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <p className="text-xs text-slate-500">Passwords are hashed with bcrypt and never stored in plain text.</p>
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button><Button onClick={save} disabled={!form.full_name.trim() || !form.email.trim()}>Create student</Button></div>
        </div>
      </Modal>
      <Modal open={!!bulk} onClose={() => setBulk(null)} title="Bulk upload result">
        <p className="text-sm">Created <b>{bulk?.created_count}</b> students. Temporary passwords:</p>
        <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto text-sm">
          {bulk?.created?.map((c: any) => <li key={c.email} className="rounded-lg bg-slate-50 px-3 py-2">{c.email} — <b>{c.temporary_password}</b></li>)}
        </ul>
        {bulk?.errors?.length > 0 && <div className="mt-3"><p className="text-sm font-bold text-rose-600">Errors</p>{bulk.errors.map((e: any, i: number) => <p key={i} className="text-xs text-rose-600">Row {e.row}: {e.error}</p>)}</div>}
        <p className="mt-3 text-xs text-slate-500">Share temporary passwords once, securely. They are not stored in plain text.</p>
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} title="Delete student?" body={`Delete ${del?.full_name}? Their enrollments, progress, notes and certificates will be removed.`}
        onConfirm={async () => { await api(`/api/admin/students/${del.id}`, { method: "DELETE" }); load(); }} />
    </Shell>
  );
}
