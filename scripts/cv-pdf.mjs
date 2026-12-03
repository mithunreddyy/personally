// The downloadable CV, drawn at build time from the same data as the CV page (entry-server's cvSheet()), so the
// PDF and the page cannot disagree. One A4 sheet in the site's faces: Bricolage for the name and section heads,
// Hanken for text. Called by scripts/prerender.mjs
import { createWriteStream } from 'node:fs';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import PDFDocument from 'pdfkit';

const require = createRequire(import.meta.url);
const face = (family, weight) => require.resolve(`@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`);

// Marigold and brown from the site's print colours (src/lib/palette.ts)
const TILE = '#F5B52E';
const INK = '#533416';
const TEXT = '#2A1F14';
const SOFT = '#6B5A48';
const RULE = '#D9CDB8';

const M = 40;
const W = 595.28;
const H = 841.89;
const COL = 128;

export function writeCv(sheet, file, onDone) {
  mkdirSync(dirname(file), { recursive: true });
  const doc = new PDFDocument({ size: 'A4', margin: M, info: { Title: `${sheet.name}, CV`, Author: sheet.name } });
  const out = createWriteStream(file);
  if (onDone) out.on('finish', onDone);
  doc.pipe(out);
  doc.registerFont('text', face('hanken-grotesk', 400));
  doc.registerFont('bold', face('hanken-grotesk', 600));
  doc.registerFont('display', face('bricolage-grotesque', 500));
  const right = W - M;
  const body = right - M - COL;

  // Header tile: the name over the role and the ways to reach me
  doc.roundedRect(M, M, right - M, 92, 12).fill(TILE);
  doc.fillColor(INK).font('display').fontSize(30).text(sheet.name, M + 18, M + 14, { lineBreak: false });
  doc.font('text').fontSize(12).text(sheet.headline, M + 18, M + 54, { width: right - M - 36 });
  doc.fontSize(9.5).text([sheet.email, sheet.site, sheet.github, sheet.linkedin].join('     '), M + 18, M + 73, { width: right - M - 36, lineBreak: false });
  doc.y = M + 92 + 14;

  const head = title => {
    doc.moveDown(0.2);
    doc.fillColor(INK).font('display').fontSize(14).text(title, M, doc.y);
    const y = doc.y + 2;
    doc.moveTo(M, y).lineTo(right, y).lineWidth(0.75).strokeColor(RULE).stroke();
    doc.y = y + 7;
  };
  const keep = need => doc.y + need > H - M && doc.addPage();

  head('Profile');
  doc.fillColor(TEXT).font('text').fontSize(9.5).text(sheet.intro, M, doc.y, { width: right - M, lineGap: 2 });
  doc.moveDown(0.8);

  head('Experience');
  for (const job of sheet.jobs) {
    keep(70);
    const top = doc.y;
    doc.fillColor(TEXT).font('bold').fontSize(10.5).text(job.company, M, top, { width: COL - 10 });
    doc.fillColor(SOFT).font('text').fontSize(8.5).text(job.role, M, doc.y, { width: COL - 10 });
    doc.text(job.period, M, doc.y, { width: COL - 10 });
    if (job.location) doc.text(job.location, M, doc.y, { width: COL - 10 });
    const leftEnd = doc.y;
    doc.y = top;
    doc.fillColor(TEXT).font('text').fontSize(9);
    for (const point of job.points) {
      const y = doc.y;
      doc.text('•', M + COL, y, { lineBreak: false });
      doc.text(point, M + COL + 10, y, { width: body - 10, lineGap: 1.5 });
      doc.moveDown(0.25);
    }
    doc.y = Math.max(doc.y, leftEnd) + 6;
  }

  keep(150);
  head('Stack');
  for (const group of sheet.skills) {
    keep(24);
    const y = doc.y;
    doc.fillColor(TEXT).font('bold').fontSize(9).text(group.category, M, y, { width: COL - 10 });
    const labelEnd = doc.y;
    doc.font('text').fontSize(9).text(group.skills.join(', '), M + COL, y, { width: body });
    doc.y = Math.max(doc.y, labelEnd) + 3;
  }
  doc.moveDown(0.6);

  head('Projects');
  for (const p of sheet.projects) {
    keep(46);
    const y = doc.y;
    doc.fillColor(TEXT).font('bold').fontSize(9.5).text(p.title, M, y, { width: COL - 10 });
    const labelEnd = doc.y;
    doc.font('text').fontSize(9).text(p.summary + (p.figure ? ` ${p.figure} ${p.figureNote ?? ''}`.trimEnd() : ''), M + COL, y, { width: body, lineGap: 1.5 });
    doc.fillColor(SOFT).fontSize(8.5).text([p.tech.join(', '), p.link].filter(Boolean).join('   '), M + COL, doc.y, { width: body });
    doc.y = Math.max(doc.y, labelEnd) + 5;
  }

  for (const section of sheet.sections) {
    keep(50);
    doc.moveDown(0.4);
    head(section.title);
    for (const entry of section.entries) {
      const y = doc.y;
      doc.fillColor(TEXT).font('bold').fontSize(9.5).text(entry.name, M, y, { width: COL - 10 });
      const labelEnd = doc.y;
      doc.font('text').fontSize(9).text([entry.sub, entry.detail, entry.place].filter(Boolean).join(', '), M + COL, y, { width: body });
      doc.y = Math.max(doc.y, labelEnd) + 3;
    }
  }

  doc.fillColor(SOFT).font('text').fontSize(8).text(`Updated ${sheet.updated}. The same content as ${sheet.site}/cv.`, M, H - M - 14, { width: right - M, lineBreak: false });
  doc.end();
  return file;
}
