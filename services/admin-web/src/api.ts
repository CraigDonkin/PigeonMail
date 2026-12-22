export function getToken(): string | null { return localStorage.getItem('pm_admin_token'); }
export function setToken(t: string | null) { t ? localStorage.setItem('pm_admin_token', t) : localStorage.removeItem('pm_admin_token'); }
export function getUser(): any { try { return JSON.parse(localStorage.getItem('pm_admin_user') || 'null'); } catch { return null; } }
export function setUser(u: any) { u ? localStorage.setItem('pm_admin_user', JSON.stringify(u)) : localStorage.removeItem('pm_admin_user'); }

export async function api(path: string, opts: RequestInit = {}) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(opts.headers as any) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api${path}`, { ...opts, headers });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  return { ok: res.ok, status: res.status, data };
}
