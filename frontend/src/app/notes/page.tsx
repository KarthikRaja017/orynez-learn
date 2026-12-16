"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, fmtDuration, fmtDate } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Card, Badge, Skeleton, EmptyState, ErrorState, Button } from "@/components/ui";

export default function NotesPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api("/api/student/notes"), api("/api/student/bookmarks")])
      .then(([n, b]: any) => { setNotes(n); setBookmarks(b); })
      .catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  async function delNote(id: string) {
    await api(`/api/student/notes/${id}`, { method: "DELETE" });
    setNotes(notes.filter((n) => n.id !== id));
  }
  async function delBookmark(id: string) {
    await api(`/api/student/bookmarks/${id}`, { method: "DELETE" });
    setBookmarks(bookmarks.filter((b) => b.id !== id));
  }

  return (
    <Shell>
      <PageHeader title="Notes & Saved Lessons" subtitle="Your private notes and bookmarks across all courses." />
      {loading ? <Skeleton className="h-64 w-full" /> : error ? <ErrorState message={error} /> : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="mb-3 text-lg font-bold">My notes ({notes.length})</h2>
            {notes.length === 0 ? <EmptyState title="No notes yet" body="Add a note while watching any episode." /> :
              notes.map((n: any) => (
                <Card key={n.id} className="mb-3 !border-white/10 !bg-white/[0.06] p-4">
                  <p className="text-sm text-white">{n.content}</p>
                  <p className="mt-2 text-xs text-slate-400">{n.course_title} · {n.episode_title}{n.timestamp_seconds != null ? ` · at ${fmtDuration(n.timestamp_seconds)}` : ""} · {fmtDate(n.created_at)}</p>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/watch/${n.episode_id}`}><Button variant="secondary" className="!py-1.5 !text-xs !bg-white/10 !border-white/10 !text-white">Open episode</Button></Link>
                    <Button variant="ghost" className="!py-1.5 !text-xs !text-rose-300" onClick={() => delNote(n.id)}>Delete</Button>
                  </div>
                </Card>
              ))}
          </div>
          <div>
            <h2 className="mb-3 text-lg font-bold">Bookmarks ({bookmarks.length})</h2>
            {bookmarks.length === 0 ? <EmptyState title="No bookmarks yet" body="Bookmark a moment in any episode to return to it later." /> :
              bookmarks.map((b: any) => (
                <Card key={b.id} className="mb-3 !border-white/10 !bg-white/[0.06] p-4">
                  <p className="font-bold text-white">{b.episode_title}</p>
                  <p className="mt-1 text-xs text-slate-400">{b.course_title} · at {fmtDuration(b.timestamp_seconds || 0)}{b.note ? ` · ${b.note}` : ""}</p>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/watch/${b.episode_id}`}><Button variant="secondary" className="!py-1.5 !text-xs !bg-white/10 !border-white/10 !text-white">Open episode</Button></Link>
                    <Button variant="ghost" className="!py-1.5 !text-xs !text-rose-300" onClick={() => delBookmark(b.id)}>Remove</Button>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      )}
    </Shell>
  );
}
