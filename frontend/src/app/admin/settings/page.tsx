"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Button, Card, Skeleton, ErrorState, Input } from "@/components/ui";

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>({});
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    Promise.all([api("/api/admin/settings"), api("/api/admin/audit-logs")])
      .then(([s, l]: any) => { setSettings(s); setLogs(l); })
      .catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  async function save() {
    try { await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(settings) }); setMsg("Settings saved."); }
    catch (e) { setMsg(e instanceof Error ? e.message : "Save failed (super admin only)"); }
  }

  if (loading) return <Shell admin><Skeleton className="h-96 w-full" /></Shell>;
  if (error) return <Shell admin><ErrorState message={error} /></Shell>;
  return (
    <Shell admin>
      <PageHeader title="Settings" subtitle="Platform settings and the admin audit trail." />
      {msg && <p className="mb-4 rounded-xl bg-violet-50 px-3 py-2 text-sm font-medium text-violet-800">{msg}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-bold">Platform settings</h2>
          <div className="mt-4 space-y-3">
            <Input label="Platform name" value={settings.platform_name || ""} onChange={(e) => setSettings({ ...settings, platform_name: e.target.value })} />
            <Input label="Tagline" value={settings.tagline || ""} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} />
            <Input label="Support email" value={settings.support_email || ""} onChange={(e) => setSettings({ ...settings, support_email: e.target.value })} />
          </div>
          <Button className="mt-5" onClick={save}>Save settings</Button>
          <p className="mt-3 text-xs text-slate-500">Saving settings requires the SUPER_ADMIN role.</p>
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-bold text-slate-800">Google Drive</p>
            <p className="mt-1">Video hosting is configured on the backend (service-account credentials in <code>.env</code>). Full setup: <code>docs/google-drive-setup.md</code>.</p>
            <p className="mt-2 font-bold text-slate-800">Supabase</p>
            <p className="mt-1">Optional hosted Postgres / storage. Set <code>SUPABASE_URL</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code> in the backend <code>.env</code> when moving off local Postgres.</p>
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="font-bold">Audit log — important admin actions</h2>
          <ul className="mt-4 max-h-[480px] space-y-2 overflow-y-auto">
            {logs.map((l: any) => (
              <li key={l.id} className="border-b border-slate-100 pb-2 text-sm">
                <span className="font-semibold">{l.actor_name || "System"}</span> — {l.action}
                <span className="text-slate-400"> · {l.entity_type} {l.created_at ? new Date(l.created_at).toLocaleString("en-IN") : ""}</span>
              </li>
            ))}
            {logs.length === 0 && <p className="text-sm text-slate-500">No admin actions logged yet.</p>}
          </ul>
        </Card>
      </div>
    </Shell>
  );
}
