// Tiny fetch wrapper. Token is kept in localStorage (fine for a training app).
export function getToken(): string | null {
  return localStorage.getItem('pm_token');
}
export function setToken(t: string | null) {
  if (t) localStorage.setItem('pm_token', t);
  else localStorage.removeItem('pm_token');
}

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
