import { ArrowRight, BookOpen, Home, ShieldCheck } from 'lucide-react';
import { Logo, OrynezWebsiteLink } from '@/components/layout';
import { ButtonLink } from '@/components/ui';
import { Float, NotFoundArt, OrbitDecor } from '@/components/illustrations';

/**
 * Premium 404 - server component.
 * Bright white portal backdrop, NotFoundArt, and clear routes back home / sign in.
 */
export default function NotFound() {
  return (
    <div className="bg-portal relative flex min-h-screen flex-col overflow-x-clip text-slate-900">
      <div
        aria-hidden
        className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40"
      />
      <OrbitDecor className="pointer-events-none absolute -right-16 top-16 w-96 opacity-70" />
      <OrbitDecor className="pointer-events-none absolute -left-20 bottom-10 w-80 rotate-180 opacity-50" />

      <header className="relative">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Logo size="md" />
          <ButtonLink
            href="/login"
            size="sm"
            className="sm:!px-5 sm:!py-2.5 sm:!text-sm">
            Sign in <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-xl text-center">
          <div className="ring-gradient relative overflow-hidden rounded-[2rem] px-6 py-10 shadow-pop sm:px-10 sm:py-12">
            <div
              aria-hidden
              className="absolute -top-16 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-pink-300/40 blur-3xl"
            />
            <div className="relative">
              <div className="mx-auto w-full max-w-[320px]">
                <Float>
                  <NotFoundArt className="h-auto w-full" />
                </Float>
              </div>
              <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-400">
                Page not found
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                This lesson <span className="gradient-text">doesn’t exist</span>
              </h1>
              <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
                The page you are looking for may have moved, or the link might
                be mistyped. Let’s get you back to learning.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/" size="lg">
                  <Home className="h-5 w-5" /> Back to home
                </ButtonLink>
                <ButtonLink href="/login" variant="light" size="lg">
                  Sign in <ArrowRight className="h-5 w-5" />
                </ButtonLink>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-bold">
                <ButtonLink href="/my-courses" variant="ghost" size="sm">
                  <BookOpen className="h-4 w-4" /> My courses
                </ButtonLink>
                <ButtonLink href="/verify" variant="ghost" size="sm">
                  <ShieldCheck className="h-4 w-4" /> Verify a certificate
                </ButtonLink>
              </div>
            </div>
          </div>
          <p className="mt-8 text-xs text-slate-500">
            Orynez Learn · Learn. Grow. Achieve. · Powered{' '}
            <OrynezWebsiteLink className="text-xs" />
          </p>
        </div>
      </main>
    </div>
  );
}
