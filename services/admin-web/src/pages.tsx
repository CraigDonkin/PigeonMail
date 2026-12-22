import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, getToken, getUser, setToken, setUser } from './api';

/* ------------------------------------------------------------------ Login */
export function Login() {
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const res = await api('/admin/login', { method: 'POST', body: JSON.stringify(f) });
    if (res.ok) { setToken(res.data.token); setUser(res.data.user); nav('/'); }
    else setErr(res.data?.error || 'Login failed');
  }
  return (
    <main>
      <div className="card" style={{ maxWidth: 420, margin: '60px auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 8 }}><img src="/logo.svg" width={48} height={48} alt="PigeonMail" /></div>
        <h1>Staff sign-in</h1>
        <p className="muted">PigeonMail internal console. Authorized staff only.</p>
        <form onSubmit={submit}>
          <label>Username</label><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
          <label>Password</label><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          <div style={{ marginTop: 14 }}><button>Sign in</button></div>
          {err && <p className="err" style={{ marginTop: 10 }}>{err}</p>}
        </form>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ Dashboard */
export function Dashboard() {
  const [c, setC] = useState<{ fb?: number; parcels?: number }>({});
  useEffect(() => {
    api('/admin/feedback').then((r) => setC((p) => ({ ...p, fb: r.data?.results?.length })));
    api('/admin/parcels').then((r) => setC((p) => ({ ...p, parcels: r.data?.results?.length })));
  }, []);
  return (
    <>
      <h1>Operations dashboard</h1>
      <div className="row">
        <div className="card"><h2>{c.fb ?? '—'}</h2><p className="muted">Contact submissions</p><Link to="/feedback">Review →</Link></div>
        <div className="card"><h2>{c.parcels ?? '—'}</h2><p className="muted">Tracked parcels</p><Link to="/parcels">Open →</Link></div>
        <div className="card"><h2>Tools</h2><p className="muted">Depot diagnostics & exports</p><Link to="/tools">Open →</Link></div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Feedback list */
export function Feedback() {
  const user = getUser();
  const [rows, setRows] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const canWrite = user?.role === 'admin' || user?.role === 'editor';

  function load() { api(`/admin/feedback?search=${encodeURIComponent(search)}`).then((r) => setRows(r.data?.results || [])); }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  async function del(id: number) { await api(`/admin/feedback/${id}`, { method: 'DELETE' }); load(); }

  return (
    <>
      <h1>Contact submissions</h1>
      <div className="card">
        <form onSubmit={(e) => { e.preventDefault(); load(); }}>
          <div className="row">
            <input placeholder="Search subject / message / name…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button style={{ flex: '0 0 120px' }}>Search</button>
          </div>
        </form>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>#</th><th>From</th><th>Reason</th><th>Subject</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.name}<br /><span className="muted">{r.email}</span></td>
                <td><span className="pill">{r.kind}</span></td>
                <td><Link to={`/feedback/${r.id}`}>{r.subject}</Link></td>
                <td>{r.status}</td>
                <td>{/* Delete is only shown to admin/editor — but the API doesn't enforce it. */}
                  {canWrite && <button className="danger" onClick={() => del(r.id)}>Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="muted">No submissions.</p>}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Feedback detail */
export function FeedbackDetail() {
  const { id } = useParams();
  const [fb, setFb] = useState<any>(null);
  useEffect(() => { api(`/admin/feedback/${id}`).then((r) => setFb(r.data)); }, [id]);
  if (!fb) return <p className="muted">Loading…</p>;
  if (fb.error) return <p className="err">{fb.error}</p>;
  return (
    <div className="card">
      <p><Link to="/feedback">← Back</Link></p>
      <h1 dangerouslySetInnerHTML={{ __html: fb.subject }} />
      <dl className="kv">
        <dt>From</dt><dd dangerouslySetInnerHTML={{ __html: `${fb.name} &lt;${fb.email}&gt;` }} />
        <dt>Reason</dt><dd>{fb.kind}</dd>
        <dt>Tracking</dt><dd>{fb.tracking_ref || '—'}</dd>
        <dt>Received</dt><dd>{new Date(fb.created_at).toLocaleString()}</dd>
      </dl>
      <h3>Message</h3>
      <div dangerouslySetInnerHTML={{ __html: fb.message }} />
    </div>
  );
}

/* ------------------------------------------------------------------ Parcels */
export function Parcels() {
  const [rows, setRows] = useState<any[]>([]);
  const [edit, setEdit] = useState<any>(null);
  function load() { api('/admin/parcels').then((r) => setRows(r.data?.results || [])); }
  useEffect(() => { load(); }, []);
  async function save() {
    await api(`/admin/parcels/${edit.id}`, { method: 'PUT', body: JSON.stringify(edit) });
    setEdit(null); load();
  }
  return (
    <>
      <h1>Tracked parcels</h1>
      <div className="card">
        <table>
          <thead><tr><th>Ref</th><th>Recipient</th><th>Address</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.tracking_ref}</td><td>{r.recipient_name}</td>
                <td className="muted">{r.recipient_address}</td><td>{r.status}</td>
                <td><button className="ghost" onClick={() => setEdit({ id: r.id, recipient_name: r.recipient_name, recipient_address: r.recipient_address, status: r.status })}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <div className="card">
          <h2>Edit {rows.find((r) => r.id === edit.id)?.tracking_ref}</h2>
          <label>Recipient name</label><input value={edit.recipient_name} onChange={(e) => setEdit({ ...edit, recipient_name: e.target.value })} />
          <label>Recipient address</label><input value={edit.recipient_address} onChange={(e) => setEdit({ ...edit, recipient_address: e.target.value })} />
          <label>Status</label><input value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })} />
          <div style={{ marginTop: 12 }}><button onClick={save}>Save</button> <button className="ghost" onClick={() => setEdit(null)}>Cancel</button></div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ Users / staff */
export function Users() {
  const user = getUser();
  const [rows, setRows] = useState<any[]>([]);
  const [f, setF] = useState({ username: '', email: '', password: '', role: 'viewer', full_name: '' });
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  function load() { api('/admin/users').then((r) => setRows(r.data?.results || [])); }
  useEffect(() => { load(); }, []);
  async function create(e: React.FormEvent) {
    e.preventDefault(); setMsg({});
    const res = await api('/admin/users', { method: 'POST', body: JSON.stringify(f) });
    if (res.ok) { setMsg({ ok: `Created ${res.data.user.username}` }); load(); }
    else setMsg({ err: res.data?.error || 'Failed' });
  }
  return (
    <>
      <h1>Staff accounts</h1>
      <div className="card">
        <table>
          <thead><tr><th>#</th><th>Username</th><th>Email</th><th>Role</th></tr></thead>
          <tbody>{rows.map((r) => (<tr key={r.id}><td>{r.id}</td><td>{r.username}</td><td>{r.email}</td><td><span className="pill">{r.role}</span></td></tr>))}</tbody>
        </table>
      </div>
      <div className="card">
        <h2>Create staff account</h2>
        {user?.role !== 'admin' && <p className="muted">Only admins may create accounts (the API enforces this one).</p>}
        <form onSubmit={create}>
          <div className="row">
            <div><label>Username</label><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></div>
            <div><label>Email</label><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          </div>
          <div className="row">
            <div><label>Password</label><input value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
            <div><label>Role</label>
              <select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
                <option value="viewer">viewer</option><option value="editor">editor</option><option value="admin">admin</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: 12 }}><button>Create</button></div>
          {msg.ok && <p className="ok">{msg.ok}</p>}
          {msg.err && <p className="err">{msg.err}</p>}
        </form>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Tools */
export function Tools() {
  const [host, setHost] = useState('127.0.0.1');
  const [out, setOut] = useState<any>(null);
  async function run() { const r = await api('/admin/tools/ping', { method: 'POST', body: JSON.stringify({ host }) }); setOut(r.data); }
  return (
    <>
      <h1>Depot diagnostics</h1>
      <div className="card">
        <p className="muted">Check connectivity to a depot host or IP.</p>
        <div className="row">
          <input value={host} onChange={(e) => setHost(e.target.value)} />
          <button style={{ flex: '0 0 120px' }} onClick={run}>Ping</button>
        </div>
        {out && (<><p className="muted" style={{ marginTop: 12 }}>$ {out.command}</p><pre>{out.stdout}{out.stderr}</pre></>)}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Reports (CSV + PDF) */
export function Reports() {
  const [logoUrl, setLogoUrl] = useState('');
  const [status, setStatus] = useState('');

  async function downloadCsv() {
    const res = await fetch('/api/admin/feedback.csv', { headers: { Authorization: `Bearer ${getToken()}` } });
    const blob = await res.blob();
    triggerDownload(blob, 'pigeonmail-feedback.csv');
  }
  async function downloadPdf() {
    setStatus('Generating…');
    const res = await fetch('/api/admin/report.pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ title: 'PigeonMail — Feedback Report', logoUrl }),
    });
    const blob = await res.blob();
    triggerDownload(blob, 'pigeonmail-report.pdf');
    setStatus('Done.');
  }
  function triggerDownload(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <h1>Exports</h1>
      <div className="card">
        <h2>Contact list (CSV)</h2>
        <p className="muted">Export all contact submissions for the team.</p>
        <button onClick={downloadCsv}>Download CSV</button>
      </div>
      <div className="card">
        <h2>Feedback report (PDF)</h2>
        <p className="muted">Optionally brand the report with a logo loaded from a URL.</p>
        <label>Logo / header asset URL (optional)</label>
        <input placeholder="https://cdn.pigeonmail.test/logo.png" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} />
        <div style={{ marginTop: 12 }}><button onClick={downloadPdf}>Generate PDF</button></div>
        {status && <p className="muted">{status}</p>}
      </div>
    </>
  );
}
