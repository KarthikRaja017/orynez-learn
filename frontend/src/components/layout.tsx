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
  return (
    <Link href={href} className="inline-flex shrink-0 items-center" aria-label="Orynez Learn home">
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

type NavLink = { href: string; label: string; icon: typeof LayoutDashboard; badge?: number };
type NavSection = { label: string; links: NavLink[] };

const STUDENT_SECTIONS: NavSection[] = [
  {
    label: "Learn",
    links: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/my-courses", label: "My Courses", icon: BookOpen },
      { href: "/notes", label: "Notes & Saved", icon: Bookmark },
    ],
  },
  {
    label: "Achieve",
    links: [
      { href: "/certificates", label: "Certificates", icon: Award },
      { href: "/notifications", label: "Notifications", icon: Bell },
    ],
  },
];

const ADMIN_SECTIONS: NavSection[] = [
  {
    label: "Overview",
    links: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Content",
    links: [
      { href: "/admin/courses", label: "Courses", icon: BookOpen },
      { href: "/admin/assessments", label: "Assessments", icon: ClipboardList },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
    ],
  },
  {
    label: "People",
    links: [
      { href: "/admin/students", label: "Students", icon: Users },
      { href: "/admin/enrollments", label: "Enrollments", icon: UserPlus },
      { href: "/admin/certificates", label: "Certificates", icon: Award },
    ],
  },
  {
    label: "Insights",
    links: [
      { href: "/admin/reports", label: "Reports", icon: BarChart3 },
      { href: "/admin/settings", label: "Settings", icon: Settings },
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
          admin ? "bg-brand-50 text-brand-700" : "bg-white/[0.06] text-brand-300 ring-1 ring-inset ring-white/10")}>
          {admin ? <ShieldCheck className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          {admin ? "Admin console" : "Student portal"}
        </div>
      )}

      <nav className="dark-scroll flex-1 overflow-y-auto px-3 pb-4" aria-label={admin ? "Admin" : "Student"}>
        {sections.map((section) => (
          <div key={section.label} className="mt-4 first:mt-2">
            {!collapsed && (
              <p className={cx("px-3 pb-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em]",
                admin ? "text-slate-400" : "text-slate-500")}>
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
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all duration-200",
                        collapsed && "justify-center px-2",
                        active
                          ? "bg-brand-gradient text-white shadow-glow"
                          : admin
                            ? "text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                            : "text-slate-300 hover:bg-white/[0.07] hover:text-white",
                      )}
                    >
                      <l.icon className={cx("h-5 w-5 shrink-0 transition-transform group-hover:scale-110", active && "text-white")} />
                      {!collapsed && <span className="flex-1 truncate">{l.label}</span>}
                      {badge !== undefined && !collapsed && (
                        <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-white">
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

      <div className={cx("border-t p-3", admin ? "border-line" : "border-white/10")}>
        {!collapsed && (
          <div className={cx("mb-2 flex items-center gap-3 rounded-2xl px-3 py-2.5",
            admin ? "bg-paper" : "bg-white/[0.05] ring-1 ring-inset ring-white/[0.08]")}>
            <Avatar name={user.full_name} size={38} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className={cx("truncate text-sm font-bold", admin ? "text-slate-900" : "text-white")}>{user.full_name}</p>
              <p className={cx("truncate text-xs", admin ? "text-slate-500" : "text-slate-400")}>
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
              admin ? "text-slate-600 hover:bg-brand-50 hover:text-brand-700" : "text-slate-300 hover:bg-white/[0.07] hover:text-white",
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
            admin ? "text-slate-600 hover:bg-rose-50 hover:text-rose-600" : "text-slate-300 hover:bg-rose-500/15 hover:text-rose-300",
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && "Log out"}
        </button>
        {!collapsed && (
          <p className={cx("mt-2 px-3 text-[11px] leading-relaxed", admin ? "text-slate-400" : "text-slate-500")}>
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
      <div className={cx("flex min-h-screen items-center justify-center", admin ? "bg-paper" : "bg-portal")}>
        <div className="flex flex-col items-center gap-4">
          <span className="flex h-14 w-14 animate-pulse items-center justify-center rounded-3xl bg-brand-gradient text-white shadow-glow">
            <GraduationCap className="h-8 w-8" />
          </span>
          <p className={cx("text-sm font-semibold", admin ? "text-slate-500" : "text-slate-400")}>Loading Orynez Learn…</p>
        </div>
      </div>
    );
  }

  const searchPath = admin ? "/admin/courses" : "/my-courses";
  return (
    <div className={cx("min-h-screen", admin ? "bg-paper text-slate-900" : "bg-portal text-white")}>
      {!admin && <div aria-hidden className="bg-dotgrid pointer-events-none fixed inset-0 opacity-40" />}
      <div className="relative flex">
        {/* Desktop sidebar */}
        <aside
          className={cx(
            "sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:block",
            collapsed ? "w-[84px]" : "w-[272px]",
            admin ? "border-r border-line bg-white" : "border-r border-white/10 bg-ink-850/80 backdrop-blur-xl",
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
                className={cx("absolute left-0 top-0 h-full w-[288px] shadow-pop", admin ? "bg-white" : "bg-ink-850")}
              >
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className={cx("absolute right-3 top-5 z-10 rounded-xl p-2 transition",
                    admin ? "text-slate-500 hover:bg-slate-100" : "text-slate-300 hover:bg-white/10")}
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
              admin ? "border-line bg-white/85" : "border-white/10 bg-ink-900/80",
            )}
          >
            <button
              className={cx("rounded-xl p-2 transition lg:hidden", admin ? "hover:bg-slate-100" : "hover:bg-white/10")}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              className={cx("hidden rounded-xl p-2 transition lg:block", admin ? "text-slate-500 hover:bg-slate-100" : "text-slate-300 hover:bg-white/10")}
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
                    : "border border-white/12 bg-white/[0.06] text-white placeholder:text-slate-500 focus:border-brand-400 focus:ring-4 focus:ring-brand-500/20",
                )}
              />
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <Link
                href={admin ? "/admin/announcements" : "/notifications"}
                aria-label="Notifications"
                className={cx("relative rounded-xl p-2.5 transition", admin ? "text-slate-500 hover:bg-slate-100 hover:text-slate-800" : "text-slate-300 hover:bg-white/10 hover:text-white")}
              >
                <Bell className="h-5 w-5" />
                {!admin && unread > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
              <div className={cx("ml-1 flex items-center gap-2.5 rounded-2xl py-1 pl-1 pr-3",
                admin ? "bg-paper ring-1 ring-inset ring-line" : "bg-white/[0.06] ring-1 ring-inset ring-white/10")}>
                <Avatar name={user.full_name} size={34} />
                <div className="hidden leading-tight md:block">
                  <p className={cx("max-w-36 truncate text-sm font-bold", admin ? "text-slate-900" : "text-white")}>{user.full_name}</p>
                  <p className={cx("text-xs font-semibold", admin ? "text-slate-500" : "text-slate-400")}>
                    {admin ? "Administrator" : "Student"}
                  </p>
                </div>
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1440px] p-4 pb-16 md:p-7">{children}</main>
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
          <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-500">{eyebrow}</p>
        )}
        <h1 className="font-display text-[28px] font-extrabold leading-tight tracking-tight md:text-[34px]">{title}</h1>
        {subtitle && (
          <p className={cx("mt-1.5 max-w-2xl text-[15px] leading-relaxed",
            tone === "dark" ? "text-slate-400" : "opacity-60")}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
