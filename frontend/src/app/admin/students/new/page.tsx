'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AtSign,
  Check,
  Copy,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Shell, PageHeader } from '@/components/layout';
import { useToast } from '@/components/toast';
import {
  Avatar,
  Breadcrumbs,
  Button,
  ButtonLink,
  Card,
  FadeIn,
  FormActions,
  FormSection,
  Input,
  PasswordInput,
} from '@/components/ui';
import {
  ConfettiBurst,
  Float,
  StudentsArt,
  SuccessArt,
} from '@/components/illustrations';

/* eslint-disable @typescript-eslint/no-explicit-any */

const EMPTY = {
  full_name: '',
  email: '',
  phone: '',
  username: '',
  password: '',
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function NewStudentPage() {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const set =
    (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((er) => ({ ...er, [key]: '' }));
    };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.full_name.trim())
      next.full_name = "Enter the student's full name.";
    if (!form.email.trim()) next.email = "Enter the student's email address.";
    else if (!EMAIL_RE.test(form.email.trim()))
      next.email = 'That does not look like a valid email address.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      const d: any = await api('/api/admin/students', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      if (d?.temporary_password) {
        setCreated(d);
        setCopied(false);
        toast.success(
          'Student created',
          `${form.full_name.trim()} can now sign in with the temporary password.`,
        );
      } else {
        toast.success(
          'Student created',
          `${form.full_name.trim()} has been added.`,
        );
        router.push('/admin/students');
      }
    } catch (err) {
      toast.error(
        'Could not create student',
        err instanceof Error ? err.message : 'Create failed',
      );
    }
    setSaving(false);
  }

  async function copyPassword() {
    if (!created?.temporary_password) return;
    try {
      await navigator.clipboard.writeText(created.temporary_password);
      setCopied(true);
      toast.success('Copied', 'Temporary password copied to your clipboard.');
    } catch {
      toast.info('Copy manually', 'Select the password text and copy it.');
    }
  }

  function createAnother() {
    setForm(EMPTY);
    setErrors({});
    setCreated(null);
  }

  return (
    <Shell admin>
      <Breadcrumbs
        items={[
          { label: 'Students', href: '/admin/students' },
          { label: 'New student' },
        ]}
      />
      <PageHeader
        eyebrow="People"
        title="New student"
        subtitle="Create a student account. Leave the password blank and a temporary one is generated for you to share."
        actions={
          <Float className="hidden md:block">
            <StudentsArt className="w-32" />
          </Float>
        }
      />

      {created?.temporary_password ? (
        <FadeIn>
          <Card className="relative mx-auto max-w-2xl overflow-hidden">
            <div className="h-1.5 w-full bg-rainbow-gradient" aria-hidden />
            <ConfettiBurst />
            <div className="bg-rainbow-soft px-6 pb-2 pt-8 text-center">
              <Float>
                <SuccessArt className="mx-auto w-44" />
              </Float>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                Student created
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
                Share this temporary password with{' '}
                {form.full_name.trim() || 'the student'} once, securely. It will
                not be shown again - they should change it after signing in.
              </p>
            </div>
            <div className="space-y-5 p-6">
              <div className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3 ring-1 ring-inset ring-line">
                <Avatar name={form.full_name || 'Student'} size={42} />
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-800">
                    {form.full_name}
                  </p>
                  <p className="truncate text-sm text-slate-500">
                    {form.email}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <code className="rounded-2xl bg-rainbow-gradient px-5 py-3.5 font-mono text-lg font-bold tracking-wide text-white shadow-lift">
                  {created.temporary_password}
                </code>
                <Button variant="secondary" onClick={copyPassword}>
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied ? 'Copied' : 'Copy password'}
                </Button>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 border-t border-slate-100 pt-5">
                <Button onClick={createAnother}>
                  <UserPlus className="h-4 w-4" /> Create another
                </Button>
                <ButtonLink href="/admin/students" variant="secondary">
                  Back to students
                </ButtonLink>
                <ButtonLink href="/admin/enrollments/new" variant="ghost">
                  Enroll in a course
                </ButtonLink>
              </div>
            </div>
          </Card>
        </FadeIn>
      ) : (
        <FadeIn>
          <form
            onSubmit={submit}
            noValidate
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-6">
              <div className="rounded-[26px] bg-teal-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Student details"
                  description="Who this account belongs to.">
                  <Input
                    label="Full name"
                    required
                    value={form.full_name}
                    onChange={set('full_name')}
                    error={errors.full_name || undefined}
                    placeholder="e.g. Priya Sharma"
                    icon={<User className="h-4 w-4" />}
                    autoComplete="off"
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Email"
                      required
                      type="email"
                      value={form.email}
                      onChange={set('email')}
                      error={errors.email || undefined}
                      placeholder="priya@example.com"
                      icon={<Mail className="h-4 w-4" />}
                      autoComplete="off"
                      hint="Used to sign in."
                    />
                    <Input
                      label="Phone"
                      type="tel"
                      value={form.phone}
                      onChange={set('phone')}
                      placeholder="+91 98765 43210"
                      icon={<Phone className="h-4 w-4" />}
                      autoComplete="off"
                    />
                  </div>
                  <Input
                    label="Username (optional)"
                    value={form.username}
                    onChange={set('username')}
                    placeholder="Leave blank to auto-generate"
                    icon={<AtSign className="h-4 w-4" />}
                    autoComplete="off"
                  />
                </FormSection>
              </div>

              <div className="rounded-[26px] bg-pink-gradient p-[1.5px] shadow-card">
                <FormSection
                  title="Sign-in password"
                  description="Set one yourself, or leave it blank for a generated temporary password.">
                  <PasswordInput
                    label="Password (optional)"
                    value={form.password}
                    onChange={set('password')}
                    placeholder="Leave blank to generate a temporary password"
                    hint="Passwords are hashed with bcrypt and never stored in plain text."
                    autoComplete="new-password"
                  />
                </FormSection>
              </div>

              <FormActions
                onCancel={() => router.push('/admin/students')}
                submitLabel="Create student"
                submitting={saving}
              />
            </div>

            <div className="space-y-4 lg:sticky lg:top-24">
              <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                Account preview
              </p>
              <Card className="card-hover overflow-hidden">
                <div className="h-1.5 w-full bg-rainbow-gradient" aria-hidden />
                <div className="p-5">
                  <div className="flex items-center gap-3.5">
                    <Avatar
                      name={form.full_name.trim() || 'New Student'}
                      size={52}
                      className="transition duration-300"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display font-bold text-slate-900">
                        {form.full_name.trim() || 'Student name'}
                      </p>
                      <p className="truncate text-sm text-slate-500">
                        {form.email.trim() || 'email@example.com'}
                      </p>
                      <p className="truncate text-[13px] font-medium text-slate-400">
                        @{form.username.trim() || 'auto-generated'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600">
                    <p className="flex items-start gap-2.5">
                      <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-pink-600" />
                      {form.password
                        ? 'Signs in with the password you set above.'
                        : 'A temporary password will be generated and shown once, right here.'}
                    </p>
                    <p className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                      After creating the account, enroll the student in a course
                      so they can start learning.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </form>
        </FadeIn>
      )}
    </Shell>
  );
}
