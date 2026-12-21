'use client';
import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/** Event fired after the stored current user changes (e.g. avatar upload),
 *  so the header/sidebar refresh without a re-login. */
export const USER_UPDATED_EVENT = 'ol-user-updated';

export type CurrentUser = {
  id?: string;
  full_name: string;
  email: string;
  roles: string[];
  profile_image_url?: string | null;
  phone?: string | null;
  username?: string | null;
  created_at?: string | null;
  last_login_at?: string | null;
};

/** Stored avatar values are either absolute URLs (Supabase Storage) or
 *  backend-relative paths (local uploads) - resolve the latter. */
export function resolveAvatarUrl(src?: string | null): string | null {
  if (!src) return null;
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return `${API}${src.startsWith('/') ? '' : '/'}${src}`;
}

/** Persist an updated current-user payload and notify the shell. */
export function storeCurrentUser(user: CurrentUser) {
  try {
    localStorage.setItem('ol_user', JSON.stringify(user));
  } catch {
    /* storage unavailable - the event below still refreshes this tab */
  }
  window.dispatchEvent(
    new CustomEvent<CurrentUser>(USER_UPDATED_EVENT, { detail: user }),
  );
}

const HUES = [
  'from-violet-500 to-indigo-600',
  'from-sky-500 to-blue-600',
  'from-fuchsia-500 to-purple-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
];

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

/**
 * The one avatar used everywhere a user appears: their uploaded photo when
 * they have one, otherwise coloured initials. A broken/expired photo URL
 * falls back to initials instead of a broken-image icon.
 */
export function UserAvatar({
  name,
  src,
  size = 40,
  className = '',
}: {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
}) {
  const url = resolveAvatarUrl(src);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const failed = !!url && failedUrl === url;

  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;

  if (url && !failed) {
    return (
      // User-uploaded photo from the API/Supabase; next/image remote
      // patterns can't cover arbitrary avatar hosts.
      <img
        src={url}
        alt=""
        width={size}
        height={size}
        onError={() => setFailedUrl(url)}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-full object-cover ring-2 ring-white/20 ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.38) }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-extrabold text-white ring-2 ring-white/20 ${HUES[h % HUES.length]} ${className}`}>
      {initialsOf(name) || '?'}
    </span>
  );
}
