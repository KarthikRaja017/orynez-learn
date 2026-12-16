"use client";
import { useCallback, useEffect, useState } from "react";
import {
  Database, HardDrive, History, LifeBuoy, Save, Settings2, ShieldCheck,
} from "lucide-react";
import { api } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Avatar, Badge, Button, Card, EmptyState, ErrorState, FadeIn, Input, Skeleton,
} from "@/components/ui";
import { EmptyChartArt } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function SettingsPage() {
  const toast = useToast();
  const [settings, setSettings] = useState<any>({});
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [emailError, setEmailError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    Promise.all([api("/api/admin/settings"), api("/api/admin/audit-logs")])
      .then(([s, l]: any) => { setSettings(s || {}); setLogs(Array.isArray(l) ? l : []); })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const email = (settings.support_email || "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("That does not look like a valid email address.");
      return;
    }
    setEmailError("");
    setSaving(true);
    try {
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(settings) });
      toast.success("Settings saved", "Platform settings have been updated.");
    } catch (err) {
      toast.error("Could not save settings", err instanceof Error ? err.message : "Save failed (super admin only)");
    }
    setSaving(false);
  }

  return (
    <Shell admin>
      <PageHeader
        eyebrow="Insights"
        title="Settings"
        subtitle="Platform settings, integrations and the admin audit trail."
      />

      {loading ? (
        <div aria-busy="true" aria-label="Loading settings" className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 w-full" /><Skeleton className="h-96 w-full" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <FadeIn>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              {/* Platform */}
              <Card className="overflow-hidden">
                <div className="bg-brand-gradient p-6 text-white">
                  <span className="inline-flex rounded-2xl bg-white/15 p-2.5 ring-1 ring-inset ring-white/25">
                    <Settings2 className="h-5 w-5" />
                  </span>
                  <h2 className="mt-3 font-display text-xl font-extrabold">Platform settings</h2>
                  <p className="mt-1 text-sm font-medium text-white/85">
                    Shown to students across Orynez Learn.
                  </p>
                </div>
                <form onSubmit={save} noValidate className="space-y-4 p-6">
                  <Input label="Platform name" value={settings.platform_name || ""}
                    onChange={(e) => setSettings({ ...settings, platform_name: e.target.value })}
                    placeholder="Orynez Learn" />
                  <Input label="Tagline" value={settings.tagline || ""}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    placeholder="Learn. Grow. Achieve." />
                  <Input label="Support email" type="email" value={settings.support_email || ""}
                    onChange={(e) => { setSettings({ ...settings, support_email: e.target.value }); setEmailError(""); }}
                    error={emailError || undefined}
                    hint="Where students can reach you for help."
                    placeholder="support@orynez.com" />
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button type="submit" loading={saving}><Save className="h-4 w-4" /> Save settings</Button>
                    <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-brand-500" />
                      Saving requires the SUPER_ADMIN role.
                    </p>
                  </div>
                </form>
              </Card>

              {/* Integrations */}
              <div>
                <h2 className="mb-3 font-display text-lg font-bold text-slate-900">Integrations</h2>
                <div className="space-y-4">
                  <Card className="card-hover flex items-start gap-4 p-5">
                    <span className="shrink-0 rounded-2xl bg-sky-50 p-3 text-sky-600 ring-1 ring-inset ring-sky-100">
                      <HardDrive className="h-6 w-6" />
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-display font-bold text-slate-900">
                        Google Drive <Badge tone="blue" dot>Video hosting</Badge>
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-500">
                        Video hosting is configured on the backend (service-account credentials in{" "}
                        <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">.env</code>).
                        Full setup:{" "}
                        <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">docs/google-drive-setup.md</code>.
                      </p>
                    </div>
                  </Card>
                  <Card className="card-hover flex items-start gap-4 p-5">
                    <span className="shrink-0 rounded-2xl bg-emerald-50 p-3 text-emerald-600 ring-1 ring-inset ring-emerald-100">
                      <Database className="h-6 w-6" />
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-display font-bold text-slate-900">
                        Supabase <Badge tone="green" dot>Database / storage</Badge>
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-500">
                        Optional hosted Postgres / storage. Set{" "}
                        <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">SUPABASE_URL</code>{" "}
                        and{" "}
                        <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
                        in the backend{" "}
                        <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">.env</code>{" "}
                        when moving off local Postgres.
                      </p>
                    </div>
                  </Card>
                  <Card className="card-hover flex items-start gap-4 p-5">
                    <span className="shrink-0 rounded-2xl bg-brand-50 p-3 text-brand-600 ring-1 ring-inset ring-brand-100">
                      <LifeBuoy className="h-6 w-6" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-slate-900">Student support</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-500">
                        {settings.support_email
                          ? <>Students can reach you at <b className="text-slate-700">{settings.support_email}</b>.</>
                          : "Add a support email above so students know where to get help."}
                      </p>
                    </div>
                  </Card>
                </div>
              </div>
            </div>

            {/* Audit log */}
            <Card className="p-6 lg:sticky lg:top-24">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                  <span className="rounded-xl bg-brand-50 p-2 text-brand-600 ring-1 ring-inset ring-brand-100">
                    <History className="h-4.5 w-4.5" />
                  </span>
                  Audit log
                </h2>
                <Badge tone="violet">{logs.length} action{logs.length === 1 ? "" : "s"}</Badge>
              </div>
              <p className="mt-1.5 text-sm text-slate-500">Important admin actions, newest first.</p>

              {logs.length === 0 ? (
                <div className="mt-5">
                  <EmptyState
                    illustration={<EmptyChartArt className="w-full" />}
                    title="No admin actions logged yet"
                    body="Creates, updates and deletes by admins will be recorded here."
                  />
                </div>
              ) : (
                <ol className="relative mt-6 max-h-[640px] space-y-5 overflow-y-auto border-l-2 border-brand-100 pl-6 pr-1">
                  {logs.map((l: any) => (
                    <li key={l.id} className="relative">
                      <span className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full bg-brand-gradient ring-4 ring-brand-50" />
                      <div className="flex items-start gap-3">
                        <Avatar name={l.actor_name || "System"} size={34} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-relaxed text-slate-600">
                            <span className="font-bold text-slate-800">{l.actor_name || "System"}</span>
                            {" — "}{l.action}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-400">
                            {l.entity_type && <Badge tone="slate">{l.entity_type}</Badge>}
                            {l.created_at ? new Date(l.created_at).toLocaleString("en-IN") : ""}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
        </FadeIn>
      )}
    </Shell>
  );
}
