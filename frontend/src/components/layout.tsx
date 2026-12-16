"use client";
import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard, BookOpen, Users, UserPlus, ClipboardList, Award, Megaphone,
  BarChart3, Settings, LogOut, Menu, X, Bookmark, Bell, Search,
  ChevronLeft, ChevronRight, GraduationCap, ShieldCheck, Sparkles,
} from "lucide-react";
import { api, getUser, logout, isAdmin } from "@/lib/api";
import { Avatar } from "@/components/ui";

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Logo({ className = "h-10", href = "/" }: { className?: string; href?: string }) {
  // The supplied logo has a white wordmark — it sits untouched on a deep
  // violet tile so it stays legible on the light theme.
  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 px-3 py-1.5 shadow-[0_10px_28px_-12px_rgba(59,20,120,0.65)] transition-transform duration-200 hover:scale-[1.03]"
      aria-label="Orynez Learn home"
    >
      <Image
        src="/brand_assets/orynez-learn-logo.png"
        alt="Orynez Learn"
        width={220}
        height={70}
        className={`${className} w-auto`}
        priority
      />
    </Link>
  );
}

type NavLink = { href: string; label: string; icon: typeof LayoutDashboard; badge?: number; hue: string };
type NavSection = { label: string; links: NavLink[] };

const STUDENT_SECTIONS: NavSection[] = [
  {
    label: "Learn",
    links: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, hue: "text-violet-600" },
      { href: "/my-courses", label: "My Courses", icon: BookOpen, hue: "text-sky-600" },
      { href: "/notes", label: "Notes & Saved", icon: Bookmark, hue: "text-amber-600" },
    ],
  },
  {
    label: "Achieve",
    links: [
      { href: "/certificates", label: "Certificates", icon: Award, hue: "text-pink-600" },
      { href: "/notifications", label: "Notifications", icon: Bell, hue: "text-rose-500" },
    ],
  },
];

