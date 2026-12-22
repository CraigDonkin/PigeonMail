import { Router } from 'express';
import fs from 'node:fs';
import PDFDocument from 'pdfkit';
import { q } from '../db.js';
import { requireAuth } from '../auth.js';

export const report = Router();

// POST /api/admin/report.pdf { title?, logoUrl? } — generate a PDF summary of contact
// submissions, optionally branded with a logo loaded from a URL.
report.post('/admin/report.pdf', requireAuth, async (req, res) => {
  const title = String(req.body?.title || 'PigeonMail — Feedback Report');
  const logoUrl = req.body?.logoUrl ? String(req.body.logoUrl) : '';

  let asset = '';
  if (logoUrl) {
    try {
      if (/^file:\/\//i.test(logoUrl)) {
        asset = fs.readFileSync(logoUrl.replace(/^file:\/\//i, '')).toString('utf8').slice(0, 4000);
      } else if (/^https?:\/\//i.test(logoUrl)) {
        const r = await fetch(logoUrl);
        asset = (await r.text()).slice(0, 4000);
      } else {
        asset = `[unsupported asset url: ${logoUrl}]`;
      }
    } catch (e: any) {
      asset = `[could not load asset: ${String(e?.message || e)}]`;
    }
  }

  const { rows } = await q('SELECT id, name, email, kind, subject, status, created_at FROM feedback ORDER BY id');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="pigeonmail-report.pdf"');
  const doc = new PDFDocument({ margin: 40, compress: false });
  doc.pipe(res);
  doc.fontSize(18).text(title);
  doc.moveDown(0.5).fontSize(9).fillColor('#666').text(`Generated ${new Date().toISOString()}`);
  if (asset) {
    doc.moveDown().fillColor('#000').fontSize(10).text('Embedded asset:');
    doc.fontSize(8).fillColor('#333').text(asset, { width: 515 });
  }
  doc.moveDown().fillColor('#000').fontSize(12).text('Submissions');
  doc.moveDown(0.3).fontSize(9);
  for (const r of rows) {
    doc.fillColor('#000').text(`#${r.id} [${r.status}] ${r.kind} — ${r.subject}`);
    doc.fillColor('#555').text(`   ${r.name} <${r.email}>  ${new Date(r.created_at).toISOString()}`);
  }
  doc.end();
});
