"use client";
import { useEffect } from "react";
import { AlertTriangle, Home, RefreshCcw } from "lucide-react";
import { Logo } from "@/components/layout";
import { Button, ButtonLink, FadeIn } from "@/components/ui";
import { OrbitDecor } from "@/components/illustrations";

/**
 * Root error boundary — client component per Next.js convention.
 * Retry re-renders the segment via reset(); home link is the escape hatch.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="bg-portal relative flex min-h-screen flex-col overflow-x-clip text-white">
      <div aria-hidden className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40" />
      <OrbitDecor className="pointer-events-none absolute -right-16 top-16 w-96 opacity-60" />

      <header className="relative">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Logo className="h-10 sm:h-11" />
          <ButtonLink href="/login" variant="light" size="sm" className="sm:!px-5 sm:!py-2.5 sm:!text-sm">
            Sign in
          </ButtonLink>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <FadeIn className="w-full max-w-xl">
          <div
            role="alert"
            className="relative overflow-hidden rounded-[2rem] border border-rose-400/30 bg-rose-500/[0.06] px-6 py-10 text-center shadow-pop backdrop-blur-xl sm:px-10 sm:py-12"
          >
            <div aria-hidden className="absolute -top-16 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-rose-500/20 blur-3xl" />
            <div className="relative">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-500/20 text-rose-300 ring-1 ring-inset ring-rose-400/40">
                <AlertTriangle className="h-8 w-8" />
              </span>
              <p className="mt-6 text-[11px] font-extrabold uppercase tracking-[0.2em] text-rose-300">
                Something went wrong
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                We hit a <span className="gradient-text">snag</span>
              </h1>
              <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-300">
                An unexpected error interrupted this page. Your progress is safe —
                try again, and if it keeps happening, head back home and sign in again.
              </p>
              {error.digest && (
                <p className="mt-4 break-all font-mono text-xs text-slate-500">
                  Reference: {error.digest}
                </p>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button size="lg" onClick={reset}>
                  <RefreshCcw className="h-5 w-5" /> Try again
                </Button>
                <ButtonLink href="/" variant="light" size="lg">
                  <Home className="h-5 w-5" /> Back to home
                </ButtonLink>
              </div>
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-slate-500">
            Orynez Learn · Learn. Grow. Achieve. · Powered by Orynez
          </p>
        </FadeIn>
      </main>
    </div>
  );
}
