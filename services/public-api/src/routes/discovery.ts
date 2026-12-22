import { Router } from 'express';
import express from 'express';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Root-level content served alongside the API: static API documentation, the OpenAPI spec,
// a robots.txt and a service-diagnostics page. These are not linked from the SPA.

export const discovery = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(__dirname, '../../public-docs');

// --- Static API documentation -------------------------------------------------
discovery.use('/docs', express.static(DOCS_DIR));

discovery.get('/openapi.json', (_req, res) => res.sendFile(path.join(DOCS_DIR, 'openapi.json')));
discovery.get('/openapi.yaml', (_req, res) => {
  res.type('text/yaml');
  res.sendFile(path.join(DOCS_DIR, 'openapi.yaml'));
});
discovery.get(['/api-docs', '/swagger', '/documentation'], (_req, res) => res.redirect('/docs/'));

// --- robots.txt ---------------------------------------------------------------
discovery.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    ['User-agent: *', 'Disallow: /docs', 'Disallow: /api/documents', ''].join('\n'),
  );
});

// --- Service diagnostics ------------------------------------------------------
function esc(s: unknown): string {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string),
  );
}

// Mask secret-looking values: by key name, and inline credentials in URL-style values.
function maskEnv(key: string, value: string): string {
  if (/pass|secret|token|key|pwd|auth|cred/i.test(key)) return '********';
  return value.replace(/(\w+:\/\/[^:@\s/]+):([^@\s/]+)@/g, '$1:****@');
}

function kvTable(rows: Array<[string, string]>): string {
  return (
    '<table>' +
    rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('') +
    '</table>'
  );
}

function diagnostics(req: express.Request, res: express.Response) {
  const mem = process.memoryUsage();
  const mb = (n: number) => (n / 1024 / 1024).toFixed(1) + ' MB';

  const server: Array<[string, string]> = [
    ['Service', 'PigeonMail Public API'],
    ['Version', '1.4.2'],
    ['Environment', process.env.NODE_ENV || 'development'],
    ['Node.js', process.version],
    ['V8', process.versions.v8],
    ['OpenSSL', process.versions.openssl],
    ['Platform', `${process.platform} ${process.arch}`],
    ['Hostname', os.hostname()],
    ['OS', `${os.type()} ${os.release()}`],
    ['PID', String(process.pid)],
    ['Uptime', `${Math.floor(process.uptime())} s`],
    ['Working dir', process.cwd()],
    ['Memory (RSS)', mb(mem.rss)],
    ['Memory (heap used)', `${mb(mem.heapUsed)} / ${mb(mem.heapTotal)}`],
    ['CPUs', String(os.cpus().length)],
    ['Load average', os.loadavg().map((n) => n.toFixed(2)).join(' ')],
  ];

  const envRows = Object.keys(process.env)
    .sort()
    .map((k) => [k, maskEnv(k, process.env[k] || '')] as [string, string]);

  const headerRows = Object.entries(req.headers).map(
    ([k, v]) => [k, Array.isArray(v) ? v.join(', ') : String(v ?? '')] as [string, string],
  );

  const request: Array<[string, string]> = [
    ['Method', req.method],
    ['Path', req.originalUrl],
    ['Remote address', req.ip || req.socket.remoteAddress || ''],
    ['Protocol', req.protocol],
  ];

  res.type('html').send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>PigeonMail — Service Diagnostics</title>
<style>
  body { margin:0; font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; background:#f3f1f8; color:#23202b; font-size:13px; }
  .bar { background:linear-gradient(90deg,#4b2e83,#7048b6); color:#fff; padding:16px 22px; }
  .bar h1 { margin:0; font-size:18px; } .bar p { margin:4px 0 0; opacity:.85; font-size:12px; }
  .wrap { max-width:960px; margin:0 auto; padding:18px 22px 50px; }
  h2 { font-size:14px; margin:26px 0 6px; color:#4b2e83; }
  table { width:100%; border-collapse:collapse; background:#fff; border:1px solid #d9d3e6; }
  th, td { text-align:left; padding:6px 10px; border-bottom:1px solid #ece8f3; vertical-align:top; word-break:break-all; }
  th { width:230px; background:#faf8fe; color:#4b2e83; font-weight:600; }
  tr:last-child th, tr:last-child td { border-bottom:0; }
  .note { background:#fff6d6; border:1px solid #f0dca0; border-radius:6px; padding:8px 12px; font-size:12px; color:#6b5a16; margin-top:10px; }
  footer { color:#8a8398; font-size:11px; margin-top:26px; }
</style></head>
<body>
  <div class="bar"><h1>PigeonMail — Service Diagnostics</h1><p>public-api · internal diagnostics endpoint</p></div>
  <div class="wrap">
    <div class="note">Internal diagnostics. Exposes runtime, environment and request details to aid support. Do not share externally.</div>
    <h2>Server</h2>${kvTable(server)}
    <h2>Request</h2>${kvTable(request)}
    <h2>Request headers</h2>${kvTable(headerRows)}
    <h2>Environment</h2>${kvTable(envRows)}
    <footer>PigeonMail Ltd — a fictional carrier. Security-training application; intentionally vulnerable.</footer>
  </div>
</body></html>`);
}

discovery.get(['/diagnostics', '/debug'], diagnostics);
