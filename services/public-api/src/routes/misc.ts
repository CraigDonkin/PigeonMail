import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { q } from '../db.js';

export const misc = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(__dirname, '../../documents');

// POST /api/contact — store a customer contact/feedback submission for staff to review.
misc.post('/contact', async (req, res) => {
  const { name, email, trackingRef, kind, subject, message } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'name, email, subject and message are required' });
  }
  await q(
    'INSERT INTO feedback (name, email, tracking_ref, kind, subject, message) VALUES ($1,$2,$3,$4,$5,$6)',
    [name, email, trackingRef || null, kind || 'other', subject, message],
  );
  res.status(201).json({ ok: true, message: 'Thanks — our team will be in touch.' });
});

// GET /api/search?q=...  Marketing site search: returns matching help articles and
// echoes the query back for display.
const ARTICLES = [
  { title: 'Tracking your parcel', body: 'Enter your PigeonMail reference on the Track page.' },
  { title: 'Delivery times', body: 'Standard delivery is 2-3 working days.' },
  { title: 'Missing or delayed parcels', body: 'Use the Contact form to report a delay.' },
  { title: 'Change a delivery address', body: 'Submit an address-change request via Contact.' },
  { title: 'International shipping', body: 'We ship to 40+ countries with PigeonExpress.' },
];
misc.get('/search', (req, res) => {
  const query = String(req.query.q || '');
  const needle = query.toLowerCase();
  const results = ARTICLES.filter(
    (a) => a.title.toLowerCase().includes(needle) || a.body.toLowerCase().includes(needle),
  );
  res.json({ query, results });
});

// GET /api/documents?file=NAME  Download a shipping label / proof-of-delivery document
// by filename from the documents directory.
misc.get('/documents', (req, res) => {
  const file = String(req.query.file || '');
  if (!file) return res.status(400).json({ error: 'file query parameter is required' });
  const target = path.join(DOCS_DIR, file);
  fs.readFile(target, (err, data) => {
    if (err) return res.status(404).json({ error: 'Document not found', path: file });
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(file)}"`);
    res.send(data);
  });
});

// POST /api/subscribe { ref, email } -> email updates for a parcel.
misc.post('/subscribe', async (req, res) => {
  const { ref, email } = req.body || {};
  if (!ref || !email) return res.status(400).json({ error: 'ref and email are required' });
  const p = await q('SELECT id FROM parcels WHERE tracking_ref = $1', [String(ref).toUpperCase()]);
  if (!p.rows.length) return res.status(404).json({ error: 'Tracking reference not found' });
  await q('INSERT INTO subscriptions (parcel_id, email) VALUES ($1,$2)', [p.rows[0].id, email]);
  res.status(201).json({ ok: true, message: `You'll get updates at ${email}` });
});
