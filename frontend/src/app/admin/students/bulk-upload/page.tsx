'use client';
import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import { useToast } from '@/components/toast';
import {
  Badge,
  Breadcrumbs,
  Button,
  ButtonLink,
  Card,
  FadeIn,
  Stagger,
  StaggerItem,
  StatCard,
  TableShell,
  tdClass,
  thClass,
  trClass,
} from '@/components/ui';
import { ConfettiBurst, Float, UploadArt } from '@/components/illustrations';

const GRADS = [
  'bg-violet-gradient',
  'bg-pink-gradient',
  'bg-teal-gradient',
  'bg-orange-gradient',
  'bg-blue-gradient',
];
const HOVERS = [
  'hover:!bg-violet-50/70',
  'hover:!bg-sky-50/70',
  'hover:!bg-teal-50/70',
  'hover:!bg-orange-50/70',
  'hover:!bg-pink-50/70',
];

/* eslint-disable @typescript-eslint/no-explicit-any */

const SAMPLE_CSV = [
  'full_name,email,phone,username',
  'Priya Sharma,priya@example.com,+91 98765 43210,priya.sharma',
  'Arun Kumar,arun@example.com,+91 91234 56789,arun.kumar',
].join('\n');

export default function BulkUploadPage() {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState('');

  function pickFile(f: File | undefined | null) {
    if (!f) return;
    if (!/\.(csv|xlsx|xls)$/i.test(f.name)) {
      toast.error(
        'Unsupported file',
        'Please choose a .csv, .xlsx or .xls file.',
      );
      return;
    }
    setFile(f);
    setResult(null);
  }

  function downloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(
      'Sample downloaded',
      'Fill in your students, keeping the header row as-is.',
    );
  }

  async function upload() {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const token = localStorage.getItem('ol_access');
      const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const r = await fetch(`${API}/api/admin/students/bulk-upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        toast.error(
          'Upload failed',
          j.detail?.message || `Upload failed (${r.status})`,
        );
        return;
      }
      setResult(j.data);
      setCopiedAll(false);
      toast.success(
        'Bulk upload complete',
        `Created ${j.data?.created_count ?? 0} student${j.data?.created_count === 1 ? '' : 's'}${j.data?.errors?.length ? ` with ${j.data.errors.length} row error${j.data.errors.length === 1 ? '' : 's'}` : ''}.`,
      );
    } catch (e) {
      toast.error(
        'Upload failed',
        e instanceof Error ? e.message : 'Could not reach the server',
      );
    } finally {
      setUploading(false);
    }
  }

  async function copyText(text: string, done: () => void) {
    try {
      await navigator.clipboard.writeText(text);
      done();
      toast.success('Copied', 'Credentials copied to your clipboard.');
    } catch {
      toast.info('Copy manually', 'Select the text and copy it.');
    }
  }

  const created: any[] = result?.created || [];
  const errors: any[] = result?.errors || [];

  return (
    <Shell admin>
      <Breadcrumbs
        items={[
          { label: 'Students', href: '/admin/students' },
          { label: 'Bulk upload' },
        ]}
      />
      <PageHeader
        eyebrow="People"
        title="Bulk upload students"
        subtitle="Import a whole class from CSV or Excel. Each student gets a temporary password to share once, securely."
        actions={
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={downloadSample}>
              <Download className="h-4 w-4 text-teal-600" /> Sample CSV
            </Button>
          </div>
        }
      />

      <FadeIn>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <Card className="p-6">
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                aria-label="Choose a CSV or Excel file"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  pickFile(e.dataTransfer.files?.[0]);
                }}
                aria-label="Drop a CSV or Excel file here, or click to browse"
                className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition duration-300 ${
                  dragging
                    ? 'scale-[1.01] border-fuchsia-400 bg-rainbow-soft shadow-lift'
                    : 'border-brand-200 bg-rainbow-soft hover:border-fuchsia-300 hover:shadow-card'
                }`}>
                <Float className="w-full max-w-[200px]">
                  <UploadArt className="w-full" />
                </Float>
                <span className="mt-2 font-display text-lg font-bold text-slate-900">
                  {dragging
                    ? 'Drop the file to upload'
                    : 'Drag & drop your file here'}
                </span>
                <span className="mt-1 text-sm text-slate-500">
                  or{' '}
                  <span className="font-bold text-brand-600 underline underline-offset-2">
                    click to browse
                  </span>{' '}
                  - CSV, XLSX or XLS
                </span>
                <span className="mt-4 flex flex-wrap justify-center gap-2">
                  <Badge tone="teal" dot>
                    CSV
                  </Badge>
                  <Badge tone="green" dot>
                    XLSX
                  </Badge>
                  <Badge tone="orange" dot>
                    XLS
                  </Badge>
                </span>
              </button>

              {file && (
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-paper px-4 py-3 ring-1 ring-inset ring-line">
                  <span className="rounded-xl bg-green-gradient p-2 text-white shadow-card">
                    <FileSpreadsheet className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-slate-800">
                      {file.name}
                    </span>
                    <span className="block text-xs font-medium text-slate-400">
                      {(file.size / 1024).toFixed(1)} KB · ready to import
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label="Remove selected file"
                    onClick={() => {
                      setFile(null);
                      setResult(null);
                      if (fileRef.current) fileRef.current.value = '';
                    }}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                <ButtonLink href="/admin/students" variant="ghost">
                  Cancel
                </ButtonLink>
                <Button
                  onClick={upload}
                  loading={uploading}
                  disabled={!file}
                  className="min-w-44">
                  <Upload className="h-4 w-4" /> Upload & create students
                </Button>
              </div>
            </Card>

            {result && (
              <FadeIn>
                <div className="relative space-y-6">
                  {created.length > 0 && <ConfettiBurst />}
                  <Stagger className="grid gap-4 sm:grid-cols-3">
                    <StaggerItem className="h-full">
                      <StatCard
                        label="Students created"
                        value={result.created_count ?? created.length}
                        sub="accounts are ready to sign in"
                        accent="emerald"
                        icon={<CheckCircle2 className="h-5 w-5" />}
                      />
                    </StaggerItem>
                    <StaggerItem className="h-full">
                      <StatCard
                        label="Rows with errors"
                        value={errors.length}
                        sub={
                          errors.length
                            ? 'fix these rows and re-upload'
                            : 'every row imported cleanly'
                        }
                        accent={errors.length ? 'rose' : 'blue'}
                        icon={<AlertTriangle className="h-5 w-5" />}
                      />
                    </StaggerItem>
                    <StaggerItem className="h-full">
                      <StatCard
                        label="Temporary passwords"
                        value={created.length}
                        sub="share once, securely - not stored in plain text"
                        accent="amber"
                        icon={<Copy className="h-5 w-5" />}
                      />
                    </StaggerItem>
                  </Stagger>

                  {created.length > 0 && (
                    <div>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-lg font-bold text-slate-900">
                          Temporary passwords
                        </h2>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            copyText(
                              created
                                .map(
                                  (c) => `${c.email}\t${c.temporary_password}`,
                                )
                                .join('\n'),
                              () => setCopiedAll(true),
                            )
                          }>
                          {copiedAll ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedAll ? 'Copied all' : 'Copy all credentials'}
                        </Button>
                      </div>
                      <TableShell>
                        <table className="w-full min-w-[520px] text-sm">
                          <thead>
                            <tr className="bg-rainbow-soft">
                              <th className={thClass()}>Student email</th>
                              <th className={thClass()}>Temporary password</th>
                              <th className={`${thClass()} text-right`}>
                                Copy
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {created.map((c: any, i: number) => (
                              <tr
                                key={c.email}
                                className={`${trClass()} ${HOVERS[i % HOVERS.length]}`}>
                                <td
                                  className={`${tdClass} font-semibold text-slate-700`}>
                                  {c.email}
                                </td>
                                <td className={tdClass}>
                                  <code className="rounded-lg bg-paper px-2.5 py-1 font-mono font-bold text-slate-900 ring-1 ring-inset ring-line">
                                    {c.temporary_password}
                                  </code>
                                </td>
                                <td className={`${tdClass} text-right`}>
                                  <button
                                    type="button"
                                    aria-label={`Copy password for ${c.email}`}
                                    onClick={() =>
                                      copyText(c.temporary_password, () =>
                                        setCopiedEmail(c.email),
                                      )
                                    }
                                    className="rounded-lg p-2 text-slate-500 transition hover:bg-brand-50 hover:text-brand-700">
                                    {copiedEmail === c.email ? (
                                      <Check className="h-4 w-4 text-emerald-600" />
                                    ) : (
                                      <Copy className="h-4 w-4" />
                                    )}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </TableShell>
                      <p className="mt-3 text-[13px] text-slate-500">
                        Share temporary passwords once, securely. They are not
                        stored in plain text and will not be shown again after
                        you leave this page.
                      </p>
                    </div>
                  )}

                  {errors.length > 0 && (
                    <Card className="border-rose-200 bg-rose-50/60 p-5">
                      <h2 className="flex items-center gap-2 font-display font-bold text-rose-900">
                        <AlertTriangle className="h-5 w-5 text-rose-500" />
                        {errors.length} row{errors.length === 1 ? '' : 's'}{' '}
                        could not be imported
                      </h2>
                      <ul className="mt-3 space-y-1.5">
                        {errors.map((e: any, i: number) => (
                          <li
                            key={i}
                            className="flex flex-wrap items-center gap-2 text-sm text-rose-800">
                            <Badge tone="rose">Row {e.row}</Badge> {e.error}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}

                  <div className="flex flex-wrap gap-2.5">
                    <ButtonLink href="/admin/students">
                      Back to students
                    </ButtonLink>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setResult(null);
                        setFile(null);
                        if (fileRef.current) fileRef.current.value = '';
                      }}>
                      <RotateCcw className="h-4 w-4" /> Upload another file
                    </Button>
                    <ButtonLink href="/admin/enrollments/new" variant="ghost">
                      Enroll students in a course
                    </ButtonLink>
                  </div>
                </div>
              </FadeIn>
            )}
          </div>

          <div className="min-w-0 space-y-4 lg:sticky lg:top-24">
            <Card className="card-hover overflow-hidden">
              <div className="h-1.5 w-full bg-teal-gradient" aria-hidden />
              <div className="p-5">
                <h2 className="font-display font-bold text-slate-900">
                  File format
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  One student per row, with this header row. Only{' '}
                  <b className="text-slate-700">full_name</b> and{' '}
                  <b className="text-slate-700">email</b> are required.
                </p>
                <div className="mt-4 overflow-x-auto rounded-xl bg-rainbow-soft p-4 ring-1 ring-inset ring-brand-100">
                  <pre className="font-mono text-xs leading-relaxed text-slate-700">
                    {SAMPLE_CSV}
                  </pre>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  onClick={downloadSample}>
                  <Download className="h-3.5 w-3.5 text-teal-600" /> Download
                  sample CSV
                </Button>
              </div>
            </Card>
            <Card className="card-hover overflow-hidden">
              <div className="h-1.5 w-full bg-rainbow-gradient" aria-hidden />
              <div className="p-5">
                <h2 className="font-display font-bold text-slate-900">
                  What happens next
                </h2>
                <ol className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
                  {[
                    'Each valid row becomes a student account with a generated temporary password.',
                    'Rows with problems are reported here - valid rows still import.',
                    'Copy the credentials, share them securely, then enroll students in courses.',
                  ].map((step, i) => (
                    <li key={step} className="flex gap-3">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white shadow-card transition ${GRADS[i % GRADS.length]}`}>
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </Card>
          </div>
        </div>
      </FadeIn>
    </Shell>
  );
}
