"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Award, BadgeCheck, ExternalLink } from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Skeleton, EmptyState, ErrorState, Button } from "@/components/ui";

export function CertificateCard({ cert }: { cert: any }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border-4 border-violet-600 bg-white p-8 text-center text-slate-900 shadow-xl">
      <div className="flex justify-center"><Image src="/brand_assets/orynez-learn-logo.png" alt="Orynez Learn" width={190} height={60} className="h-12 w-auto" /></div>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-violet-600">Certificate of Completion</p>
      <p className="mt-4 text-sm text-slate-500">This certificate is proudly presented to</p>
      <p className="mt-1 font-display text-3xl font-extrabold">{cert.student_name}</p>
      <p className="mt-3 text-sm text-slate-500">for successfully completing</p>
      <p className="mt-1 text-xl font-bold text-violet-700">{cert.course_title}</p>
      <div className="mx-auto mt-6 flex max-w-md items-center justify-between border-t border-slate-200 pt-4 text-left">
        <div><p className="text-xs text-slate-500">Completion date</p><p className="text-sm font-bold">{fmtDate(cert.issued_at)}</p></div>
        <div><p className="text-xs text-slate-500">Certificate ID</p><p className="text-sm font-bold">{cert.certificate_id}</p></div>
        <div className="flex items-center gap-1 text-emerald-600"><BadgeCheck className="h-5 w-5" /><span className="text-xs font-bold">Verified</span></div>
      </div>
      <p className="mt-6 text-xs text-slate-400">Orynez Learn · Learn. Grow. Achieve. · Verify at orynezlearn /verify/{cert.certificate_id}</p>
    </div>
  );
}

export default function CertificatesPage() {
  const [certs, setCerts] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/api/student/certificates").then((d: any) => setCerts(d)).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);
  return (
    <Shell>
      <PageHeader title="My Certificates" subtitle="Certificates you have earned. Share or verify them anytime." />
      {loading ? <Skeleton className="h-80 w-full" /> : error ? <ErrorState message={error} />
        : certs.length === 0 ? <EmptyState title="No certificates yet" body="Complete a course to 100% and your certificate will appear here." />
        : <div className="grid gap-8 lg:grid-cols-2">
          {certs.map((c: any) => (
            <div key={c.id}>
              <CertificateCard cert={c} />
              <div className="mt-3 flex justify-end">
                <Link href={`/verify/${c.certificate_id}`}><Button variant="light">Verify online <ExternalLink className="h-4 w-4" /></Button></Link>
              </div>
            </div>
          ))}
        </div>}
    </Shell>
  );
}
