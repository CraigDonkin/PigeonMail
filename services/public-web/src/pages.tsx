import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, setToken, getToken } from './api';

/* ------------------------------------------------------------------ Home */
export function Home() {
  const nav = useNavigate();
  const [ref, setRef] = useState('');
  return (
    <>
      <div className="hero">
        <h1>Your parcel, in flight.</h1>
        <p>PigeonMail moves 2 million parcels a week across 40 countries. Fast, tracked, reliable-ish.</p>
      </div>
      <div className="card">
        <h2>Track a parcel</h2>
        <form onSubmit={(e) => { e.preventDefault(); if (ref) nav(`/track?ref=${encodeURIComponent(ref.trim())}`); }}>
          <label>Tracking reference</label>
          <div className="row">
            <input placeholder="e.g. PX00JIK80E" value={ref} onChange={(e) => setRef(e.target.value)} />
            <button style={{ flex: '0 0 140px' }}>Track</button>
          </div>
        </form>
      </div>
      <div className="row">
        <div className="card"><h2>For businesses</h2><p className="muted">Integrate with our vendor API to book collections and push shipments straight from your store.</p></div>
        <div className="card"><h2>For you</h2><p className="muted">Register to get email updates, reschedule deliveries and leave delivery instructions.</p></div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Track */
export function Track() {
  const [params] = useSearchParams();
  const [ref, setRef] = useState(params.get('ref') || '');
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState('');

  async function lookup(r: string) {
    setErr(''); setData(null);
    const res = await api(`/track/${encodeURIComponent(r.trim().toUpperCase())}`);
    if (res.ok) setData(res.data); else setErr(res.data?.error || 'Lookup failed');
  }
  useEffect(() => { if (params.get('ref')) lookup(params.get('ref')!); /* eslint-disable-next-line */ }, []);

  return (
    <>
      <div className="card">
        <h1>Track a parcel</h1>
        <form onSubmit={(e) => { e.preventDefault(); lookup(ref); }}>
          <div className="row">
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="PX00JIK80E" />
            <button style={{ flex: '0 0 140px' }}>Track</button>
          </div>
        </form>
        {err && <p className="err" style={{ marginTop: 12 }}>{err}</p>}
      </div>

      {data && (
        <div className="card">
          <h2>{data.trackingRef} <span className="badge">{data.status}</span></h2>
          <dl className="kv">
            <dt>Carrier</dt><dd>{data.vendor}</dd>
            <dt>Sender</dt><dd>{data.sender.name}<br /><span className="muted">{data.sender.address}</span></dd>
            <dt>Recipient</dt><dd>{data.recipient.name}<br /><span className="muted">{data.recipient.address}</span><br /><span className="muted">{data.recipient.email}</span></dd>
            <dt>Contents</dt><dd>{data.contents}</dd>
            <dt>Weight</dt><dd>{data.weightKg} kg</dd>
            <dt>Declared value</dt><dd>{data.declaredValue != null ? `£${data.declaredValue}` : '—'}</dd>
            <dt>Booked</dt><dd>{new Date(data.createdAt).toLocaleString()}</dd>
          </dl>
          {data.labelFile && (
            <p style={{ marginTop: 14 }}>
              <a href={`/api/documents?file=${encodeURIComponent(data.labelFile)}`} target="_blank" rel="noreferrer">Download shipping label (PDF)</a>
            </p>
          )}
          <h3 style={{ marginTop: 18 }}>History</h3>
          <table>
            <thead><tr><th>When</th><th>Status</th><th>Location</th><th>Note</th></tr></thead>
            <tbody>
              {data.events.map((e: any, i: number) => (
                <tr key={i}><td>{new Date(e.event_time).toLocaleString()}</td><td>{e.status}</td><td>{e.location}</td><td>{e.note || ''}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ Search */
export function Search() {
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(params.get('q') || '');
  const [results, setResults] = useState<any[]>([]);
  const q = params.get('q') || '';

  const sanitized = q.replace(/<script/g, '');

  useEffect(() => {
    if (q) api(`/search?q=${encodeURIComponent(q)}`).then((r) => setResults(r.data?.results || []));
  }, [q]);

  return (
    <div className="card">
      <h1>Help &amp; search</h1>
      <form onSubmit={(e) => { e.preventDefault(); setParams({ q: term }); }}>
        <div className="row">
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search help articles…" />
          <button style={{ flex: '0 0 140px' }}>Search</button>
        </div>
      </form>
      {q && (
        <p style={{ marginTop: 14 }} dangerouslySetInnerHTML={{ __html: `Showing results for <strong>${sanitized}</strong>` }} />
      )}
      <ul>
        {results.map((a, i) => (<li key={i}><strong>{a.title}</strong> — <span className="muted">{a.body}</span></li>))}
      </ul>
      {q && results.length === 0 && <p className="muted">No articles matched.</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ Contact */
export function Contact() {
  const [f, setF] = useState({ name: '', email: '', trackingRef: '', kind: 'delay', subject: '', message: '' });
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const set = (k: string, v: string) => setF({ ...f, [k]: v });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await api('/contact', { method: 'POST', body: JSON.stringify(f) });
    if (res.ok) { setMsg({ ok: res.data?.message || 'Thanks!' }); setF({ name: '', email: '', trackingRef: '', kind: 'delay', subject: '', message: '' }); }
    else setMsg({ err: res.data?.error || 'Submission failed' });
  }

  return (
    <div className="card">
      <h1>Contact us</h1>
      <p className="muted">Delivery delayed? Need to change an address or register interest? Send us a message and our team will review it.</p>
      <form onSubmit={submit}>
        <div className="row">
          <div><label>Your name</label><input value={f.name} onChange={(e) => set('name', e.target.value)} /></div>
          <div><label>Email</label><input value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
        </div>
        <div className="row">
          <div><label>Tracking reference (optional)</label><input value={f.trackingRef} onChange={(e) => set('trackingRef', e.target.value)} placeholder="PX00JIK80E" /></div>
          <div><label>Reason</label>
            <select value={f.kind} onChange={(e) => set('kind', e.target.value)}>
              <option value="delay">Delivery delayed</option>
              <option value="address-change">Change delivery address</option>
              <option value="complaint">Complaint</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <label>Subject</label>
        <input value={f.subject} onChange={(e) => set('subject', e.target.value)} />
        <label>Message</label>
        <textarea rows={5} value={f.message} onChange={(e) => set('message', e.target.value)} />
        <div style={{ marginTop: 14 }}><button>Send message</button></div>
        {msg.ok && <p className="ok" style={{ marginTop: 10 }}>{msg.ok}</p>}
        {msg.err && <p className="err" style={{ marginTop: 10 }}>{msg.err}</p>}
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ Register */
export function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', email: '', password: '' });
  const [err, setErr] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const res = await api('/account/register', { method: 'POST', body: JSON.stringify(f) });
    if (res.ok) { setToken(res.data.token); nav('/account'); } else setErr(res.data?.error || 'Registration failed');
  }
  return (
    <div className="card" style={{ maxWidth: 440 }}>
      <h1>Create an account</h1>
      <form onSubmit={submit}>
        <label>Username</label><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
        <label>Email</label><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <label>Password</label><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <div style={{ marginTop: 14 }}><button>Register</button></div>
        {err && <p className="err" style={{ marginTop: 10 }}>{err}</p>}
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ Login */
export function Login() {
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const res = await api('/account/login', { method: 'POST', body: JSON.stringify(f) });
    if (res.ok) { setToken(res.data.token); nav('/account'); } else setErr(res.data?.error || 'Login failed');
  }
  return (
    <div className="card" style={{ maxWidth: 440 }}>
      <h1>Log in</h1>
      <form onSubmit={submit}>
        <label>Username</label><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
        <label>Password</label><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <div style={{ marginTop: 14 }}><button>Log in</button></div>
        {err && <p className="err" style={{ marginTop: 10 }}>{err}</p>}
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ Account */
export function Account() {
  const nav = useNavigate();
  const [me, setMe] = useState<any>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!getToken()) { setErr('Please log in to view your account.'); return; }
    api('/account/me').then((r) => { if (r.ok) setMe(r.data); else setErr(r.data?.error || 'Could not load account'); });
  }, []);
  if (err) return <div className="card"><h1>My account</h1><p className="err">{err}</p></div>;
  if (!me) return <div className="card"><p className="muted">Loading…</p></div>;
  return (
    <div className="card">
      <h1>Welcome, {me.user.full_name || me.user.username}</h1>
      <dl className="kv">
        <dt>Username</dt><dd>{me.user.username}</dd>
        <dt>Email</dt><dd>{me.user.email}</dd>
        <dt>Role</dt><dd>{me.user.role}</dd>
      </dl>
      <h3 style={{ marginTop: 18 }}>Your parcels</h3>
      {me.parcels.length === 0 ? <p className="muted">No parcels linked to your email.</p> : (
        <table><thead><tr><th>Reference</th><th>Carrier</th><th>Status</th><th>Contents</th></tr></thead>
          <tbody>{me.parcels.map((p: any, i: number) => (<tr key={i}><td>{p.tracking_ref}</td><td>{p.vendor}</td><td>{p.status}</td><td>{p.contents}</td></tr>))}</tbody>
        </table>
      )}
      <div style={{ marginTop: 16 }}><button className="secondary" onClick={() => { setToken(null); nav('/login'); }}>Log out</button></div>
    </div>
  );
}
