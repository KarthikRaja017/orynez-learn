'use client';
import { ReactNode, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  UserPlus,
  ClipboardList,
  Award,
  Megaphone,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bookmark,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  UserRound,
} from 'lucide-react';
import { api, getUser, logout, isAdmin } from '@/lib/api';
import {
  ORYNEZ_LEARN_LOGO,
  ORYNEZ_MARK,
  ORYNEZ_WEBSITE_URL,
} from '@/lib/brand';
import {
  CurrentUser,
  storeCurrentUser,
  USER_UPDATED_EVENT,
  UserAvatar,
} from '@/components/avatar';

const cx = (...parts: Array<string | false | undefined>) =>
  parts.filter(Boolean).join(' ');

/**
 * Brand lockup for light surfaces. The supplied updated logo artwork has a
 * white "Orynez" wordmark, so the full artwork only reads on a deep violet
 * panel (see FullLogo below) - on white we use the purple mark cropped
 * pixel-for-pixel from that same artwork (never recoloured, reads perfectly
 * on white) beside a live-text wordmark: "Orynez" in ink navy, "Learn" in
 * Orynez violet, Sora extrabold. No tile or background behind the logo.
 */
const LOGO_SIZES = {
  sm: { mark: 'h-8 w-8', text: 'text-lg' },
  md: { mark: 'h-9 w-9', text: 'text-[21px]' },
  lg: { mark: 'h-11 w-11', text: 'text-2xl' },
} as const;

export function BrandLockup({
  size = 'md',
}: {
  size?: keyof typeof LOGO_SIZES;
}) {
  const s = LOGO_SIZES[size];
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src={ORYNEZ_MARK}
        alt=""
        width={211}
        height={218}
        sizes="96px"
        className={cx(
          s.mark,
          'shrink-0 object-contain transition-transform duration-300 group-hover:rotate-[8deg]',
        )}
        priority
      />
      <span
        className={cx(
          s.text,
          'whitespace-nowrap font-display font-extrabold leading-none tracking-tight text-slate-900',
        )}>
        Orynez<span className="text-brand-600"> Learn</span>
      </span>
    </span>
  );
}

export function Logo({
  size = 'md',
  href = '/',
}: {
  size?: keyof typeof LOGO_SIZES;
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Orynez Learn home"
      className="group inline-flex shrink-0 items-center rounded-xl outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100">
      <BrandLockup size={size} />
    </Link>
  );
}

/** Collapsed-sidebar mark: extracted purple mark alone, on white. */
function LogoMark({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="Orynez Learn home"
      title="Orynez Learn"
      className="group grid h-11 w-11 shrink-0 place-items-center rounded-xl outline-none transition hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100">
      <Image
        src={ORYNEZ_MARK}
        alt=""
        width={211}
        height={218}
        sizes="88px"
        className="h-9 w-9 object-contain transition-transform duration-300 group-hover:rotate-[8deg]"
        priority
      />
    </Link>
  );
}

/**
 * Full supplied logo artwork, untouched, on a deep Orynez-violet panel -
 * the only surface where its white "Orynez" wordmark and violet "Learn"
 * both read clearly. Used where the complete logo is showcased (login
 * hero, landing footer); light chrome uses the mark + text lockup above.
 */
export function FullLogo({
  className = '',
  href = '/',
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Orynez Learn home"
      className={cx(
        'group block overflow-hidden rounded-3xl bg-gradient-to-br from-[#24065c] via-brand-900 to-brand-800 shadow-lift outline-none transition focus-visible:ring-4 focus-visible:ring-brand-200',
        className,
      )}>
      <span className="relative block px-5 py-4">
        <span
          aria-hidden
          className="pointer-events-none absolute -left-10 -top-16 h-36 w-36 rounded-full bg-white/10 blur-2xl"
        />
        <Image
          src={ORYNEZ_LEARN_LOGO}
          alt="Orynez Learn"
          width={710}
          height={225}
          sizes="(max-width: 640px) 80vw, 340px"
          className="relative h-auto w-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
          priority
        />
      </span>
    </Link>
  );
}

/**
 * "by Orynez" link to the parent-company website - now the internal
 * home page ("/") since website + Learn are one project; override with
 * NEXT_PUBLIC_ORYNEZ_WEBSITE_URL.
 */
