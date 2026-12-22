import { Router } from 'express';
import { q } from '../db.js';
import { sha1, requireAuth, requireRole } from '../auth.js';

export const users = Router();

// GET /api/admin/users — staff directory (any authenticated role).
users.get('/admin/users', requireAuth, async (_req, res) => {
  const { rows } = await q("SELECT id, username, email, role, full_name, created_at FROM users WHERE role <> 'customer' ORDER BY id");
  res.json({ results: rows });
});

// POST /api/admin/users — create a staff account (admin only).
users.post('/admin/users', requireAuth, requireRole('admin'), async (req, res) => {
  const { username, email, password, role, full_name } = req.body || {};
  if (!username || !email || !password) return res.status(400).json({ error: 'username, email, password required' });
  try {
    const { rows } = await q(
      'INSERT INTO users (username, email, password_hash, role, full_name) VALUES ($1,$2,$3,$4,$5) RETURNING id, username, email, role',
      [username, email, sha1(password), role || 'viewer', full_name || null],
    );
    res.status(201).json({ ok: true, user: rows[0] });
  } catch (e: any) {
    res.status(409).json({ error: 'Could not create user', detail: String(e?.detail || e?.message || e) });
  }
});
