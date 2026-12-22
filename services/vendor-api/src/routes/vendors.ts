import { Router } from 'express';
import { getDb } from '../db.js';
import { requireVendor } from '../auth.js';

export const vendorsR = Router();

// GET /api/v2/vendors/:vendorId — retrieve a vendor account record.
vendorsR.get('/v2/vendors/:vendorId', requireVendor, async (req, res) => {
  const vendor = await getDb().collection('vendors').findOne({ vendorId: req.params.vendorId });
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
  res.json(vendor);
});
