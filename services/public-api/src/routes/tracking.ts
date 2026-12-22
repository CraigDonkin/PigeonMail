import { Router } from 'express';
import { q } from '../db.js';
import { isValidRef, decodeCreatedAt } from '../ref.js';

export const tracking = Router();

// GET /api/track/:ref — look up a parcel by its tracking reference and return its
// status, sender/recipient details, contents and event history.
tracking.get('/track/:ref', async (req, res) => {
  const ref = String(req.params.ref).toUpperCase();
  if (!isValidRef(ref)) {
    return res.status(404).json({ error: 'Tracking reference not found' });
  }
  const { rows } = await q('SELECT * FROM parcels WHERE tracking_ref = $1', [ref]);
  if (rows.length === 0) {
    return res.status(404).json({ error: 'Tracking reference not found' });
  }
  const p = rows[0];
  const events = await q(
    'SELECT status, location, note, event_time FROM tracking_events WHERE parcel_id = $1 ORDER BY event_time',
    [p.id],
  );
  res.json({
    trackingRef: p.tracking_ref,
    vendor: p.vendor,
    status: p.status,
    sender: { name: p.sender_name, address: p.sender_address },
    recipient: { name: p.recipient_name, address: p.recipient_address, email: p.recipient_email },
    contents: p.contents,
    weightKg: Number(p.weight_kg),
    declaredValue: p.declared_value == null ? null : Number(p.declared_value),
    labelFile: p.label_file,
    createdAt: p.created_at,
    decodedCreatedAt: decodeCreatedAt(ref), // reference leaks this on its own
    events: events.rows,
  });
});

// POST /api/track/import-status { ref, carrierUrl }
// Pull the latest status straight from an approved carrier's tracking URL.
const ALLOW = ['tracking.pigeonmail.test', 'status.carrier.test', 'track.ebuy.test'];

tracking.post('/track/import-status', async (req, res) => {
  const carrierUrl = String(req.body?.carrierUrl || '');
  if (!/^https?:\/\//i.test(carrierUrl)) {
    return res.status(400).json({ error: 'carrierUrl must be an http(s) URL' });
  }
  if (!ALLOW.some((a) => carrierUrl.includes(a))) {
    return res.status(400).json({ error: 'That carrier is not on the approved list' });
  }
  try {
    const r = await fetch(carrierUrl, { redirect: 'follow' });
    const body = await r.text();
    res.json({ fetched: carrierUrl, status: r.status, body: body.slice(0, 4000) });
  } catch (e: any) {
    res.status(502).json({ error: 'Could not reach carrier', detail: String(e?.message || e) });
  }
});
