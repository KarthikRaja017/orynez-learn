"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock } from "lucide-react";
import { login, isAdmin } from "@/lib/api";
import { IMAGES } from "@/lib/images";
import { Button, Input } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const user = await login(email, password);
      router.push(user.roles.includes("STUDENT") && !user.roles.includes("SUPER_ADMIN") && !user.roles.includes("ADMIN") ? "/dashboard" : "/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen bg-[#0b1020] text-white">
      <div className="hidden w-1/2 flex-col justify-between p-10 lg:flex">
        <Image src="/brand_assets/orynez-learn-logo.png" alt="Orynez Learn" width={190} height={60} className="h-12 w-auto" />
        <div>
          <h1 className="text-5xl font-extrabold leading-tight">Learn. Grow.<br />Achieve.</h1>
          <p className="mt-4 max-w-md text-lg text-slate-300">Your courses, progress and certificates — all in one beautiful place.</p>
        </div>
        <Image src={IMAGES.students} alt="Students learning" width={900} height={560} className="rounded-3xl object-cover" />
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-8 shadow-2xl backdrop-blur">
          <div className="mb-6 flex justify-center lg:hidden">
            <Image src="/brand_assets/orynez-learn-logo.png" alt="Orynez Learn" width={180} height={57} className="h-12 w-auto" />
          </div>
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-600"><GraduationCap className="h-6 w-6" /></span>
            <div><h2 className="text-xl font-bold">Welcome back</h2><p className="text-sm text-slate-400">Sign in to continue learning</p></div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-300">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none placeholder:text-slate-500 focus:border-violet-400" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-300">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none placeholder:text-slate-500 focus:border-violet-400" />
            </div>
            {error && <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-sm font-medium text-rose-300">{error}</p>}
            <Button type="submit" disabled={busy} className="w-full !py-3">
              <Lock className="h-4 w-4" /> {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">Powered by Orynez · Your account is created by your administrator.</p>
        </div>
      </div>
    </div>
  );
}
