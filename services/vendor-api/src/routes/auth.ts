import { Router } from 'express';
import { getDb } from '../db.js';
import { signToken } from '../auth.js';

export const authR = Router();

// POST /api/v2/auth/token { vendorId, apiKey } — authenticate a vendor and issue a token.
authR.post('/v2/auth/token', async (req, res) => {
  const { vendorId, apiKey } = req.body || {};
  if (vendorId === undefined || apiKey === undefined) {
    return res.status(400).json({ error: 'vendorId and apiKey are required' });
  }
  const vendor = await getDb().collection('vendors').findOne({ vendorId, apiKey });
  if (!vendor) return res.status(401).json({ error: 'Invalid vendor credentials' });
  const token = signToken({ sub: vendor.vendorId, vendorId: vendor.vendorId, role: vendor.role });
  res.json({ token, vendor: { vendorId: vendor.vendorId, name: vendor.name, role: vendor.role } });
});
