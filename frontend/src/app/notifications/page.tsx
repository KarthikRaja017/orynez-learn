"use client";
import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { api, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Skeleton, EmptyState, ErrorState, Button, Badge } from "@/components/ui";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/api/student/notifications").then((d: any) => setItems(d)).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);
  async function markRead(id: string) {
    await api(`/api/student/notifications/${id}/read`, { method: "POST" });
    setItems(items.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  }
  return (
    <Shell>
      <PageHeader title="Notifications" subtitle="Course assignments, new episodes, announcements and certificates." />
      {loading ? <Skeleton className="h-64 w-full" /> : error ? <ErrorState message={error} />
        : items.length === 0 ? <EmptyState title="No notifications" body="When something new happens in your courses, it will show up here." />
        : items.map((n: any) => (
          <div key={n.id} className={`mb-3 flex items-start gap-3 rounded-2xl border p-4 ${n.is_read ? "border-white/10 bg-white/[0.03]" : "border-violet-400/40 bg-violet-600/10"}`}>
            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
            <div className="flex-1">
              <p className="font-bold">{n.title} {!n.is_read && <Badge tone="violet">New</Badge>}</p>
              <p className="mt-0.5 text-sm text-slate-300">{n.message}</p>
              <p className="mt-1 text-xs text-slate-500">{fmtDate(n.created_at)} · {n.type}</p>
            </div>
            {!n.is_read && <Button variant="light" className="!py-1.5 !text-xs" onClick={() => markRead(n.id)}><Check className="h-3.5 w-3.5" /> Mark read</Button>}
          </div>
        ))}
    </Shell>
  );
}
