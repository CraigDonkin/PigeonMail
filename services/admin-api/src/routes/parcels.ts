import { Router } from 'express';
import { q } from '../db.js';
import { requireAuth } from '../auth.js';

export const parcels = Router();

// GET /api/admin/parcels — all tracking records (authenticated staff view).
parcels.get('/admin/parcels', requireAuth, async (_req, res) => {
  const { rows } = await q('SELECT * FROM parcels ORDER BY created_at DESC');
  res.json({ results: rows });
});

// PUT /api/admin/parcels/:id — edit a shipment (e.g. action an address-change request).
parcels.put('/admin/parcels/:id', requireAuth, async (req, res) => {
  const b = req.body || {};
  const { rows } = await q(
    `UPDATE parcels SET
       recipient_name = COALESCE($1, recipient_name),
       recipient_address = COALESCE($2, recipient_address),
       recipient_email = COALESCE($3, recipient_email),
       status = COALESCE($4, status),
       contents = COALESCE($5, contents)
     WHERE id = $6 RETURNING *`,
    [b.recipient_name ?? null, b.recipient_address ?? null, b.recipient_email ?? null, b.status ?? null, b.contents ?? null, req.params.id],
  );
  if (!rows.length) return res.status(404).json({ error: 'Parcel not found' });
  res.json({ ok: true, parcel: rows[0] });
});

// GET /api/reports/tracking — reporting feed for the ops dashboard.
parcels.get('/reports/tracking', async (_req, res) => {
  const { rows } = await q(
    'SELECT tracking_ref, vendor, sender_name, sender_address, recipient_name, recipient_address, recipient_email, contents, declared_value, status FROM parcels ORDER BY id',
  );
  res.json({ generated: new Date().toISOString(), count: rows.length, parcels: rows });
});
