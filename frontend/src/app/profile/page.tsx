'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  Camera,
  Check,
  ImagePlus,
  KeyRound,
  Mail,
  Move,
  Phone,
  ShieldCheck,
  Trash2,
  UserRound,
  ZoomIn,
} from 'lucide-react';
import { api, fmtDate, getToken, getUser, isAdmin } from '@/lib/api';
import { PageHeader, Shell } from '@/components/layout';
import { CurrentUser, storeCurrentUser, UserAvatar } from '@/components/avatar';
import { useToast } from '@/components/toast';
import { Badge, Button, Card, FadeIn, PasswordInput } from '@/components/ui';
import { Float, UploadArt } from '@/components/illustrations';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_SOURCE_BYTES = 5 * 1024 * 1024; // cropped to 512px before upload
const OUTPUT_PX = 512;

type Pending = { url: string; width: number; height: number; name: string };

export default function ProfilePage() {
  const toast = useToast();
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dropActive, setDropActive] = useState(false);
  const [box, setBox] = useState(300);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [fileError, setFileError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{
    px: number;
    py: number;
    ox: number;
    oy: number;
  } | null>(null);

  // Password change
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    // Session lives in localStorage; read it once on mount, then sync /me.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAdmin(isAdmin());
    const u = getUser() as CurrentUser | null;
    if (u) setUser(u);
    api('/api/auth/me')
      .then((d) => {
        const fresh = d as CurrentUser;
        setUser(fresh);
        storeCurrentUser(fresh);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setBox(el.clientWidth || 300);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pending]);

  useEffect(
    () => () => {
      if (pending) URL.revokeObjectURL(pending.url);
    },
    [pending],
  );

  const pickFile = useCallback((file: File | undefined) => {
    setFileError('');
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setFileError('Please choose a PNG, JPEG or WebP image.');
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setFileError('That image is over 5 MB. Please choose a smaller photo.');
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth < 200 || img.naturalHeight < 200) {
        URL.revokeObjectURL(url);
        setFileError(
          'That image is too small - please use a photo at least 200×200 pixels.',
        );
        return;
      }
      setPending({
        url,
        width: img.naturalWidth,
        height: img.naturalHeight,
        name: file.name,
      });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setFileError('That file could not be read as an image.');
    };
    img.src = url;
  }, []);

  // Cover-fit geometry for the square crop box.
  const cover = pending ? box / Math.min(pending.width, pending.height) : 1;
  const dispW = pending ? pending.width * cover * zoom : box;
  const dispH = pending ? pending.height * cover * zoom : box;
  const maxOx = Math.max(0, (dispW - box) / 2);
  const maxOy = Math.max(0, (dispH - box) / 2);
  const ox = Math.min(maxOx, Math.max(-maxOx, offset.x));
  const oy = Math.min(maxOy, Math.max(-maxOy, offset.y));

  async function croppedBlob(): Promise<Blob> {
    if (!pending) throw new Error('No photo selected');
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () =>
        reject(new Error('Could not read the selected photo'));
      img.src = pending.url;
    });
    const factor = pending.width / dispW; // display px -> source px
    const sx = ((dispW - box) / 2 - ox) * factor;
    const sy = ((dispH - box) / 2 - oy) * factor;
    const sSize = box * factor;
    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_PX;
    canvas.height = OUTPUT_PX;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available in this browser');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, OUTPUT_PX, OUTPUT_PX);
    ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, OUTPUT_PX, OUTPUT_PX);
    return new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) =>
          b ? resolve(b) : reject(new Error('Could not prepare the photo')),
        'image/jpeg',
        0.9,
      ),
    );
  }

  async function saveAvatar() {
    if (!pending || saving) return;
    setSaving(true);
    setFileError('');
    try {
      const blob = await croppedBlob();
      const form = new FormData();
      form.append('file', blob, 'avatar.jpg');
      const r = await fetch(`${API}/api/auth/me/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: form,
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok)
        throw new Error(j.detail?.message || `Upload failed (${r.status})`);
      const fresh = j.data as CurrentUser;
      setUser(fresh);
      storeCurrentUser(fresh); // header + sidebar update immediately, no re-login
      setPending(null);
      toast.success(
        'Profile photo updated',
        'Your new photo now appears across Orynez Learn.',
      );
    } catch (e) {
      setFileError(
        e instanceof Error ? e.message : 'Upload failed. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeAvatar() {
    if (removing) return;
    setRemoving(true);
    try {
      const fresh = (await api('/api/auth/me/avatar', {
        method: 'DELETE',
      })) as CurrentUser;
      setUser(fresh);
      storeCurrentUser(fresh);
      toast.success(
        'Profile photo removed',
        'Your initials will be shown instead.',
      );
    } catch (e) {
      toast.error(
        'Could not remove photo',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setRemoving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError('');
    if (newPw.length < 10 || !/[A-Za-z]/.test(newPw) || !/[0-9]/.test(newPw)) {
      setPwError(
        'New password must be at least 10 characters with letters and numbers.',
      );
      return;
    }
    if (newPw !== confirmPw) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    setPwBusy(true);
    try {
      await api('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPw,
          new_password: newPw,
        }),
      });
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      toast.success(
        'Password changed',
        'Use your new password the next time you sign in.',
      );
    } catch (err) {
      setPwError(
        err instanceof Error ? err.message : 'Could not change password.',
      );
    } finally {
      setPwBusy(false);
    }
  }

  if (admin === null || !user) {
    return (
      <div className="bg-portal flex min-h-screen items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">
          Loading your profile…
        </p>
      </div>
    );
  }

  const roleLabel = admin ? 'Administrator' : 'Student';

  return (
    <Shell admin={admin}>
      <PageHeader
        eyebrow="Account"
        title="My profile"
        subtitle="Your photo and account details, used across Orynez Learn."
      />

      {/* Identity header */}
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl bg-rainbow-gradient text-white shadow-glow">
          <div
            className="bg-dotgrid pointer-events-none absolute inset-0 opacity-30"
            aria-hidden
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/15 blur-3xl"
          />
          <div className="relative flex flex-wrap items-center gap-5 p-5 md:p-7">
            <span className="relative shrink-0">
              <UserAvatar
                name={user.full_name}
                src={pending ? pending.url : user.profile_image_url}
                size={96}
                className="!ring-4 !ring-white/40 shadow-lift"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Change profile photo"
                className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-white text-brand-700 shadow-lift ring-1 ring-brand-100 transition hover:scale-105 hover:text-brand-600">
                <Camera className="h-4.5 w-4.5" />
              </button>
            </span>
            <div className="min-w-0 flex-1 basis-64">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-2xl font-extrabold leading-tight md:text-3xl">
                  {user.full_name}
                </h2>
                <Badge tone={admin ? 'violet' : 'teal'} dot>
                  {roleLabel}
                </Badge>
                {pending && <Badge tone="amber">Preview - not saved yet</Badge>}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-medium text-white/85">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-4 w-4" /> {user.email}
                </span>
                {user.username && <span>@{user.username}</span>}
                {user.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-4 w-4" /> {user.phone}
                  </span>
                )}
                {user.created_at && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" /> Joined{' '}
                    {fmtDate(user.created_at)}
                  </span>
                )}
              </div>
            </div>
            <Float className="hidden shrink-0 xl:block">
              <UploadArt className="w-36 rounded-2xl bg-white/90 p-2 shadow-lift" />
            </Float>
          </div>
        </div>
      </FadeIn>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
        {/* ---------- Avatar upload ---------- */}
        <FadeIn delay={0.06}>
          <Card className="p-5 md:p-6">
            <div className="flex items-start gap-3.5">
              <span className="bg-violet-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-glow">
                <ImagePlus className="h-5.5 w-5.5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  Profile photo
                </h3>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-500">
                  Shown in the header, sidebar and admin lists wherever you
                  appear. PNG, JPEG or WebP, up to 5 MB - we crop it square for
                  you.
                </p>
              </div>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              aria-label="Choose a profile photo"
              onChange={(e) => {
                pickFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            {!pending ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropActive(true);
                }}
                onDragLeave={() => setDropActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropActive(false);
                  pickFile(e.dataTransfer.files?.[0]);
                }}
                className={`mt-5 flex w-full flex-col items-center gap-2 rounded-3xl border-2 border-dashed px-4 py-9 text-center transition ${
                  dropActive
                    ? 'border-brand-400 bg-brand-50'
                    : 'border-brand-200 bg-brand-50/50 hover:border-brand-300 hover:bg-brand-50'
                }`}>
                <UserAvatar
                  name={user.full_name}
                  src={user.profile_image_url}
                  size={72}
                  className="shadow-lift"
                />
                <span className="mt-1 text-[15px] font-extrabold text-slate-900">
                  {user.profile_image_url
                    ? 'Change your photo'
                    : 'Add your photo'}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  Drag &amp; drop an image here, or click to browse
                </span>
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-700 ring-1 ring-brand-100">
                  <Camera className="h-3.5 w-3.5" /> Choose photo
                </span>
              </button>
            ) : (
              <div className="mt-5">
                <div className="flex flex-wrap items-start gap-5">
                  <div
                    ref={boxRef}
                    role="img"
                    aria-label="Crop preview - drag to reposition"
                    onPointerDown={(e) => {
                      (e.target as HTMLElement).setPointerCapture(e.pointerId);
                      dragStart.current = {
                        px: e.clientX,
                        py: e.clientY,
                        ox,
                        oy,
                      };
                      setDragging(true);
                    }}
                    onPointerMove={(e) => {
                      if (!dragStart.current) return;
                      setOffset({
                        x:
                          dragStart.current.ox +
                          (e.clientX - dragStart.current.px),
                        y:
                          dragStart.current.oy +
                          (e.clientY - dragStart.current.py),
                      });
                    }}
                    onPointerUp={() => {
                      dragStart.current = null;
                      setDragging(false);
                    }}
                    className={`relative aspect-square w-full max-w-[280px] shrink-0 touch-none select-none overflow-hidden rounded-3xl bg-slate-100 ring-1 ring-line ${
                      dragging ? 'cursor-grabbing' : 'cursor-grab'
                    }`}>
                    {/* Local object-URL crop preview */}
                    <img
                      src={pending.url}
                      alt=""
                      draggable={false}
                      style={{
                        width: dispW,
                        height: dispH,
                        left: (box - dispW) / 2 + ox,
                        top: (box - dispH) / 2 + oy,
                      }}
                      className="pointer-events-none absolute max-w-none"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-black/10"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute left-1/2 top-1/2 aspect-square h-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-white/80 shadow-[0_0_0_999px_rgba(15,23,42,0.18)]"
                    />
                  </div>
                  <div className="min-w-0 flex-1 basis-52">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {pending.name}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {pending.width}×{pending.height} · saved as a 512×512
                      photo
                    </p>
                    <label className="mt-4 flex items-center gap-2.5 text-sm font-bold text-slate-700">
                      <ZoomIn className="h-4.5 w-4.5 shrink-0 text-brand-600" />
                      Zoom
                      <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.01}
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                        aria-label="Zoom photo"
                        className="w-full accent-violet-600"
                      />
                    </label>
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Move className="h-3.5 w-3.5" /> Drag the photo to
                      reposition it in the circle.
                    </p>
                    <div className="mt-4 flex items-center gap-3">
                      <UserAvatar
                        name={user.full_name}
                        src={pending.url}
                        size={44}
                      />
                      <UserAvatar
                        name={user.full_name}
                        src={pending.url}
                        size={32}
                      />
                      <span className="text-xs font-medium leading-snug text-slate-500">
                        How it will look in lists and the header
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Button onClick={saveAvatar} loading={saving} size="lg">
                    {!saving && <Check className="h-4.5 w-4.5" />}
                    {saving ? 'Saving photo…' : 'Save photo'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    disabled={saving}
                    onClick={() => fileRef.current?.click()}>
                    Choose a different photo
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    disabled={saving}
                    onClick={() => setPending(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {fileError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-500" />
                <span>{fileError}</span>
              </div>
            )}

            {user.profile_image_url && !pending && (
              <button
                type="button"
                onClick={removeAvatar}
                disabled={removing}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50">
                <Trash2 className="h-4 w-4" />
                {removing ? 'Removing…' : 'Remove current photo'}
              </button>
            )}
          </Card>
        </FadeIn>

        {/* ---------- Account + password ---------- */}
        <div className="space-y-5">
          <FadeIn delay={0.12}>
            <Card className="p-5 md:p-6">
              <div className="flex items-start gap-3.5">
                <span className="bg-blue-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-card">
                  <UserRound className="h-5.5 w-5.5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900">
                    Account details
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Managed by your administrator.
                  </p>
                </div>
              </div>
              <dl className="mt-4 divide-y divide-line text-sm">
                {[
                  ['Full name', user.full_name],
                  ['Email', user.email],
                  ['Username', user.username ? `@${user.username}` : '-'],
                  ['Phone', user.phone || '-'],
                  ['Role', roleLabel],
                  [
                    'Last sign-in',
                    user.last_login_at ? fmtDate(user.last_login_at) : '-',
                  ],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-semibold text-slate-500">{k}</dt>
                    <dd className="min-w-0 truncate font-bold text-slate-800">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                Need a name or email change? Ask your administrator.
              </p>
            </Card>
          </FadeIn>

          <FadeIn delay={0.18}>
            <Card className="p-5 md:p-6">
              <div className="flex items-start gap-3.5">
                <span className="bg-orange-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-card">
                  <KeyRound className="h-5.5 w-5.5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900">
                    Change password
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-500">
                    At least 10 characters, with letters and numbers.
                  </p>
                </div>
              </div>
              <form
                onSubmit={changePassword}
                noValidate
                className="mt-4 space-y-3.5">
                <PasswordInput
                  label="Current password"
                  autoComplete="current-password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  required
                />
                <PasswordInput
                  label="New password"
                  autoComplete="new-password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  required
                />
                <PasswordInput
                  label="Confirm new password"
                  autoComplete="new-password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  required
                />
                {pwError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-500" />
                    <span>{pwError}</span>
                  </div>
                )}
                <Button
                  type="submit"
                  loading={pwBusy}
                  disabled={!currentPw || !newPw || !confirmPw}>
                  {!pwBusy && <ShieldCheck className="h-4.5 w-4.5" />}
                  {pwBusy ? 'Changing…' : 'Change password'}
                </Button>
              </form>
            </Card>
          </FadeIn>
        </div>
      </div>
    </Shell>
  );
}
