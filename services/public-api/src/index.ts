import express from 'express';
import { tracking } from './routes/tracking.js';
import { account } from './routes/account.js';
import { misc } from './routes/misc.js';
import { discovery } from './routes/discovery.js';

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Permissive CORS and a few response headers.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('X-Powered-By', 'PigeonMail/1.4.2 (Express)');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'public-api' }));

// Documentation portal, OpenAPI spec and a diagnostics page, served at the site root.
app.use(discovery);

app.use('/api', tracking);
app.use('/api', account);
app.use('/api', misc);

const PORT = Number(process.env.PORT || 4001);
app.listen(PORT, () => console.log(`public-api listening on :${PORT}`));
