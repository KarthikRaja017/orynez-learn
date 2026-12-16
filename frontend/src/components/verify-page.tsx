"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ShieldAlert, Search } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { Button } from "@/components/ui";

export default function VerifyPage({ initialId = "" }: { initialId?: string }) {
  
  const [id, setId] = useState(initialId);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [checked, setChecked] = useState(false);

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    setError(""); setResult(null);
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const r = await fetch(`${API}/api/public/certificates/verify/${encodeURIComponent(id.trim())}`);
      const j = await r.json();
      if (!r.ok) throw new Error("Certificate not found");
      setResult(j.data);
    } catch { setError("No certificate matches that ID. Check the ID and try again."); }
    setChecked(true);
  }
  useEffect(() => { if (initialId) verify(); }, []);

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/"><Image src="/brand_assets/orynez-learn-logo.png" alt="Orynez Learn" width={170} height={54} className="h-11 w-auto" /></Link>
        <Link href="/login" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold">Sign in</Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="relative overflow-hidden rounded-3xl">
          <Image src={IMAGES.graduation} alt="Graduation" width={1200} height={500} className="h-48 w-full object-cover" />
          <div className="absolute inset-0 bg-black/50" />
          <h1 className="absolute bottom-5 left-6 text-3xl font-extrabold">Verify a certificate</h1>
        </div>
        <form onSubmit={verify} className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Enter certificate ID, e.g. OL-2026-ABC123"
              className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-9 pr-3 text-sm outline-none placeholder:text-slate-500 focus:border-violet-400" />
          </div>
          <Button type="submit">Verify</Button>
        </form>
        {checked && result && (
          <div className="mt-6 rounded-3xl border border-emerald-400/40 bg-emerald-500/10 p-6">
            <div className="flex items-center gap-3"><BadgeCheck className="h-10 w-10 text-emerald-400" /><div><p className="text-lg font-extrabold text-emerald-300">Valid certificate</p><p className="text-sm text-slate-300">Issued by Orynez Learn</p></div></div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between border-b border-white/10 pb-2"><dt className="text-slate-400">Recipient</dt><dd className="font-bold">{result.student_name}</dd></div>
              <div className="flex justify-between border-b border-white/10 pb-2"><dt className="text-slate-400">Course</dt><dd className="font-bold">{result.course_title}</dd></div>
              <div className="flex justify-between border-b border-white/10 pb-2"><dt className="text-slate-400">Completion</dt><dd className="font-bold">{result.completion_percent}%</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Issued</dt><dd className="font-bold">{new Date(result.issued_at).toLocaleDateString("en-IN")}</dd></div>
            </dl>
          </div>
        )}
        {checked && error && (
          <div className="mt-6 flex items-center gap-3 rounded-3xl border border-rose-400/40 bg-rose-500/10 p-6">
            <ShieldAlert className="h-8 w-8 text-rose-400" /><p className="text-sm font-medium text-rose-200">{error}</p>
          </div>
        )}
        <p className="mt-6 text-center text-xs text-slate-500">Verification shows only the certificate facts — no student account information is exposed.</p>
      </main>
    </div>
  );
}