export function OrynezWebsiteLink({
  label = 'by Orynez',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  const external = /^https?:\/\//.test(ORYNEZ_WEBSITE_URL);
  return (
    <a
      href={ORYNEZ_WEBSITE_URL}
      {...(external
        ? {
            target: '_blank',
            rel: 'noreferrer',
            'aria-label': 'Orynez website (opens in a new tab)',
          }
        : { 'aria-label': 'Orynez website home' })}
      className={cx(
        'inline-flex items-center gap-0.5 font-bold text-brand-700 underline-offset-4 transition hover:text-brand-600 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100',
        className,
      )}>
      {label}
      <ArrowUpRight aria-hidden className="h-3.5 w-3.5 shrink-0" />
    </a>
  );
}

type NavLink = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
  hue: string;
};
type NavSection = { label: string; links: NavLink[] };

const STUDENT_SECTIONS: NavSection[] = [
  {
    label: 'Learn',
    links: [
      {
        href: '/dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        hue: 'text-violet-600',
      },
      {
        href: '/my-courses',
        label: 'My Courses',
        icon: BookOpen,
        hue: 'text-sky-600',
      },
      {
        href: '/notes',
        label: 'Notes & Saved',
        icon: Bookmark,
        hue: 'text-amber-600',
      },
    ],
  },
  {
    label: 'Achieve',
    links: [
      {
        href: '/certificates',
        label: 'Certificates',
        icon: Award,
        hue: 'text-pink-600',
      },
      {
        href: '/notifications',
        label: 'Notifications',
        icon: Bell,
        hue: 'text-rose-500',
      },
    ],
  },
];

