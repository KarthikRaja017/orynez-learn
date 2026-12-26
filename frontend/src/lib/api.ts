const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("ol_access");
}
export function getUser(): { full_name: string; email: string; roles: string[] } | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem("ol_user") || "null"); } catch { return null; }
}
export function isAdmin(): boolean {
  const u = getUser();
  return !!u && (u.roles.includes("SUPER_ADMIN") || u.roles.includes("ADMIN"));
}

async function refreshToken(): Promise<boolean> {
  const rt = localStorage.getItem("ol_refresh");
  if (!rt) return false;
  const r = await fetch(`${API}/api/auth/refresh`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: rt }),
  });
  if (!r.ok) return false;
  const j = await r.json();
  localStorage.setItem("ol_access", j.data.access_token);
  localStorage.setItem("ol_refresh", j.data.refresh_token);
  if (j.data.user) localStorage.setItem("ol_user", JSON.stringify(j.data.user));
  return true;
}

function expireSession(): never {
  localStorage.removeItem("ol_access");
  localStorage.removeItem("ol_refresh");
  localStorage.removeItem("ol_user");
  if (typeof window !== "undefined") window.location.href = "/login";
  throw new Error("Session expired");
}

export async function api(path: string, opts: RequestInit = {}, retry = true): Promise<unknown> {
  const headers: Record<string, string> = { ...(opts.headers as Record<string, string>) };
  if (opts.body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const r = await fetch(`${API}${path}`, { ...opts, headers });
  if (r.status === 401 && retry && getToken()) {
    if (await refreshToken()) return api(path, opts, false);
    expireSession();
  }
  const text = await r.text();
  let j: { success?: boolean; data?: unknown; detail?: { message?: string } } = {};
  try { j = JSON.parse(text); } catch { /* non-JSON (exports) */ }
  if (!r.ok) throw new Error(j.detail?.message || `Request failed (${r.status})`);
  return j.data ?? j;
}

export async function apiUpload(path: string, form: FormData, retry = true): Promise<unknown> {
  const token = getToken();
  const r = await fetch(`${API}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (r.status === 401 && retry && token) {
    if (await refreshToken()) return apiUpload(path, form, false);
    expireSession();
  }
  const j = await r.json().catch(() => ({})) as { data?: unknown; detail?: { message?: string } };
  if (!r.ok) throw new Error(j.detail?.message || `Upload failed (${r.status})`);
  return j.data ?? j;
}

export async function apiBlob(path: string, retry = true): Promise<Blob> {
  const token = getToken();
  const r = await fetch(`${API}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (r.status === 401 && retry && token) {
    if (await refreshToken()) return apiBlob(path, false);
    expireSession();
  }
  if (!r.ok) throw new Error(`Export failed (${r.status})`);
  return r.blob();
}

export async function login(email: string, password: string) {
  const r = await fetch(`${API}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.detail?.message || "Login failed");
  localStorage.setItem("ol_access", j.data.access_token);
  localStorage.setItem("ol_refresh", j.data.refresh_token);
  localStorage.setItem("ol_user", JSON.stringify(j.data.user));
  return j.data.user as { roles: string[] };
}

export function logout() {
  const rt = localStorage.getItem("ol_refresh");
  const at = localStorage.getItem("ol_access");
  if (rt) {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (at) headers["Authorization"] = `Bearer ${at}`;
    fetch(`${API}/api/auth/logout`, {
      method: "POST",
      headers,
      body: JSON.stringify({ refresh_token: rt }),
    }).catch(() => undefined);
  }
  localStorage.removeItem("ol_access"); localStorage.removeItem("ol_refresh"); localStorage.removeItem("ol_user");
  window.location.href = "/login";
}

export function fmtDuration(sec: number): string {
  if (!sec) return "-";
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}
export function fmtDate(d: string | null | undefined): string {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
