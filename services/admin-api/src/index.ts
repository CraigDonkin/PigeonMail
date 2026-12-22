import express from 'express';
import { auth } from './routes/auth.js';
import { feedback } from './routes/feedback.js';
import { parcels } from './routes/parcels.js';
import { users } from './routes/users.js';
import { tools } from './routes/tools.js';
import { report } from './routes/report.js';

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('X-Powered-By', 'PigeonMail-Console/2.0.1 (Express)');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'admin-api' }));

app.use('/api', auth);
app.use('/api', feedback);
app.use('/api', parcels);
app.use('/api', users);
app.use('/api', tools);
app.use('/api', report);

const PORT = Number(process.env.PORT || 4002);
app.listen(PORT, () => console.log(`admin-api listening on :${PORT}`));
