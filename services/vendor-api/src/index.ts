import express from 'express';
import { connect } from './db.js';
import { authR } from './routes/auth.js';
import { ordersR } from './routes/orders.js';
import { vendorsR } from './routes/vendors.js';

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('X-Powered-By', 'PigeonMail-VendorAPI/2.3.0 (Express)');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'vendor-api' }));

app.use('/api', authR);
app.use('/api', ordersR);
app.use('/api', vendorsR);

const PORT = Number(process.env.PORT || 4003);
connect()
  .then(() => app.listen(PORT, () => console.log(`vendor-api listening on :${PORT}`)))
  .catch((e) => {
    console.error('failed to connect to mongo:', e);
    process.exit(1);
  });
