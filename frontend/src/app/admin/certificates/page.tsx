"use client";
import { useEffect, useState } from "react";
import { Award, ExternalLink } from "lucide-react";
import Link from "next/link";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Skeleton, EmptyState, ErrorState, Badge } from "@/components/ui";

export default function AdminCertificates() {
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { api("/api/admin/certificates").then((d: any) => setRows(d)).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, []);
  return (
    <Shell admin>
      <PageHeader title="Certificates" subtitle="All certificates issued across the platform." />
      {loading ? <Skeleton className="h-96 w-full" /> : error ? <ErrorState message={error} />
        : rows.length === 0 ? <EmptyState title="No certificates issued yet" body="Certificates are issued automatically when a student meets a course's completion requirement." />
        : <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
              <th className="px-4 py-3">Certificate ID</th><th className="px-4 py-3">Student</th><th className="px-4 py-3">Course</th><th className="px-4 py-3">Completion</th><th className="px-4 py-3">Issued</th><th className="px-4 py-3"></th>
            </tr></thead>
            <tbody>{rows.map((c: any) => (
              <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-bold">{c.certificate_id}</td>
                <td className="px-4 py-3 font-semibold">{c.student_name}</td>
                <td className="px-4 py-3">{c.course_title}</td>
                <td className="px-4 py-3"><Badge tone="green">{c.completion_percent}%</Badge></td>
                <td className="px-4 py-3">{fmtDate(c.issued_at)}</td>
                <td className="px-4 py-3 text-right"><Link href={`/verify/${c.certificate_id}`} target="_blank" className="inline-flex items-center gap-1 text-sm font-bold text-violet-600"><Award className="h-4 w-4" /> Verify <ExternalLink className="h-3.5 w-3.5" /></Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>}
    </Shell>
  );
}