const ADMIN_SECTIONS: NavSection[] = [
  {
    label: 'Overview',
    links: [
      {
        href: '/admin',
        label: 'Dashboard',
        icon: LayoutDashboard,
        hue: 'text-violet-600',
      },
    ],
  },
  {
    label: 'Content',
    links: [
      {
        href: '/admin/courses',
        label: 'Courses',
        icon: BookOpen,
        hue: 'text-sky-600',
      },
      {
        href: '/admin/assessments',
        label: 'Assessments',
        icon: ClipboardList,
        hue: 'text-teal-600',
      },
      {
        href: '/admin/announcements',
        label: 'Announcements',
        icon: Megaphone,
        hue: 'text-orange-500',
      },
    ],
  },
  {
    label: 'People',
    links: [
      {
        href: '/admin/students',
        label: 'Students',
        icon: Users,
        hue: 'text-emerald-600',
      },
      {
        href: '/admin/enrollments',
        label: 'Enrollments',
        icon: UserPlus,
        hue: 'text-blue-600',
      },
      {
        href: '/admin/certificates',
        label: 'Certificates',
        icon: Award,
        hue: 'text-pink-600',
      },
    ],
  },
  {
    label: 'Insights',
    links: [
      {
        href: '/admin/reports',
        label: 'Reports',
        icon: BarChart3,
        hue: 'text-fuchsia-600',
      },
      {
        href: '/admin/settings',
        label: 'Settings',
        icon: Settings,
        hue: 'text-slate-500',
      },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === '/admin' || href === '/dashboard') return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Sidebar is navigation only - profile, view-switch and logout live in the header menu. */
function SidebarContent({
  admin,
  pathname,
  collapsed,
  unread,
  onNavigate,
}: {
  admin: boolean;
  pathname: string;
  collapsed: boolean;
  unread: number;
  onNavigate?: () => void;
}) {
  const sections = admin ? ADMIN_SECTIONS : STUDENT_SECTIONS;
  return (
    <div className="flex h-full flex-col">
      {/* Logo zone: same h-16 as the top header so the two align on one line */}
      <div
        className={cx(
          'flex h-16 shrink-0 items-center border-b border-line px-5',
          collapsed && 'justify-center px-2',
        )}>
        {collapsed ? (
          <LogoMark href={admin ? '/admin' : '/dashboard'} />
        ) : (
          <Logo size="md" href={admin ? '/admin' : '/dashboard'} />
        )}
      </div>

      {!collapsed && (
        <div className="mx-4 mb-1 mt-4 flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700 ring-1 ring-inset ring-brand-100">
          {admin ? (
            <ShieldCheck className="h-3.5 w-3.5" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {admin ? 'Admin console' : 'Student portal'}
        </div>
      )}

      <nav
        className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4"
        aria-label={admin ? 'Admin' : 'Student'}>
        {sections.map((section) => (
          <div key={section.label} className="mt-4 first:mt-2">
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                {section.label}
              </p>
            )}
            <ul className="space-y-1">
              {section.links.map((l) => {
                const active = isActive(pathname, l.href);
                const badge =
                  l.href === '/notifications' && unread > 0
                    ? unread
                    : undefined;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      title={l.label}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cx(
                        'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-200',
                        collapsed && 'justify-center px-2',
                        active
                          ? 'text-white'
                          : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700',
                      )}>
                      {active && (
                        <motion.span
                          layoutId={
                            admin ? 'admin-nav-pill' : 'student-nav-pill'
                          }
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="bg-brand-gradient absolute inset-0 rounded-xl shadow-[0_8px_20px_-10px_rgba(76,29,149,0.6)]"
                        />
                      )}
                      <l.icon
                        className={cx(
                          'relative h-5 w-5 shrink-0',
                          active ? 'text-white' : l.hue,
                        )}
                      />
                      {!collapsed && (
                        <span className="relative flex-1 truncate">
                          {l.label}
                        </span>
                      )}
                      {badge !== undefined && !collapsed && (
                        <span className="relative rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-white">
                          {badge > 99 ? '99+' : badge}
                        </span>
                      )}
                      {badge !== undefined && collapsed && (
                        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="border-t border-line px-5 py-3.5">
          <p className="text-[11px] leading-relaxed text-slate-400">
            Learn. Grow. Achieve.
            <span className="mt-0.5 block">
              Powered <OrynezWebsiteLink className="text-[11px]" />
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

/** Header profile menu: account header, view switch, settings, log out. */
function ProfileMenu({ admin, user }: { admin: boolean; user: CurrentUser }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const roleLabel = admin ? 'Administrator' : 'Student';

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node))
        setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const itemClass =
    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-700 focus-visible:bg-brand-50 focus-visible:text-brand-700 focus-visible:outline-none';

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() =>
              menuRef.current
                ?.querySelector<HTMLElement>('[role="menuitem"]')
                ?.focus(),
            );
          }
        }}
        className={cx(
          'flex items-center gap-2.5 rounded-2xl py-1 pl-1 pr-2 transition-colors',
          open
            ? 'bg-brand-50 ring-1 ring-inset ring-brand-100'
            : 'hover:bg-brand-50',
        )}>
        <UserAvatar
          name={user.full_name}
          src={user.profile_image_url}
          size={34}
        />
        <span className="hidden text-left leading-tight md:block">
          <span className="block max-w-36 truncate text-sm font-bold text-slate-900">
            {user.full_name}
          </span>
          <span className="block text-xs font-semibold text-slate-500">
            {roleLabel}
          </span>
        </span>
        <ChevronDown
          className={cx(
            'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            role="menu"
            aria-label="Account"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 origin-top-right rounded-2xl border border-line bg-white p-2 shadow-pop">
            <div className="flex items-center gap-3 px-3 py-2.5">
              <UserAvatar
                name={user.full_name}
                src={user.profile_image_url}
                size={40}
              />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-sm font-bold text-slate-900">
                  {user.full_name}
                </p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
                <span className="mt-1.5 inline-flex rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-brand-700 ring-1 ring-inset ring-brand-100">
                  {roleLabel}
                </span>
              </div>
            </div>
            <div className="my-1.5 border-t border-line" />
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={itemClass}>
              <UserRound className="h-5 w-5 shrink-0 text-brand-600" />
              My profile
            </Link>
            {isAdmin() && (
              <Link
                href={admin ? '/dashboard' : '/admin'}
                role="menuitem"
                onClick={() => setOpen(false)}
                className={itemClass}>
                {admin ? (
                  <GraduationCap className="h-5 w-5 shrink-0 text-brand-600" />
                ) : (
                  <ShieldCheck className="h-5 w-5 shrink-0 text-brand-600" />
                )}
                {admin ? 'Student view' : 'Admin console'}
              </Link>
            )}
            {admin && (
              <Link
                href="/admin/settings"
                role="menuitem"
                onClick={() => setOpen(false)}
                className={itemClass}>
                <Settings className="h-5 w-5 shrink-0 text-slate-400" />
                Settings
              </Link>
            )}
            <div className="my-1.5 border-t border-line" />
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className={cx(
                itemClass,
                'hover:bg-rose-50 hover:text-rose-600 focus-visible:bg-rose-50 focus-visible:text-rose-600',
              )}>
              <LogOut className="h-5 w-5 shrink-0" />
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Shell({
  children,
  admin = false,
}: {
  children: ReactNode;
  admin?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [unread, setUnread] = useState(0);
  const [q, setQ] = useState('');

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace('/login');
      return;
    }
    if (admin && !isAdmin()) {
      router.replace('/dashboard');
      return;
    }
    setUser(u as CurrentUser);
    // Keep the header/sidebar avatar (and name) fresh without a re-login:
    // sync from /me once, then listen for profile-page updates.
    api('/api/auth/me')
      .then((d: unknown) => {
        const fresh = d as CurrentUser;
        if (fresh && fresh.full_name) {
          setUser(fresh);
          storeCurrentUser(fresh);
        }
      })
      .catch(() => undefined);
    if (!admin) {
      api('/api/student/notifications')
        .then((d: unknown) => {
          const items = d as Array<{ is_read?: boolean }>;
          if (Array.isArray(items))
            setUnread(items.filter((n) => !n.is_read).length);
        })
        .catch(() => undefined);
    }
  }, [admin, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onUserUpdated(e: Event) {
      const detail = (e as CustomEvent<CurrentUser>).detail;
      if (detail?.full_name) setUser(detail);
    }
    window.addEventListener(USER_UPDATED_EVENT, onUserUpdated);
    return () => window.removeEventListener(USER_UPDATED_EVENT, onUserUpdated);
  }, []);

  if (!user) {
    return (
      <div className="bg-portal flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <span className="animate-pulse">
            <Logo size="lg" />
          </span>
          <p className="text-sm font-semibold text-slate-500">
            Loading Orynez Learn…
          </p>
        </div>
      </div>
    );
  }

  const searchPath = admin ? '/admin/courses' : '/my-courses';
  return (
    <div
      className={cx(
        'min-h-screen text-slate-900',
        admin ? 'bg-paper' : 'bg-portal',
      )}>
      {!admin && (
        <div
          aria-hidden
          className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40"
        />
      )}
      <div className="relative flex">
        {/* Desktop sidebar */}
        <aside
          className={cx(
            'sticky top-0 hidden h-screen shrink-0 border-r border-line bg-white/90 backdrop-blur-xl transition-[width] duration-300 lg:block',
            collapsed ? 'w-[84px]' : 'w-[272px]',
          )}>
          <SidebarContent
            admin={admin}
            pathname={pathname}
            collapsed={collapsed}
            unread={unread}
          />
        </aside>

        {/* Mobile drawer (navigation only) */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm"
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 top-0 h-full w-[288px] bg-white shadow-pop">
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="absolute right-3 top-3.5 z-10 rounded-xl p-2 text-slate-500 transition hover:bg-slate-100">
                  <X className="h-5 w-5" />
                </button>
                <SidebarContent
                  admin={admin}
                  pathname={pathname}
                  collapsed={false}
                  unread={unread}
                  onNavigate={() => setMobileOpen(false)}
                />
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-white/85 px-4 shadow-[0_1px_12px_-6px_rgba(15,23,42,0.12)] backdrop-blur-xl md:px-8">
            <button
              className="rounded-xl p-2 transition hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <button
              className="hidden rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 lg:block"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
              {collapsed ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <ChevronLeft className="h-5 w-5" />
              )}
            </button>
            <div className="relative hidden w-80 max-w-full sm:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter')
                    router.push(`${searchPath}?q=${encodeURIComponent(q)}`);
                }}
                placeholder={admin ? 'Search courses…' : 'Search my courses…'}
                aria-label="Search"
                className={cx(
                  'h-10 w-full rounded-xl pl-10 pr-3 text-sm font-medium outline-none transition',
                  'border border-line focus:border-brand-400 focus:ring-4 focus:ring-brand-100',
                  admin
                    ? 'bg-paper focus:bg-white'
                    : 'bg-white text-slate-900 placeholder:text-slate-400',
                )}
              />
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <Link
                href={admin ? '/admin/announcements' : '/notifications'}
                aria-label="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition hover:bg-brand-50 hover:text-brand-700">
                <Bell className="h-5 w-5" />
                {!admin && unread > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>
              <ProfileMenu admin={admin} user={user} />
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1440px] px-4 py-6 md:px-8 md:py-8">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
  eyebrow,
  tone,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  eyebrow?: string;
  tone?: 'light' | 'dark';
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600">
            {eyebrow}
          </p>
        )}
        <h1
          className={cx(
            'font-display text-[28px] font-extrabold leading-tight tracking-tight md:text-[32px]',
            tone === 'dark' && 'text-white',
          )}>
          {title}
        </h1>
        {subtitle && (
          <p
            className={cx(
              'mt-1 max-w-2xl text-[15px] leading-relaxed',
              tone === 'dark' ? 'text-slate-300' : 'text-slate-500',
            )}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
}
