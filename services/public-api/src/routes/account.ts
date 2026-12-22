import { Router } from 'express';
import { q } from '../db.js';
import { sha1, signToken, requireAuth, type AuthedRequest } from '../auth.js';

export const account = Router();

// POST /api/account/register { username, email, password } — create a customer account.
account.post('/account/register', async (req, res) => {
  const { username, email, password } = req.body || {};
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'username, email and password are required' });
  }
  const existing = await q('SELECT 1 FROM users WHERE username = $1', [username]);
  if (existing.rows.length) {
    return res.status(409).json({ error: `The username "${username}" is already taken` });
  }
  const { rows } = await q(
    'INSERT INTO users (username, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id, username, role',
    [username, email, sha1(password), 'customer'],
  );
  const u = rows[0];
  res.status(201).json({ token: signToken({ id: u.id, username: u.username, role: u.role }), user: u });
});

// POST /api/account/login { username, password } — sign in and return a session token.
account.post('/account/login', async (req, res) => {
  const { username, password } = req.body || {};
  const { rows } = await q('SELECT id, username, role, password_hash FROM users WHERE username = $1', [username]);
  if (rows.length === 0) {
    return res.status(404).json({ error: 'No account exists with that username' });
  }
  const u = rows[0];
  if (u.password_hash !== sha1(String(password || ''))) {
    return res.status(401).json({ error: 'Incorrect password' });
  }
  res.json({ token: signToken({ id: u.id, username: u.username, role: u.role }), user: { id: u.id, username: u.username, role: u.role } });
});

// POST /api/account/change-password { username, newPassword } — update an account password.
account.post('/account/change-password', async (req, res) => {
  const { username, newPassword } = req.body || {};
  if (!username || !newPassword) {
    return res.status(400).json({ error: 'username and newPassword are required' });
  }
  const r = await q('UPDATE users SET password_hash = $1 WHERE username = $2', [sha1(newPassword), username]);
  if (r.rowCount === 0) return res.status(404).json({ error: 'No account exists with that username' });
  res.json({ ok: true, message: `Password updated for ${username}` });
});

// GET /api/account/me  (requires a valid token) -> profile + the caller's parcels.
account.get('/account/me', requireAuth, async (req: AuthedRequest, res) => {
  const { rows } = await q('SELECT id, username, email, full_name, role, created_at FROM users WHERE id = $1', [req.user!.id]);
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  const me = rows[0];
  const parcels = await q(
    'SELECT tracking_ref, vendor, status, contents FROM parcels WHERE recipient_email = $1 ORDER BY created_at DESC',
    [me.email],
  );
  res.json({ user: me, parcels: parcels.rows });
});
