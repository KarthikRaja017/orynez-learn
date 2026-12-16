"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Award, BadgeCheck, Copy, Check, ExternalLink } from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Avatar, Badge, Button, Card, CountUp, EmptyState, ErrorState, FadeIn, Pagination,
  ProgressBar, SearchInput, SkeletonRows, Stagger, StaggerItem, StatCard, TableShell,
  tdClass, thClass, trClass,
} from "@/components/ui";
import { CertificateArt, EmptyCertArt, EmptySearchArt, Float } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */


const GRADS = ["bg-violet-gradient","bg-blue-gradient","bg-teal-gradient","bg-green-gradient","bg-orange-gradient","bg-pink-gradient","bg-rainbow-gradient"];
const HOVERS = ["hover:!bg-violet-50/70","hover:!bg-sky-50/70","hover:!bg-teal-50/70","hover:!bg-emerald-50/70","hover:!bg-orange-50/70","hover:!bg-pink-50/70"];
const hashOf = (seed: unknown) => { let h=0; const s=String(seed??""); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };
const gradFor = (seed: unknown) => GRADS[hashOf(seed)%GRADS.length];
const BADGE_TONES = ["violet","blue","teal","green","orange","pink"] as const;
const badgeFor = (seed: unknown) => BADGE_TONES[hashOf(seed)%BADGE_TONES.length];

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
      <FadeIn>
        <div className="relative mb-6 overflow-hidden rounded-2xl bg-rainbow-soft p-5 ring-1 ring-inset ring-brand-100 shadow-card md:p-6">
          <div className="bg-dotgrid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1 basis-64">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">People</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">Certificates</h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">All certificates issued across the platform. Each one has a public verification page.</p>
              <div className="mt-3.5 flex flex-wrap gap-2"><Badge tone="orange" dot>{rows.length} issued</Badge><Badge tone="violet" dot>{uniqueStudents} certified students</Badge><Badge tone="teal" dot>{avgCompletion}% average completion</Badge></div>
            </div>
            <Float className="hidden shrink-0 sm:block"><CertificateArt className="w-32 lg:w-40" /></Float>
            
          </div>
        </div>
      </FadeIn>

      {!loading && !error && rows.length > 0 && (
        <Stagger className="mb-6 grid gap-4 sm:grid-cols-3">
          <StaggerItem className="h-full"><StatCard label="Certificates issued" value={rows.length}
            sub="across all courses" accent="amber" icon={<Award className="h-5 w-5" />} /></StaggerItem>
          <StaggerItem className="h-full"><StatCard label="Certified students" value={uniqueStudents}
            sub="unique certificate holders" accent="violet" icon={<BadgeCheck className="h-5 w-5" />} /></StaggerItem>
          <StaggerItem className="h-full"><StatCard label="Average completion" value={<><CountUp value={avgCompletion} />%</>}
            sub="at time of issue" accent="emerald" icon={<Check className="h-5 w-5" />} /></StaggerItem>
        </Stagger>
      )}

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 border-t-4 !border-t-amber-400 p-4">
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
          illustration={<Float><EmptyCertArt className="w-full" /></Float>}
          title="No certificates issued yet"
          body="Certificates are issued automatically when a student meets a course's completion requirement."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          illustration={<Float slow><EmptySearchArt className="w-full" /></Float>}
          title="No certificates match your search"
          body="Try a different certificate ID, student name or course title."
          action={<Button variant="secondary" onClick={() => setQ("")}>Clear search</Button>}
        />
      ) : (
        <FadeIn>
          <TableShell>
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="bg-rainbow-soft">
                  <th className={thClass()}>Certificate ID</th>
                  <th className={thClass()}>Student</th>
                  <th className={thClass()}>Course</th>
                  <th className={thClass()}>Completion</th>
                  <th className={thClass()}>Issued</th>
                  <th className={`${thClass()} text-right`}>Verify</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((c: any, i: number) => (
                  <tr key={c.id} className={`group ${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                    <td className={tdClass}>
                      <span className="inline-flex items-center gap-1.5">
                        <span className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-white shadow-card ${gradFor(c.certificate_id)}`}>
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
                        <Avatar name={c.student_name || "?"} size={36} className="transition duration-300" />
                        <span className="font-bold text-slate-800">{c.student_name}</span>
                      </span>
                    </td>
                    <td className={`${tdClass} font-semibold text-slate-700`}>{c.course_title}</td>
                    <td className={tdClass}>
                      <span className="flex min-w-32 items-center gap-2.5">
                        <ProgressBar value={Number(c.completion_percent) || 0} height="h-1.5" className="flex-1" />
                        <Badge tone={Number(c.completion_percent) >= 100 ? "teal" : Number(c.completion_percent) >= 80 ? "green" : "orange"}>{c.completion_percent}%</Badge>
                      </span>
                    </td>
                    <td className={`${tdClass} font-medium text-slate-500`}>{fmtDate(c.issued_at)}</td>
                    <td className={`${tdClass} text-right`}>
                      <Link href={`/verify/${c.certificate_id}`} target="_blank"
                        className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-brand-600 transition hover:bg-pink-50 hover:text-pink-700 active:scale-95">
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
