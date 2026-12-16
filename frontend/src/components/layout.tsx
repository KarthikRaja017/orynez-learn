"use client";
import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, BookOpen, Users, UserPlus, ClipboardList, Award, Megaphone,
  BarChart3, Settings, LogOut, Menu, X, GraduationCap, Bookmark, Bell, PlayCircle,
  Search, ChevronLeft, ChevronRight,
} from "lucide-react";
import { getUser, logout, isAdmin } from "@/lib/api";

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <Image src="/brand_assets/orynez-learn-logo.png" alt="Orynez Learn" width={150} height={48}
        className={`h-9 w-auto ${dark ? "" : ""}`} priority />
    </Link>
  );
}

const STUDENT_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/my-courses", label: "My Courses", icon: BookOpen },
  { href: "/notes", label: "Notes & Saved", icon: Bookmark },
  { href: "/certificates", label: "Certificates", icon: Award },
  { href: "/notifications", label: "Notifications", icon: Bell },
];
const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/enrollments", label: "Enrollments", icon: UserPlus },
  { href: "/admin/assessments", label: "Assessments", icon: ClipboardList },
  { href: "/admin/certificates", label: "Certificates", icon: Award },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function SidebarContent({ admin, pathname, collapsed }: { admin: boolean; pathname: string; collapsed: boolean }) {
  const links = admin ? ADMIN_LINKS : STUDENT_LINKS;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-5">
        {!collapsed && <Logo />}
        {collapsed && <GraduationCap className="h-7 w-7 text-violet-500" />}
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {links.map((l) => {
          const active = pathname === l.href || (l.href !== "/admin" && l.href !== "/dashboard" && pathname.startsWith(l.href));
          return (
            <Link key={l.href} href={l.href} title={l.label}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active ? "bg-violet-600 text-white shadow-sm" : admin ? "text-slate-600 hover:bg-slate-100" : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}>
              <l.icon className="h-5 w-5 shrink-0" />
              {!collapsed && l.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button onClick={logout} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${admin ? "text-slate-600 hover:bg-slate-100" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
          <LogOut className="h-5 w-5 shrink-0" />{!collapsed && "Log out"}
        </button>
        {!collapsed && <p className="mt-2 px-3 text-[11px] text-slate-400">Learn. Grow. Achieve. · Powered by Orynez</p>}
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
  const [q, setQ] = useState("");

  useEffect(() => {
    const u = getUser();
    if (!u) { router.replace("/login"); return; }
    if (admin && !isAdmin()) { router.replace("/dashboard"); return; }
    setUser(u);
  }, [admin, router]);

  if (!user) return null;

  const searchPath = admin ? "/admin/courses" : "/my-courses";
  return (
    <div className={`flex min-h-screen ${admin ? "bg-slate-50 text-slate-900" : "bg-[#0b1020] text-white dark-scroll"}`}>
      {/* Desktop sidebar */}
      <aside className={`hidden shrink-0 transition-all md:block ${collapsed ? "w-20" : "w-64"} ${admin ? "border-r border-slate-200 bg-white" : "border-r border-white/10 bg-[#111736]"}`}>
        <div className="sticky top-0 h-screen">
          <SidebarContent admin={admin} pathname={pathname} collapsed={collapsed} />
        </div>
      </aside>
      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className={`absolute left-0 top-0 h-full w-72 ${admin ? "bg-white" : "bg-[#111736]"}`}>
            <button className="absolute right-3 top-4 rounded-lg p-1 hover:bg-slate-100" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
            <SidebarContent admin={admin} pathname={pathname} collapsed={false} />
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className={`sticky top-0 z-30 flex items-center gap-3 border-b px-4 py-3 backdrop-blur md:px-6 ${admin ? "border-slate-200 bg-white/90" : "border-white/10 bg-[#0b1020]/90"}`}>
          <button className="rounded-lg p-2 hover:bg-slate-100 md:hidden" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button>
          <button className={`hidden rounded-lg p-2 md:block ${admin ? "hover:bg-slate-100" : "hover:bg-white/10"}`} onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
          <div className="relative hidden w-72 sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") router.push(`${searchPath}?q=${encodeURIComponent(q)}`); }}
              placeholder={admin ? "Search courses, students…" : "Search my courses…"}
              className={`w-full rounded-xl border py-2 pl-9 pr-3 text-sm outline-none ${admin ? "border-slate-200 bg-white focus:border-violet-500" : "border-white/15 bg-white/5 text-white placeholder:text-slate-400 focus:border-violet-400"}`} />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link href={admin ? "/admin/announcements" : "/notifications"} className={`rounded-xl p-2 ${admin ? "hover:bg-slate-100" : "hover:bg-white/10"}`}>
              <Bell className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-bold">{user.full_name}</p>
                <p className={`text-xs ${admin ? "text-slate-500" : "text-slate-400"}`}>{user.roles.join(", ")}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm opacity-70">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