const ADMIN_SECTIONS: NavSection[] = [
  {
    label: "Overview",
    links: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, hue: "text-violet-600" }],
  },
  {
    label: "Content",
    links: [
      { href: "/admin/courses", label: "Courses", icon: BookOpen, hue: "text-sky-600" },
      { href: "/admin/assessments", label: "Assessments", icon: ClipboardList, hue: "text-teal-600" },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone, hue: "text-orange-500" },
    ],
  },
  {
    label: "People",
    links: [
      { href: "/admin/students", label: "Students", icon: Users, hue: "text-emerald-600" },
      { href: "/admin/enrollments", label: "Enrollments", icon: UserPlus, hue: "text-blue-600" },
      { href: "/admin/certificates", label: "Certificates", icon: Award, hue: "text-pink-600" },
    ],
  },
  {
    label: "Insights",
    links: [
      { href: "/admin/reports", label: "Reports", icon: BarChart3, hue: "text-fuchsia-600" },
      { href: "/admin/settings", label: "Settings", icon: Settings, hue: "text-slate-500" },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin" || href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({
  admin, pathname, collapsed, user, unread, onNavigate,
}: {
  admin: boolean;
  pathname: string;
  collapsed: boolean;
  user: { full_name: string; email: string; roles: string[] };
  unread: number;
  onNavigate?: () => void;
}) {
  const sections = admin ? ADMIN_SECTIONS : STUDENT_SECTIONS;
  return (
    <div className="flex h-full flex-col">
      <div className={cx("flex items-center px-5 pb-2 pt-6", collapsed && "justify-center px-2")}>
        {collapsed ? (
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow">
            <GraduationCap className="h-6 w-6" />
          </span>
        ) : (
          <Logo className="h-11" href={admin ? "/admin" : "/dashboard"} />
        )}
      </div>

      {!collapsed && (
        <div className={cx("mx-4 mb-2 mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em]",
          "bg-rainbow-soft text-brand-700 ring-1 ring-inset ring-brand-100")}>
          {admin ? <ShieldCheck className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          {admin ? "Admin console" : "Student portal"}
        </div>
      )}

      <nav className="dark-scroll flex-1 overflow-y-auto px-3 pb-4" aria-label={admin ? "Admin" : "Student"}>
        {sections.map((section) => (
          <div key={section.label} className="mt-4 first:mt-2">
            {!collapsed && (
              <p className={cx("px-3 pb-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em]",
                "text-slate-400")}>
                {section.label}
              </p>
            )}
            <ul className="space-y-1">
              {section.links.map((l) => {
                const active = isActive(pathname, l.href);
                const badge = l.href === "/notifications" && unread > 0 ? unread : undefined;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      title={l.label}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cx(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors duration-200",
                        collapsed && "justify-center px-2",
                        active ? "text-white" : "text-slate-600 hover:bg-brand-50 hover:text-brand-700",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={admin ? "admin-nav-pill" : "student-nav-pill"}
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="bg-rainbow-gradient absolute inset-0 rounded-xl shadow-glow"
                        />
                      )}
                      <l.icon className={cx("relative h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6", active ? "text-white" : l.hue)} />
                      {!collapsed && <span className="relative flex-1 truncate">{l.label}</span>}
                      {badge !== undefined && !collapsed && (
                        <span className="relative rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-white">
                          {badge > 99 ? "99+" : badge}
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

      <div className="border-t border-line p-3">
        {!collapsed && (
          <div className={cx("mb-2 flex items-center gap-3 rounded-2xl px-3 py-2.5",
            "bg-rainbow-soft ring-1 ring-inset ring-brand-100/70")}>
            <Avatar name={user.full_name} size={38} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className={cx("truncate text-sm font-bold", "text-slate-900")}>{user.full_name}</p>
              <p className={cx("truncate text-xs", "text-slate-500")}>
                {user.roles.map((r) => r.replace("_", " ")).join(" · ")}
              </p>
            </div>
          </div>
        )}
        {isAdmin() && (
          <Link
            href={admin ? "/dashboard" : "/admin"}
            onClick={onNavigate}
            title={admin ? "Student view" : "Admin console"}
            className={cx(
              "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition",
              collapsed && "justify-center px-2",
              "text-slate-600 hover:bg-brand-50 hover:text-brand-700",
            )}
          >
            {admin ? <GraduationCap className="h-5 w-5 shrink-0" /> : <ShieldCheck className="h-5 w-5 shrink-0" />}
            {!collapsed && (admin ? "Student view" : "Admin console")}
          </Link>
        )}
        <button
          onClick={logout}
          title="Log out"
          className={cx(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition",
            collapsed && "justify-center px-2",
            "text-slate-600 hover:bg-rose-50 hover:text-rose-600",
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && "Log out"}
        </button>
        {!collapsed && (
          <p className={cx("mt-2 px-3 text-[11px] leading-relaxed", "text-slate-400")}>
            Learn. Grow. Achieve.
            <span className="block">Powered by Orynez</span>
          </p>
        )}
      </div>
    </div>
  );
}

export function Shell({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{ full_name: string; email: string; roles: string[] } | null>(null);
  const [unread, setUnread] = useState(0);
  const [q, setQ] = useState("");

  useEffect(() => {
    const u = getUser();
    if (!u) { router.replace("/login"); return; }
    if (admin && !isAdmin()) { router.replace("/dashboard"); return; }
    setUser(u);
    if (!admin) {
      api("/api/student/notifications")
        .then((d: unknown) => {
          const items = d as Array<{ is_read?: boolean }>;
          if (Array.isArray(items)) setUnread(items.filter((n) => !n.is_read).length);
        })
        .catch(() => undefined);
    }
  }, [admin, router]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  if (!user) {
    return (
      <div className={cx("flex min-h-screen items-center justify-center", "bg-portal")}>
        <div className="flex flex-col items-center gap-4">
          <span className="flex h-14 w-14 animate-pulse items-center justify-center rounded-3xl bg-brand-gradient text-white shadow-glow">
            <GraduationCap className="h-8 w-8" />
          </span>
          <p className={cx("text-sm font-semibold", "text-slate-500")}>Loading Orynez Learn…</p>
        </div>
      </div>
    );
  }

  const searchPath = admin ? "/admin/courses" : "/my-courses";
  return (
    <div className={cx("min-h-screen", admin ? "bg-paper text-slate-900" : "bg-portal text-slate-900")}>
      {!admin && <div aria-hidden className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40" />}
      <div className="relative flex">
        {/* Desktop sidebar */}
        <aside
          className={cx(
            "sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:block",
            collapsed ? "w-[84px]" : "w-[272px]",
            "border-r border-line bg-white/90 backdrop-blur-xl",
          )}
        >
          <SidebarContent admin={admin} pathname={pathname} collapsed={collapsed} user={user} unread={unread} />
        </aside>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm"
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className={cx("absolute left-0 top-0 h-full w-[288px] shadow-pop", "bg-white")}
              >
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className={cx("absolute right-3 top-5 z-10 rounded-xl p-2 transition",
                    "text-slate-500 hover:bg-slate-100")}
                >
                  <X className="h-5 w-5" />
                </button>
                <SidebarContent admin={admin} pathname={pathname} collapsed={false} user={user} unread={unread} />
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className="min-w-0 flex-1">
          <header
            className={cx(
              "sticky top-0 z-30 flex items-center gap-2 border-b px-4 py-3 backdrop-blur-xl md:px-7",
              "border-line bg-white/85",
            )}
          >
            <button
              className={cx("rounded-xl p-2 transition lg:hidden", "hover:bg-slate-100")}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              className={cx("hidden rounded-xl p-2 transition lg:block", "text-slate-500 hover:bg-slate-100")}
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
            <div className="relative hidden w-80 max-w-full sm:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") router.push(`${searchPath}?q=${encodeURIComponent(q)}`); }}
                placeholder={admin ? "Search courses…" : "Search my courses…"}
                aria-label="Search"
                className={cx(
                  "w-full rounded-xl py-2.5 pl-10 pr-3 text-sm font-medium outline-none transition",
                  admin
                    ? "border border-line bg-paper focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
                    : "border border-line bg-white text-slate-900 placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100",
                )}
              />
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <Link
                href={admin ? "/admin/announcements" : "/notifications"}
                aria-label="Notifications"
                className={cx("relative rounded-xl p-2.5 transition", "text-slate-500 hover:bg-brand-50 hover:text-brand-700")}
              >
                <Bell className="h-5 w-5" />
                {!admin && unread > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
              <div className={cx("ml-1 flex items-center gap-2.5 rounded-2xl py-1 pl-1 pr-3",
                "bg-rainbow-soft ring-1 ring-inset ring-brand-100/70")}>
                <Avatar name={user.full_name} size={34} />
                <div className="hidden leading-tight md:block">
                  <p className={cx("max-w-36 truncate text-sm font-bold", "text-slate-900")}>{user.full_name}</p>
                  <p className={cx("text-xs font-semibold", "text-slate-500")}>
                    {admin ? "Administrator" : "Student"}
                  </p>
                </div>
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1440px] p-4 pb-16 md:p-7">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  title, subtitle, actions, eyebrow, tone,
}: {
  title: string; subtitle?: string; actions?: ReactNode; eyebrow?: string; tone?: "light" | "dark";
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="gradient-text mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em]">{eyebrow}</p>
        )}
        <h1 className="font-display text-[28px] font-extrabold leading-tight tracking-tight md:text-[34px]">{title}</h1>
        {subtitle && (
          <p className={cx("mt-1.5 max-w-2xl text-[15px] leading-relaxed",
            "text-slate-500")}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
