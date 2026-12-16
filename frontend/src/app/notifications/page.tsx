"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award, Bell, BookOpen, Check, CheckCheck, ClipboardCheck, Megaphone,
  PlayCircle, Sparkles,
} from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import {
  Badge, Button, EmptyState, ErrorState, FadeIn, SkeletonRows, Stagger,
  StaggerItem, Tabs,
} from "@/components/ui";
import { useToast } from "@/components/toast";
import { EmptyBellArt } from "@/components/illustrations";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
};

type Filter = "all" | "unread" | "read";

/** Icon + accent per notification type (falls back to a bell). */
function typeStyle(type: string): { icon: typeof Bell; classes: string; label: string } {
  const t = (type || "").toUpperCase();
  if (t.includes("CERT")) {
    return {
      icon: Award,
      classes: "bg-amber-400/15 text-amber-300 ring-amber-400/25",
      label: "Certificate",
    };
  }
  if (t.includes("ANNOUNCE")) {
    return {
      icon: Megaphone,
      classes: "bg-brand-500/20 text-brand-300 ring-brand-400/30",
      label: "Announcement",
    };
  }
  if (t.includes("EPISODE") || t.includes("LESSON") || t.includes("VIDEO")) {
    return {
      icon: PlayCircle,
      classes: "bg-sky-400/15 text-sky-300 ring-sky-400/25",
      label: "New episode",
    };
  }
  if (t.includes("QUIZ") || t.includes("ASSESS") || t.includes("EXAM")) {
    return {
      icon: ClipboardCheck,
      classes: "bg-fuchsia-400/15 text-fuchsia-300 ring-fuchsia-400/25",
      label: "Assessment",
    };
  }
  if (t.includes("COURSE") || t.includes("ENROLL") || t.includes("ASSIGN")) {
    return {
      icon: BookOpen,
      classes: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/25",
      label: "Course update",
    };
  }
  return {
    icon: Bell,
    classes: "bg-white/[0.07] text-slate-300 ring-white/10",
    label: type ? type.replace(/_/g, " ").toLowerCase() : "Notification",
  };
}

export default function NotificationsPage() {
  const toast = useToast();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api("/api/student/notifications")
      .then((d) => setItems(d as NotificationItem[]))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const unread = useMemo(() => items.filter((n) => !n.is_read), [items]);
  const visible = items.filter((n) =>
    filter === "all" ? true : filter === "unread" ? !n.is_read : n.is_read,
  );

  async function markRead(id: string) {
    setMarkingId(id);
    try {
      await api(`/api/student/notifications/${id}/read`, { method: "POST" });
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (e) {
      toast.error(
        "Could not mark as read",
        e instanceof Error ? e.message : "Please try again.",
      );
    } finally {
      setMarkingId(null);
    }
  }

  async function markAllRead() {
    if (unread.length === 0) return;
    setMarkingAll(true);
    const results = await Promise.allSettled(
      unread.map((n) => api(`/api/student/notifications/${n.id}/read`, { method: "POST" })),
    );
    const doneIds = new Set(
      unread.filter((_, i) => results[i].status === "fulfilled").map((n) => n.id),
    );
    setItems((prev) =>
      prev.map((n) => (doneIds.has(n.id) ? { ...n, is_read: true } : n)),
    );
    setMarkingAll(false);
    if (doneIds.size === unread.length) {
      toast.success("All caught up", "Every notification is marked as read.");
    } else {
      toast.error(
        "Some could not be marked read",
        `${doneIds.size} of ${unread.length} updated. Please try again.`,
      );
    }
  }

  return (
    <Shell>
      <PageHeader
        tone="dark"
        eyebrow="Student portal"
        title="Notifications"
        subtitle="Course assignments, new episodes, announcements and certificates — everything new in your learning."
        actions={
          unread.length > 0 ? (
            <Button variant="light" onClick={markAllRead} loading={markingAll}>
              {!markingAll && <CheckCheck className="h-4.5 w-4.5" />}
              {markingAll ? "Marking…" : `Mark all read (${unread.length})`}
            </Button>
          ) : undefined
        }
      />

      {loading ? (
        <SkeletonRows count={6} tone="dark" />
      ) : error ? (
        <ErrorState tone="dark" message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState
          tone="dark"
          illustration={<EmptyBellArt className="h-auto w-full" />}
          title="No notifications"
          body="When something new happens in your courses — a new episode, an announcement or a certificate — it will show up here."
        />
      ) : (
        <>
          <FadeIn>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <Tabs<Filter>
                tone="dark"
                value={filter}
                onChange={setFilter}
                tabs={[
                  { value: "all", label: "All", count: items.length },
                  { value: "unread", label: "Unread", count: unread.length },
                  { value: "read", label: "Read", count: items.length - unread.length },
                ]}
              />
              {unread.length === 0 && (
                <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-300">
                  <Sparkles className="h-4 w-4" /> You are all caught up
                </p>
              )}
            </div>
          </FadeIn>

          {visible.length === 0 ? (
            <EmptyState
              tone="dark"
              illustration={<EmptyBellArt className="h-auto w-full" />}
              title={filter === "unread" ? "Nothing unread" : "Nothing here yet"}
              body={
                filter === "unread"
                  ? "You have read every notification. New updates will appear here."
                  : "Notifications you have read will be listed here."
              }
              action={
                <Button variant="light" onClick={() => setFilter("all")}>
                  Show all notifications
                </Button>
              }
            />
          ) : (
            <Stagger className="mx-auto max-w-3xl space-y-3">
              {visible.map((n) => {
                const s = typeStyle(n.type);
                const Icon = s.icon;
                return (
                  <StaggerItem key={n.id}>
                    <article
                      className={
                        n.is_read
                          ? "glass flex items-start gap-4 rounded-3xl p-5 opacity-80"
                          : "ring-gradient relative flex items-start gap-4 overflow-hidden rounded-3xl p-5 shadow-lift"
                      }
                    >
                      {!n.is_read && (
                        <span
                          aria-hidden
                          className="bg-brand-gradient absolute inset-y-0 left-0 w-1"
                        />
                      )}
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ${s.classes}`}
                      >
                        <Icon className="h-5.5 w-5.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2
                            className={`font-display text-[16px] leading-snug ${
                              n.is_read ? "font-bold text-slate-200" : "font-extrabold text-white"
                            }`}
                          >
                            {n.title}
                          </h2>
                          {!n.is_read && (
                            <Badge tone="violet" dot>
                              New
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-300">{n.message}</p>
                        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500">
                          <span>{fmtDate(n.created_at)}</span>
                          <span aria-hidden>·</span>
                          <span className="capitalize">{s.label}</span>
                        </p>
                      </div>
                      {!n.is_read && (
                        <Button
                          variant="light"
                          size="sm"
                          className="shrink-0"
                          loading={markingId === n.id}
                          onClick={() => markRead(n.id)}
                          ariaLabel={`Mark “${n.title}” as read`}
                        >
                          {markingId !== n.id && <Check className="h-3.5 w-3.5" />}
                          <span className="hidden sm:inline">Mark read</span>
                          <span className="sm:hidden">Read</span>
                        </Button>
                      )}
                    </article>
                  </StaggerItem>
                );
              })}
            </Stagger>
          )}
        </>
      )}
    </Shell>
  );
}
