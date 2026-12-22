import { Router } from 'express';
import { pool, q } from '../db.js';
import { requireAuth } from '../auth.js';

export const feedback = Router();

// GET /api/admin/feedback?search=&status= — list / search contact submissions.
feedback.get('/admin/feedback', requireAuth, async (req, res) => {
  const search = String(req.query.search ?? '');
  const status = String(req.query.status ?? '');
  let where = '1=1';
  if (search) where += ` AND (subject ILIKE '%${search}%' OR message ILIKE '%${search}%' OR name ILIKE '%${search}%')`;
  if (status) where += ` AND status = '${status}'`;
  const sql = `SELECT id, name, email, tracking_ref, kind, subject, status, created_at
               FROM feedback WHERE ${where} ORDER BY created_at DESC`;
  try {
    const { rows } = await pool.query(sql);
    res.json({ results: rows });
  } catch {
    res.json({ results: [] });
  }
});

// GET /api/admin/feedback/:id — return a single submission.
feedback.get('/admin/feedback/:id', requireAuth, async (req, res) => {
  const { rows } = await q('SELECT * FROM feedback WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// PATCH /api/admin/feedback/:id — update a submission's status (triage).
feedback.patch('/admin/feedback/:id', requireAuth, async (req, res) => {
  const status = String(req.body?.status || 'new');
  await q('UPDATE feedback SET status = $1 WHERE id = $2', [status, req.params.id]);
  res.json({ ok: true });
});

// DELETE /api/admin/feedback/:id — delete a submission.
feedback.delete('/admin/feedback/:id', requireAuth, async (req, res) => {
  const r = await q('DELETE FROM feedback WHERE id = $1', [req.params.id]);
  res.json({ ok: true, deleted: r.rowCount });
});

// GET /api/admin/feedback.csv — export all submissions as CSV.
feedback.get('/admin/feedback.csv', requireAuth, async (_req, res) => {
  const cols = ['id', 'name', 'email', 'tracking_ref', 'kind', 'subject', 'message', 'status', 'created_at'];
  const { rows } = await q(`SELECT ${cols.join(',')} FROM feedback ORDER BY id`);
  const cell = (v: any) => `"${(v == null ? '' : String(v)).replace(/"/g, '""')}"`;
  const lines = [cols.join(',')];
  for (const r of rows) lines.push(cols.map((c) => cell(r[c])).join(','));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="pigeonmail-feedback.csv"');
  res.send(lines.join('\r\n'));
});
