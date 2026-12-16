import Link from "next/link";
import Image from "next/image";
import { BookOpen, PlayCircle, Award, TrendingUp, ArrowRight } from "lucide-react";
import { IMAGES } from "@/lib/images";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Image src="/brand_assets/orynez-learn-logo.png" alt="Orynez Learn" width={170} height={54} className="h-11 w-auto" priority />
        <Link href="/login" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold hover:bg-violet-500">Sign in</Link>
      </header>
      <main className="mx-auto max-w-7xl px-6 pb-20">
        <section className="grid items-center gap-10 py-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-300">Powered by Orynez</span>
            <h1 className="mt-5 text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              Learn. <span className="text-violet-400">Grow.</span><br />Achieve.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-300">
              A modern learning platform with expert-led video courses, guided chapters,
              quizzes and certificates — built for learners who want real progress.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-bold hover:bg-violet-500">
                Start learning <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/verify" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 font-bold hover:bg-white/10">
                Verify a certificate
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4">
              {[
                { icon: BookOpen, k: "Structured courses", v: "Chapters & episodes" },
                { icon: PlayCircle, k: "Video learning", v: "Watch anywhere" },
                { icon: Award, k: "Certificates", v: "Verified & shareable" },
              ].map((f) => (
                <div key={f.k} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <f.icon className="h-6 w-6 text-violet-400" />
                  <p className="mt-2 text-sm font-bold">{f.k}</p>
                  <p className="text-xs text-slate-400">{f.v}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <Image src={IMAGES.hero} alt="Students learning together" width={1200} height={800} className="rounded-3xl object-cover shadow-2xl" priority />
            <div className="absolute -bottom-5 -left-5 flex items-center gap-3 rounded-2xl bg-white p-4 text-slate-900 shadow-xl">
              <TrendingUp className="h-8 w-8 text-violet-600" />
              <div><p className="font-extrabold">Track your progress</p><p className="text-xs text-slate-500">Every episode, every chapter</p></div>
            </div>
          </div>
        </section>
        <section className="grid gap-6 md:grid-cols-3">
          {[
            { img: IMAGES.online, t: "Learn at your pace", d: "Resume exactly where you left off — progress is saved automatically." },
            { img: IMAGES.classroom, t: "Guided curriculum", d: "Chapters and episodes in a clear order, with notes and bookmarks." },
            { img: IMAGES.graduation, t: "Prove what you learned", d: "Earn a verified Orynez Learn certificate when you complete a course." },
          ].map((c) => (
            <article key={c.t} className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
              <Image src={c.img} alt={c.t} width={800} height={500} className="h-48 w-full object-cover" />
              <div className="p-5"><h3 className="text-lg font-bold">{c.t}</h3><p className="mt-1 text-sm text-slate-300">{c.d}</p></div>
            </article>
          ))}
        </section>
      </main>
      <footer className="border-t border-white/10 py-6 text-center text-sm text-slate-400">
        Orynez Learn · Learn. Grow. Achieve. · Powered by Orynez
      </footer>
    </div>
  );
}
