'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  Database,
  HardDrive,
  History,
  LifeBuoy,
  Save,
  Settings2,
  ShieldCheck,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Shell } from '@/components/layout';
import { useToast } from '@/components/toast';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FadeIn,
  Input,
  Skeleton,
  Stagger,
  StaggerItem,
} from '@/components/ui';
import { EmptyChartArt, Float, SettingsArt } from '@/components/illustrations';

/* eslint-disable @typescript-eslint/no-explicit-any */
const GRADS = [
  'bg-violet-gradient',
  'bg-blue-gradient',
  'bg-teal-gradient',
  'bg-green-gradient',
  'bg-orange-gradient',
  'bg-pink-gradient',
  'bg-rainbow-gradient',
];
const HOVERS = [
  'hover:!bg-violet-50/70',
  'hover:!bg-sky-50/70',
  'hover:!bg-teal-50/70',
  'hover:!bg-emerald-50/70',
  'hover:!bg-orange-50/70',
  'hover:!bg-pink-50/70',
];
const hashOf = (seed: unknown) => {
  let h = 0;
  const s = String(seed ?? '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};
const gradFor = (seed: unknown) => GRADS[hashOf(seed) % GRADS.length];
const BADGE_TONES = [
  'violet',
  'blue',
  'teal',
  'green',
  'orange',
  'pink',
] as const;
const badgeFor = (seed: unknown) =>
  BADGE_TONES[hashOf(seed) % BADGE_TONES.length];

export default function SettingsPage() {
  const toast = useToast();
  const [settings, setSettings] = useState<any>({});
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [emailError, setEmailError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([api('/api/admin/settings'), api('/api/admin/audit-logs')])
      .then(([s, l]: any) => {
        setSettings(s || {});
        setLogs(Array.isArray(l) ? l : []);
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : 'Failed to load settings'),
      )
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const email = (settings.support_email || '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('That does not look like a valid email address.');
      return;
    }
    setEmailError('');
    setSaving(true);
    try {
      await api('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      toast.success('Settings saved', 'Platform settings have been updated.');
    } catch (err) {
      toast.error(
        'Could not save settings',
        err instanceof Error ? err.message : 'Save failed (super admin only)',
      );
    }
    setSaving(false);
  }

  return (
    <Shell admin>
      <FadeIn>
        <div className="relative mb-6 overflow-hidden rounded-2xl bg-rainbow-soft p-5 ring-1 ring-inset ring-brand-100 shadow-card md:p-6">
          <div
            className="bg-dotgrid pointer-events-none absolute inset-0 opacity-50"
            aria-hidden
          />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1 basis-64">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                Insights
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">
                Settings
              </h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Platform settings, integrations and the admin audit trail.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Badge tone="violet" dot>
                  Platform
                </Badge>
                <Badge tone="teal" dot>
                  Integrations
                </Badge>
                <Badge tone="pink" dot>
                  {logs.length} audit actions
                </Badge>
              </div>
            </div>
            <Float className="hidden shrink-0 sm:block">
              <SettingsArt className="w-32 lg:w-40" />
            </Float>
          </div>
        </div>
      </FadeIn>

      {loading ? (
        <div
          aria-busy="true"
          aria-label="Loading settings"
          className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <FadeIn>
          <div className="grid items-stretch gap-6 lg:grid-cols-2 [&>*]:min-w-0">
            <div className="space-y-6">
              {/* Platform */}
              <Card className="overflow-hidden">
                <div className="bg-rainbow-soft border-b border-brand-100 p-6">
                  <span className="bg-brand-gradient inline-flex rounded-2xl p-2.5 text-white shadow-glow">
                    <Settings2 className="h-5 w-5" />
                  </span>
                  <h2 className="mt-3 font-display text-xl font-extrabold text-slate-900">
                    Platform settings
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-600">
                    Shown to students across Orynez Learn.
                  </p>
                </div>
                <form onSubmit={save} noValidate className="space-y-4 p-6">
                  <Input
                    label="Platform name"
                    value={settings.platform_name || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        platform_name: e.target.value,
                      })
                    }
                    placeholder="Orynez Learn"
                  />
                  <Input
                    label="Tagline"
                    value={settings.tagline || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, tagline: e.target.value })
                    }
                    placeholder="Learn. Grow. Achieve."
                  />
                  <Input
                    label="Support email"
                    type="email"
                    value={settings.support_email || ''}
                    onChange={(e) => {
                      setSettings({
                        ...settings,
                        support_email: e.target.value,
                      });
                      setEmailError('');
                    }}
                    error={emailError || undefined}
                    hint="Where students can reach you for help."
                    placeholder="support@orynez.com"
                  />
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button type="submit" loading={saving}>
                      <Save className="h-4 w-4" /> Save settings
                    </Button>
                    <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-teal-600" />
                      Saving requires the SUPER_ADMIN role.
                    </p>
                  </div>
                </form>
              </Card>

              {/* Integrations */}
              <div>
                <h2 className="mb-3 font-display text-lg font-bold text-slate-900">
                  Integrations
                </h2>
                <Stagger className="space-y-4">
                  <StaggerItem>
                    <Card className="card-hover group flex items-start gap-4 p-5">
                      <span className="shrink-0 rounded-2xl bg-blue-gradient p-3 text-white shadow-card transition duration-300">
                        <HardDrive className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 font-display font-bold text-slate-900">
                          Google Drive{' '}
                          <Badge tone="teal" dot>
                            Video hosting
                          </Badge>
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                          Video hosting is configured on the backend
                          (service-account credentials in{' '}
                          <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">
                            .env
                          </code>
                          ). Full setup:{' '}
                          <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">
                            docs/google-drive-setup.md
                          </code>
                          .
                        </p>
                      </div>
                    </Card>
                  </StaggerItem>
                  <StaggerItem>
                    <Card className="card-hover group flex items-start gap-4 p-5">
                      <span className="shrink-0 rounded-2xl bg-teal-gradient p-3 text-white shadow-card transition duration-300">
                        <Database className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 font-display font-bold text-slate-900">
                          Supabase{' '}
                          <Badge tone="green" dot>
                            Database / storage
                          </Badge>
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                          Optional hosted Postgres / storage. Set{' '}
                          <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">
                            SUPABASE_URL
                          </code>{' '}
                          and{' '}
                          <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">
                            SUPABASE_SERVICE_ROLE_KEY
                          </code>{' '}
                          in the backend{' '}
                          <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-line">
                            .env
                          </code>{' '}
                          when moving off local Postgres.
                        </p>
                      </div>
                    </Card>
                  </StaggerItem>
                  <StaggerItem>
                    <Card className="card-hover group flex items-start gap-4 p-5">
                      <span className="shrink-0 rounded-2xl bg-pink-gradient p-3 text-white shadow-card transition duration-300">
                        <LifeBuoy className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 font-display font-bold text-slate-900">
                          Student support{' '}
                          <Badge tone="pink" dot>
                            Help desk
                          </Badge>
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                          {settings.support_email ? (
                            <>
                              Students can reach you at{' '}
                              <b className="text-slate-700">
                                {settings.support_email}
                              </b>
                              .
                            </>
                          ) : (
                            'Add a support email above so students know where to get help.'
                          )}
                        </p>
                      </div>
                    </Card>
                  </StaggerItem>
                </Stagger>
              </div>
            </div>

            {/* Audit log */}
            <Card className="p-6 lg:sticky lg:top-24">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900">
                  <span className="rounded-xl bg-rainbow-gradient p-2 text-white shadow-glow">
                    <History className="h-4.5 w-4.5" />
                  </span>
                  Audit log
                </h2>
                <Badge tone="pink">
                  {logs.length} action{logs.length === 1 ? '' : 's'}
                </Badge>
              </div>
              <p className="mt-1.5 text-sm text-slate-500">
                Important admin actions, newest first.
              </p>

              {logs.length === 0 ? (
                <div className="mt-5">
                  <EmptyState
                    illustration={
                      <Float>
                        <EmptyChartArt className="w-full" />
                      </Float>
                    }
                    title="No admin actions logged yet"
                    body="Creates, updates and deletes by admins will be recorded here."
                  />
                </div>
              ) : (
                <ol className="relative mt-6 max-h-[640px] space-y-5 overflow-y-auto border-l-2 border-brand-100 pl-6 pr-1">
                  {logs.map((l: any, i: number) => (
                    <li key={l.id} className="group relative">
                      <span
                        className={`absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${GRADS[i % GRADS.length]}`}
                      />
                      <div className="flex items-start gap-3">
                        <Avatar
                          name={l.actor_name || 'System'}
                          size={34}
                          className="transition duration-300"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-relaxed text-slate-600">
                            <span className="font-bold text-slate-800">
                              {l.actor_name || 'System'}
                            </span>
                            {' - '}
                            {l.action}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-400">
                            {l.entity_type && (
                              <Badge tone={badgeFor(l.entity_type)}>
                                {l.entity_type}
                              </Badge>
                            )}
                            {l.created_at
                              ? new Date(l.created_at).toLocaleString('en-IN')
                              : ''}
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
