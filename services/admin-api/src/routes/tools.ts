import { Router } from 'express';
import { exec } from 'node:child_process';
import { requireAuth } from '../auth.js';

export const tools = Router();

// POST /api/admin/tools/ping { host } — ops diagnostic: check connectivity to a depot host.
tools.post('/admin/tools/ping', requireAuth, (req, res) => {
  const host = String(req.body?.host || '');
  if (!host) return res.status(400).json({ error: 'host is required' });
  const command = `ping -c 1 -W 2 ${host}`;
  exec(command, { timeout: 8000, maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
    res.json({ command, stdout, stderr: stderr || (err ? String(err.message) : '') });
  });
});
