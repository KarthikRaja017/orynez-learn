"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Award, BadgeCheck, Copy, Check, ExternalLink } from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Avatar, Badge, Button, Card, EmptyState, ErrorState, FadeIn, Pagination,
  ProgressBar, SearchInput, SkeletonRows, StatCard, TableShell,
  tdClass, thClass, trClass,
} from "@/components/ui";
import { EmptyCertArt, EmptySearchArt } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */

const PAGE_SIZE = 15;

export default function AdminCertificates() {
  const toast = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api("/api/admin/certificates")
      .then((d: any) => setRows(Array.isArray(d) ? d : []))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load certificates"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function copyId(certificateId: string) {
    try {
      await navigator.clipboard.writeText(certificateId);
      setCopiedId(certificateId);
      toast.success("Copied", "Certificate ID copied to your clipboard.");
    } catch {
      toast.info("Copy manually", "Select the certificate ID and copy it.");
    }
  }

  const filtered = rows.filter((c) =>
    [c.certificate_id, c.student_name, c.course_title].some((v) =>
      String(v || "").toLowerCase().includes(q.trim().toLowerCase())));
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const avgCompletion = rows.length
    ? Math.round(rows.reduce((sum, c) => sum + (Number(c.completion_percent) || 0), 0) / rows.length)
    : 0;
  const uniqueStudents = new Set(rows.map((c) => c.student_name)).size;

  return (
    <Shell admin>
      <PageHeader
        eyebrow="People"
        title="Certificates"
        subtitle="All certificates issued across the platform. Each one has a public verification page."
      />

      {!loading && !error && rows.length > 0 && (
        <FadeIn>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard label="Certificates issued" value={rows.length}
              sub="across all courses" accent="amber" icon={<Award className="h-5 w-5" />} />
            <StatCard label="Certified students" value={uniqueStudents}
              sub="unique certificate holders" accent="violet" icon={<BadgeCheck className="h-5 w-5" />} />
            <StatCard label="Average completion" value={`${avgCompletion}%`}
              sub="at time of issue" accent="emerald" icon={<Check className="h-5 w-5" />} />
          </div>
        </FadeIn>
      )}

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 p-4">
          <SearchInput
            value={q}
            onChange={(v) => { setQ(v); setPage(1); }}
            placeholder="Search certificate ID, student or course…"
            className="w-full sm:w-96"
          />
          {!loading && !error && (
            <p className="ml-auto text-sm font-semibold text-slate-500" aria-live="polite">
              {filtered.length} certificate{filtered.length === 1 ? "" : "s"}{q.trim() ? " matching your search" : ""}
            </p>
          )}
        </Card>
      </FadeIn>

      {loading ? (
        <SkeletonRows count={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          illustration={<EmptyCertArt className="w-full" />}
          title="No certificates issued yet"
          body="Certificates are issued automatically when a student meets a course's completion requirement."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          illustration={<EmptySearchArt className="w-full" />}
          title="No certificates match your search"
          body="Try a different certificate ID, student name or course title."
          action={<Button variant="secondary" onClick={() => setQ("")}>Clear search</Button>}
        />
      ) : (
        <FadeIn>
          <TableShell>
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="bg-paper/70">
                  <th className={thClass()}>Certificate ID</th>
                  <th className={thClass()}>Student</th>
                  <th className={thClass()}>Course</th>
                  <th className={thClass()}>Completion</th>
                  <th className={thClass()}>Issued</th>
                  <th className={`${thClass()} text-right`}>Verify</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((c: any) => (
                  <tr key={c.id} className={trClass()}>
                    <td className={tdClass}>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="rounded-lg bg-paper px-2.5 py-1 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">
                          {c.certificate_id}
                        </span>
                        <button type="button" aria-label={`Copy certificate ID ${c.certificate_id}`}
                          onClick={() => copyId(c.certificate_id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-700">
                          {copiedId === c.certificate_id
                            ? <Check className="h-3.5 w-3.5 text-emerald-600" />
                            : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </span>
                    </td>
                    <td className={tdClass}>
                      <span className="flex items-center gap-3">
                        <Avatar name={c.student_name || "?"} size={36} />
                        <span className="font-bold text-slate-800">{c.student_name}</span>
                      </span>
                    </td>
                    <td className={`${tdClass} font-semibold text-slate-700`}>{c.course_title}</td>
                    <td className={tdClass}>
                      <span className="flex min-w-32 items-center gap-2.5">
                        <ProgressBar value={Number(c.completion_percent) || 0} height="h-1.5" className="flex-1" />
                        <Badge tone="green">{c.completion_percent}%</Badge>
                      </span>
                    </td>
                    <td className={`${tdClass} font-medium text-slate-500`}>{fmtDate(c.issued_at)}</td>
                    <td className={`${tdClass} text-right`}>
                      <Link href={`/verify/${c.certificate_id}`} target="_blank"
                        className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-brand-600 transition hover:bg-brand-50 hover:text-brand-700">
                        <Award className="h-4 w-4" /> Verify <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableShell>
          <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
        </FadeIn>
      )}
    </Shell>
  );
}
