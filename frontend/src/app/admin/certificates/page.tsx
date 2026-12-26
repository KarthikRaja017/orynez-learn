'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BadgeCheck,
  Copy,
  Check,
  ExternalLink,
  Upload,
  Trash2,
  Star,
  Ban,
  FileBadge,
} from 'lucide-react';
import { api, apiUpload, fmtDate } from '@/lib/api';
import { Shell } from '@/components/layout';
import { useToast } from '@/components/toast';
import { CertificateCard } from '@/app/certificates/page';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CountUp,
  EmptyState,
  ErrorState,
  FadeIn,
  Input,
  Pagination,
  ProgressBar,
  SearchInput,
  Select,
  SkeletonRows,
  Stagger,
  StaggerItem,
  StatCard,
  TableShell,
  tdClass,
  thClass,
  trClass,
} from '@/components/ui';
import {
  CertificateArt,
  EmptyCertArt,
  EmptySearchArt,
  Float,
} from '@/components/illustrations';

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

const PAGE_SIZE = 15;

export default function AdminCertificates() {
  const toast = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState('');
  const [templates, setTemplates] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [issueForm, setIssueForm] = useState({
    student_id: '',
    course_id: '',
    template_id: '',
  });
  const [issuing, setIssuing] = useState(false);
  const [tplForm, setTplForm] = useState({
    name: '',
    description: '',
    placeholders: '',
    is_default: false,
  });
  const [tplFile, setTplFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api('/api/admin/certificates')
      .then((d: any) => setRows(Array.isArray(d) ? d : []))
      .catch((e) =>
        setError(
          e instanceof Error ? e.message : 'Failed to load certificates',
        ),
      )
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const loadManage = useCallback(() => {
    api('/api/admin/certificates/templates')
      .then((d: any) => setTemplates(Array.isArray(d) ? d : []))
      .catch(() => setTemplates([]));
    api('/api/admin/students?per_page=100')
      .then((d: any) => setStudents(Array.isArray(d) ? d : []))
      .catch(() => setStudents([]));
    api('/api/admin/courses?per_page=100')
      .then((d: any) => setCourses(Array.isArray(d) ? d : []))
      .catch(() => setCourses([]));
  }, []);
  useEffect(() => {
    loadManage();
  }, [loadManage]);

  async function issueCertificate() {
    if (!issueForm.student_id || !issueForm.course_id) {
      toast.error(
        'Select student and course',
        'Choose who receives the certificate and for which course.',
      );
      return;
    }
    setIssuing(true);
    try {
      const cert = (await api('/api/admin/certificates/issue', {
        method: 'POST',
        body: JSON.stringify({
          student_id: issueForm.student_id,
          course_id: issueForm.course_id,
          template_id: issueForm.template_id || null,
        }),
      })) as any;
      toast.success(
        'Certificate issued',
        `${cert.certificate_id} for ${cert.student_name} - ${cert.course_title}.`,
      );
      load();
      loadManage();
    } catch (e) {
      toast.error(
        'Could not issue',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setIssuing(false);
    }
  }

  async function uploadTemplate() {
    if (!tplForm.name.trim() || !tplFile) {
      toast.error(
        'Name and file required',
        'Give the template a name and choose the design file (PNG, JPEG, WebP or PDF).',
      );
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append('name', tplForm.name.trim());
      form.append('description', tplForm.description.trim());
      form.append('placeholders', tplForm.placeholders.trim());
      form.append('is_default', String(tplForm.is_default));
      form.append('file', tplFile);
      await apiUpload('/api/admin/certificates/templates', form);
      toast.success(
        'Template uploaded',
        'It can now be selected when issuing certificates.',
      );
      setTplForm({
        name: '',
        description: '',
        placeholders: '',
        is_default: false,
      });
      setTplFile(null);
      loadManage();
    } catch (e) {
      toast.error(
        'Upload failed',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setUploading(false);
    }
  }

  async function deleteTemplate(id: string) {
    try {
      await api(`/api/admin/certificates/templates/${id}`, {
        method: 'DELETE',
      });
      toast.success('Template deleted', '');
      loadManage();
    } catch (e) {
      toast.error(
        'Could not delete',
        e instanceof Error ? e.message : 'Please try again.',
      );
    }
  }

  async function makeDefault(id: string) {
    try {
      await api(`/api/admin/certificates/templates/${id}/default`, {
        method: 'POST',
      });
      toast.success(
        'Default template set',
        'New certificates will use this design.',
      );
      loadManage();
    } catch (e) {
      toast.error(
        'Could not set default',
        e instanceof Error ? e.message : 'Please try again.',
      );
    }
  }

  async function revoke(c: any) {
    try {
      await api(`/api/admin/certificates/${c.id}/revoke`, { method: 'POST' });
      toast.success(
        'Certificate revoked',
        `${c.certificate_id} will now fail verification.`,
      );
      load();
    } catch (e) {
      toast.error(
        'Could not revoke',
        e instanceof Error ? e.message : 'Please try again.',
      );
    }
  }

  async function copyId(certificateId: string) {
    try {
      await navigator.clipboard.writeText(certificateId);
      setCopiedId(certificateId);
      toast.success('Copied', 'Certificate ID copied to your clipboard.');
    } catch {
      toast.info('Copy manually', 'Select the certificate ID and copy it.');
    }
  }

  const filtered = rows.filter((c) =>
    [c.certificate_id, c.student_name, c.course_title].some((v) =>
      String(v || '')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    ),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const avgCompletion = rows.length
    ? Math.round(
        rows.reduce((sum, c) => sum + (Number(c.completion_percent) || 0), 0) /
          rows.length,
      )
    : 0;
  const uniqueStudents = new Set(rows.map((c) => c.student_name)).size;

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
                People
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-slate-900 md:text-[28px]">
                Certificates
              </h1>
              <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                All certificates issued across the platform. Each one has a
                public verification page.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Badge tone="orange" dot>
                  {rows.length} issued
                </Badge>
                <Badge tone="violet" dot>
                  {uniqueStudents} certified students
                </Badge>
                <Badge tone="teal" dot>
                  {avgCompletion}% average completion
                </Badge>
              </div>
            </div>
            <Float className="hidden shrink-0 sm:block">
              <CertificateArt className="w-32 lg:w-40" />
            </Float>
          </div>
        </div>
      </FadeIn>

      <FadeIn>
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <Card className="flex h-full flex-col p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#14102e]">
              <FileBadge className="h-5 w-5 text-brand-600" /> Issue a
              certificate
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select the student and course. Certificates also issue
              automatically when a student meets the course completion
              requirement.
            </p>
            <div className="mt-4 grid gap-3">
              <Select
                label="Student"
                value={issueForm.student_id}
                onChange={(e) =>
                  setIssueForm({ ...issueForm, student_id: e.target.value })
                }>
                <option value="">Select student…</option>
                {students.map((st: any) => (
                  <option key={st.id} value={st.id}>
                    {st.full_name} ({st.email})
                  </option>
                ))}
              </Select>
              <Select
                label="Course"
                value={issueForm.course_id}
                onChange={(e) =>
                  setIssueForm({ ...issueForm, course_id: e.target.value })
                }>
                <option value="">Select course…</option>
                {courses.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
              <Select
                label="Template (optional)"
                value={issueForm.template_id}
                onChange={(e) =>
                  setIssueForm({ ...issueForm, template_id: e.target.value })
                }>
                <option value="">Default template</option>
                {templates.map((t: any) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                    {t.is_default ? ' (default)' : ''}
                  </option>
                ))}
              </Select>
              <Button loading={issuing} onClick={issueCertificate}>
                <Award className="h-4 w-4" /> Issue certificate
              </Button>
            </div>
          </Card>

          <Card className="flex h-full flex-col p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#14102e]">
              <Upload className="h-5 w-5 text-brand-600" /> Certificate
              templates
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload your certificate design (PNG, JPEG, WebP or PDF, up to 10
              MB). Placeholders: {'{{student_name}}'}, {'{{course_title}}'},{' '}
              {'{{issued_at}}'}, {'{{certificate_id}}'}.
            </p>
            <div className="mt-4 grid gap-3">
              <Input
                label="Template name"
                value={tplForm.name}
                onChange={(e) =>
                  setTplForm({ ...tplForm, name: e.target.value })
                }
                placeholder="e.g. Orynez Learn - Completion Certificate"
              />
              <Input
                label="Description (optional)"
                value={tplForm.description}
                onChange={(e) =>
                  setTplForm({ ...tplForm, description: e.target.value })
                }
                placeholder="When should this template be used?"
              />
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                Design file
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  onChange={(e) => setTplFile(e.target.files?.[0] ?? null)}
                  className="rounded-xl border border-line bg-white px-3 py-2.5 text-sm font-medium file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-bold file:text-brand-700"
                />
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={tplForm.is_default}
                  onChange={(e) =>
                    setTplForm({ ...tplForm, is_default: e.target.checked })
                  }
                  className="h-4 w-4 accent-violet-600"
                />
                Use as default template
              </label>
              <Button
                variant="secondary"
                loading={uploading}
                onClick={uploadTemplate}>
                <Upload className="h-4 w-4" /> Upload template
              </Button>
            </div>
            {templates.length > 0 && (
              <ul className="mt-4 divide-y divide-line">
                {templates.map((t: any) => (
                  <li
                    key={t.id}
                    className="flex flex-wrap items-center gap-2 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-slate-800">
                        {t.name}
                      </span>
                      <span className="block text-xs font-medium text-slate-500">
                        {t.file_name || t.content_type} · {t.issued_count ?? 0}{' '}
                        issued
                      </span>
                    </span>
                    {t.is_default ? (
                      <Badge tone="violet" dot>
                        Default
                      </Badge>
                    ) : (
                      <Button variant="ghost" onClick={() => makeDefault(t.id)}>
                        <Star className="h-4 w-4" /> Make default
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      onClick={() => deleteTemplate(t.id)}
                      aria-label={`Delete template ${t.name}`}>
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </FadeIn>

      {/* Live preview of the built-in certificate template */}
      <FadeIn className="mb-6">
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#14102e]">
                <Award className="h-5 w-5 text-brand-600" /> Live certificate template preview
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                To add your signature, save a transparent PNG at{' '}
                <code className="rounded bg-violet-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-brand-700">
                  frontend/public/brand_assets/founder-signature.png
                </code>{' '}
                (or upload it in chat and I&apos;ll place it for you).
              </p>
            </div>
            <Badge tone="violet">Sample preview</Badge>
          </div>
          <div className="mx-auto max-w-2xl">
            <CertificateCard
              cert={{
                id: 'preview',
                certificate_id: 'OL-2026-SAMPLE',
                student_name: 'Aarav Sharma',
                course_title: 'Python Programming Mastery: Zero to OOP',
                issued_at: new Date().toISOString(),
                status: 'issued',
              }}
            />
          </div>
        </Card>
      </FadeIn>

      {!loading && !error && rows.length > 0 && (
        <Stagger className="mb-6 grid gap-4 sm:grid-cols-3">
          <StaggerItem className="h-full">
            <StatCard
              label="Certificates issued"
              value={rows.length}
              sub="across all courses"
              accent="amber"
              icon={<Award className="h-5 w-5" />}
            />
          </StaggerItem>
          <StaggerItem className="h-full">
            <StatCard
              label="Certified students"
              value={uniqueStudents}
              sub="unique certificate holders"
              accent="violet"
              icon={<BadgeCheck className="h-5 w-5" />}
            />
          </StaggerItem>
          <StaggerItem className="h-full">
            <StatCard
              label="Average completion"
              value={
                <>
                  <CountUp value={avgCompletion} />%
                </>
              }
              sub="at time of issue"
              accent="emerald"
              icon={<Check className="h-5 w-5" />}
            />
          </StaggerItem>
        </Stagger>
      )}

      <FadeIn>
        <Card className="mb-6 flex flex-wrap items-center gap-3 p-4">
          <SearchInput
            value={q}
            onChange={(v) => {
              setQ(v);
              setPage(1);
            }}
            placeholder="Search certificate ID, student or course…"
            className="w-full sm:w-96"
          />
          {!loading && !error && (
            <p
              className="ml-auto text-sm font-semibold text-slate-500"
              aria-live="polite">
              {filtered.length} certificate{filtered.length === 1 ? '' : 's'}
              {q.trim() ? ' matching your search' : ''}
            </p>
          )}
        </Card>
      </FadeIn>

      {loading ? (
        <SkeletonRows count={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          illustration={
            <Float>
              <EmptyCertArt className="w-full" />
            </Float>
          }
          title="No certificates issued yet"
          body="Use “Issue a certificate” above to issue one now, or certificates issue automatically when a student meets a course's completion requirement."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          illustration={
            <Float slow>
              <EmptySearchArt className="w-full" />
            </Float>
          }
          title="No certificates match your search"
          body="Try a different certificate ID, student name or course title."
          action={
            <Button variant="secondary" onClick={() => setQ('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <FadeIn>
          <TableShell>
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="bg-rainbow-soft">
                  <th className={thClass()}>Certificate ID</th>
                  <th className={thClass()}>Student</th>
                  <th className={thClass()}>Course</th>
                  <th className={thClass()}>Completion</th>
                  <th className={thClass()}>Issued</th>
                  <th className={thClass()}>Status</th>
                  <th className={`${thClass()} text-right`}>Verify</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((c: any, i: number) => (
                  <tr
                    key={c.id}
                    className={`group ${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                    <td className={tdClass}>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-white shadow-card ${gradFor(c.certificate_id)}`}>
                          {c.certificate_id}
                        </span>
                        <button
                          type="button"
                          aria-label={`Copy certificate ID ${c.certificate_id}`}
                          onClick={() => copyId(c.certificate_id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-700">
                          {copiedId === c.certificate_id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </span>
                    </td>
                    <td className={tdClass}>
                      <span className="flex items-center gap-3">
                        <Avatar
                          name={c.student_name || '?'}
                          size={36}
                          className="transition duration-300"
                        />
                        <span className="font-bold text-slate-800">
                          {c.student_name}
                        </span>
                      </span>
                    </td>
                    <td className={`${tdClass} font-semibold text-slate-700`}>
                      {c.course_title}
                    </td>
                    <td className={tdClass}>
                      <span className="flex min-w-32 items-center gap-2.5">
                        <ProgressBar
                          value={Number(c.completion_percent) || 0}
                          height="h-1.5"
                          className="flex-1"
                        />
                        <Badge
                          tone={
                            Number(c.completion_percent) >= 100
                              ? 'teal'
                              : Number(c.completion_percent) >= 80
                                ? 'green'
                                : 'orange'
                          }>
                          {c.completion_percent}%
                        </Badge>
                      </span>
                    </td>
                    <td className={`${tdClass} font-medium text-slate-500`}>
                      {fmtDate(c.issued_at)}
                    </td>
                    <td className={tdClass}>
                      {c.status === 'revoked' ? (
                        <Badge tone="pink" dot>
                          Revoked
                        </Badge>
                      ) : (
                        <Badge tone="teal" dot>
                          Issued
                        </Badge>
                      )}
                      {c.template_name && (
                        <span className="mt-1 block text-xs font-medium text-slate-500">
                          {c.template_name}
                        </span>
                      )}
                    </td>
                    <td className={`${tdClass} text-right`}>
                      <Link
                        href={`/verify/${c.certificate_id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-brand-600 transition hover:bg-pink-50 hover:text-pink-700 active:scale-95">
                        <Award className="h-4 w-4" /> Verify{' '}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      {c.status !== 'revoked' && (
                        <button
                          type="button"
                          onClick={() => revoke(c)}
                          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-rose-500 transition hover:bg-rose-50 active:scale-95">
                          <Ban className="h-4 w-4" /> Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableShell>
          <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
        </FadeIn>
      )}
    </Shell>
  );
}
