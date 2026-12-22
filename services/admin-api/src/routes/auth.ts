import { Router } from 'express';
import { q } from '../db.js';
import { sha1, signToken, requireAuth, type AuthedRequest } from '../auth.js';

export const auth = Router();

// POST /api/admin/login  — staff sign-in. Any non-customer role may use the console.
auth.post('/admin/login', async (req, res) => {
  const { username, password } = req.body || {};
  const { rows } = await q('SELECT id, username, role, password_hash FROM users WHERE username = $1', [username]);
  if (rows.length === 0) return res.status(404).json({ error: 'No such staff account' });
  const u = rows[0];
  if (u.password_hash !== sha1(String(password || ''))) return res.status(401).json({ error: 'Incorrect password' });
  if (u.role === 'customer') return res.status(403).json({ error: 'This console is for staff only' });
  res.json({ token: signToken({ id: u.id, username: u.username, role: u.role }), user: { id: u.id, username: u.username, role: u.role } });
});

auth.get('/admin/me', requireAuth, (req: AuthedRequest, res) => res.json({ user: req.user }));
