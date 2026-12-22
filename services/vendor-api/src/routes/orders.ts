import { Router } from 'express';
import { getDb } from '../db.js';
import { requireVendor, type VendorRequest } from '../auth.js';

export const ordersR = Router();

// GET /api/v2/orders — list the calling vendor's orders.
ordersR.get('/v2/orders', requireVendor, async (req: VendorRequest, res) => {
  const vendorId = (req.query.vendorId as string) || req.vendor!.vendorId;
  const limit = parseInt(String(req.query.limit || '1000'), 10);
  const orders = await getDb().collection('orders').find({ vendorId }).limit(limit).toArray();
  res.json({ count: orders.length, orders });
});

// GET /api/v2/orders/search?status= — search the vendor's orders by status.
// Declared before '/:orderId' so it is not shadowed by the param route.
ordersR.get('/v2/orders/search', requireVendor, async (req, res) => {
  const status = String(req.query.status || '');
  try {
    const orders = await getDb()
      .collection('orders')
      .find({ $where: `this.status == '${status}'` } as any)
      .toArray();
    res.json({ count: orders.length, orders: orders.map((o: any) => ({ orderId: o.orderId, status: o.status })) });
  } catch {
    res.json({ count: 0, orders: [] });
  }
});

// GET /api/v2/orders/:orderId — fetch a single order.
ordersR.get('/v2/orders/:orderId', requireVendor, async (req, res) => {
  const order = await getDb().collection('orders').findOne({ orderId: req.params.orderId });
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

// PUT /api/v2/orders — create a new order.
ordersR.put('/v2/orders', requireVendor, async (req: VendorRequest, res) => {
  const body = req.body || {};
  const order: any = Object.assign({ status: 'created', createdAt: new Date() }, body);
  if (!order.orderId) order.orderId = 'ORD-' + Math.floor(Math.random() * 90000 + 10000);
  await getDb().collection('orders').insertOne(order);
  res.status(201).json({ ok: true, order });
});

// POST /api/v2/orders/:orderId — modify an order.
ordersR.post('/v2/orders/:orderId', requireVendor, async (req, res) => {
  const r = await getDb().collection('orders').updateOne({ orderId: req.params.orderId }, { $set: req.body || {} });
  if (!r.matchedCount) return res.status(404).json({ error: 'Order not found' });
  const order = await getDb().collection('orders').findOne({ orderId: req.params.orderId });
  res.json({ ok: true, order });
});

// DELETE /api/v2/orders/:orderId — delete an order.
ordersR.delete('/v2/orders/:orderId', requireVendor, async (req, res) => {
  const r = await getDb().collection('orders').deleteOne({ orderId: req.params.orderId });
  res.json({ ok: true, deleted: r.deletedCount });
});

// GET /api/v1/orders — legacy orders feed.
ordersR.get('/v1/orders', async (_req, res) => {
  const orders = await getDb().collection('orders').find({}).toArray();
  res.json({ note: 'deprecated: use /api/v2/orders', count: orders.length, orders });
});
