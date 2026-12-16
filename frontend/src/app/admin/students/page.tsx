"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check, Copy, Eye, KeyRound, Plus, ShieldAlert, Trash2, Upload, X,
} from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Avatar, Badge, Button, ButtonLink, Card, ConfirmDialog, EmptyState,
  ErrorState, FadeIn, Pagination, SearchInput, Select, SkeletonRows,
  TableShell, tdClass, thClass, trClass,
} from "@/components/ui";
import { EmptySearchArt, EmptyStudentsArt } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */

const PAGE_SIZE = 15;
const statusTone = (s: string) =>
  s === "active" ? "green" as const : s === "suspended" ? "rose" as const : "slate" as const;

export default function AdminStudents() {
  const toast = useToast();
  const [students, setStudents] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [del, setDel] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [reset, setReset] = useState<any>(null);
  const [resettingId, setResettingId] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState(1);
  const firstLoad = useRef(true);

  const load = useCallback(async (query: string, st: string) => {
    setLoading(true);
    try {
      const d: any = await api(`/api/admin/students?q=${encodeURIComponent(query)}${st ? `&status=${st}` : ""}`);
      setStudents(Array.isArray(d) ? d : []);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load students");
    }
    setLoading(false);
  }, []);

  useEffect(() => { load("", ""); }, [load]);
  useEffect(() => {
    if (firstLoad.current) { firstLoad.current = false; return; }
    setPage(1);
    const t = window.setTimeout(() => load(q, status), 350);
    return () => window.clearTimeout(t);
  }, [q, status, load]);

  async function doReset(s: any) {
    setResettingId(s.id);
    try {
      const d: any = await api(`/api/admin/students/${s.id}/reset-password`, { method: "POST" });
      setReset({ ...s, temporary_password: d.temporary_password });
      setCopied(false);
      toast.success("Password reset", `A new temporary password was generated for ${s.full_name}.`);
    } catch (e) {
      toast.error("Could not reset password", e instanceof Error ? e.message : "Reset failed");
    }
    setResettingId("");
  }

  async function copyPassword() {
    if (!reset?.temporary_password) return;
    try {
      await navigator.clipboard.writeText(reset.temporary_password);
      setCopied(true);
      toast.success("Copied", "Temporary password copied to your clipboard.");
    } catch {
      toast.info("Copy manually", "Select the password text and copy it.");
    }
  }

  async function remove() {
    if (!del) return;
    setDeleting(true);
    try {
      await api(`/api/admin/students/${del.id}`, { method: "DELETE" });
      toast.success("Student deleted", `${del.full_name} and their learning data were removed.`);
      setDel(null);
      load(q, status);
    } catch (e) {
      toast.error("Could not delete student", e instanceof Error ? e.message : "Delete failed");
    }
    setDeleting(false);
  }

  const filtering = q.trim() !== "" || status !== "";
  const pageCount = Math.max(1, Math.ceil(students.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = students.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <Shell admin>
      <PageHeader
        eyebrow="People"
        title="Students"
        subtitle="Manage student accounts, enrollments and access."
        actions={
          <>
            <ButtonLink href="/admin/students/bulk-upload" variant="secondary">
              <Upload className="h-4 w-4" /> Bulk upload
            </ButtonLink>
            <ButtonLink href="/admin/students/new"><Plus className="h-4 w-4" /> New student</ButtonLink>
          </>
        }
      />

      {reset?.temporary_password && (
        <FadeIn>
          <div role="alert" className="mb-6 overflow-hidden rounded-3xl border border-amber-200 bg-amber-50 shadow-card">
            <div className="flex flex-wrap items-center gap-4 p-5">
              <span className="rounded-2xl bg-amber-100 p-3 text-amber-700 ring-1 ring-inset ring-amber-200">
                <ShieldAlert className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1 basis-64">
                <p className="font-display font-bold text-amber-900">
                  New temporary password for {reset.full_name}
                </p>
                <p className="mt-0.5 text-sm text-amber-800">
                  Share it once, securely — it will not be shown again. The student should change it after signing in.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <code className="rounded-xl bg-white px-4 py-2.5 font-mono text-base font-bold tracking-wide text-slate-900 ring-1 ring-inset ring-amber-200">
                  {reset.temporary_password}
                </code>
                <Button variant="secondary" size="sm" onClick={copyPassword}>
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <button type="button" aria-label="Dismiss temporary password"
                  onClick={() => setReset(null)}
                  className="rounded-lg p-2 text-amber-700 transition hover:bg-amber-100">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </FadeIn>
      )}

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Search name, email…" className="w-full sm:w-80" />
          <div className="w-full sm:w-52">
            <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </Select>
          </div>
          {!loading && !error && (
            <p className="ml-auto text-sm font-semibold text-slate-500" aria-live="polite">
              {students.length} student{students.length === 1 ? "" : "s"}{filtering ? " matching your filters" : ""}
            </p>
          )}
        </Card>
      </FadeIn>

      {loading ? (
        <SkeletonRows count={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(q, status)} />
      ) : students.length === 0 ? (
        filtering ? (
          <EmptyState
            illustration={<EmptySearchArt className="w-full" />}
            title="No students match your filters"
            body="Try a different search term, or clear the status filter to see everyone."
            action={<Button variant="secondary" onClick={() => { setQ(""); setStatus(""); }}>Clear filters</Button>}
          />
        ) : (
          <EmptyState
            illustration={<EmptyStudentsArt className="w-full" />}
            title="No students yet"
            body="Create a student one at a time, or bulk-upload a whole class from CSV or Excel."
            action={
              <div className="flex flex-wrap justify-center gap-2.5">
                <ButtonLink href="/admin/students/new"><Plus className="h-4 w-4" /> New student</ButtonLink>
                <ButtonLink href="/admin/students/bulk-upload" variant="secondary"><Upload className="h-4 w-4" /> Bulk upload</ButtonLink>
              </div>
            }
          />
        )
      ) : (
        <FadeIn>
          <TableShell>
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="bg-paper/70">
                  <th className={thClass()}>Student</th>
                  <th className={thClass()}>Email</th>
                  <th className={thClass()}>Phone</th>
                  <th className={thClass()}>Enrollments</th>
                  <th className={thClass()}>Status</th>
                  <th className={thClass()}>Registered</th>
                  <th className={`${thClass()} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((s: any) => (
                  <tr key={s.id} className={trClass()}>
                    <td className={tdClass}>
                      <Link href={`/admin/students/${s.id}`} className="flex items-center gap-3">
                        <Avatar name={s.full_name} size={40} />
                        <span className="min-w-0">
                          <span className="block truncate font-bold text-slate-800">{s.full_name}</span>
                          <span className="block truncate text-xs font-medium text-slate-400">@{s.username}</span>
                        </span>
                      </Link>
                    </td>
                    <td className={`${tdClass} font-medium text-slate-600`}>{s.email}</td>
                    <td className={`${tdClass} font-medium text-slate-600`}>{s.phone || "—"}</td>
                    <td className={tdClass}>
                      <Badge tone={s.active_enrollments > 0 ? "violet" : "slate"}>{s.active_enrollments} active</Badge>
                    </td>
                    <td className={tdClass}><Badge tone={statusTone(s.status)} dot>{s.status}</Badge></td>
                    <td className={`${tdClass} font-medium text-slate-500`}>{fmtDate(s.created_at)}</td>
                    <td className={`${tdClass} text-right`}>
                      <span className="inline-flex items-center gap-1">
                        <Link href={`/admin/students/${s.id}`} aria-label={`View ${s.full_name}`}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-brand-50 hover:text-brand-700">
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button type="button" aria-label={`Reset password for ${s.full_name}`}
                          title="Reset password" disabled={resettingId === s.id}
                          onClick={() => doReset(s)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-700 disabled:opacity-40">
                          <KeyRound className="h-4 w-4" />
                        </button>
                        <button type="button" aria-label={`Delete ${s.full_name}`}
                          onClick={() => setDel(s)}
                          className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableShell>
          <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
        </FadeIn>
      )}

      <ConfirmDialog
        open={!!del} onClose={() => setDel(null)} title="Delete student?"
        body={`Delete ${del?.full_name}? Their enrollments, progress, notes and certificates will be removed.`}
        busy={deleting} onConfirm={remove}
      />
    </Shell>
  );
}
