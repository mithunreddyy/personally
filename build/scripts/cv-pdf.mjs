// The downloadable CV, drawn at build time from the same data as the CV page (src/lib/cvSheet.ts), so the PDF and
// the page cannot disagree. Called by build/scripts/prerender.mjs and, under `npm run dev`, by build/plugins/cvpdf.ts.
//
// The sheet is a two-column template on one grid. Every distance is a multiple of the 4pt unit: 36 margin (9u),
// 16 gutter (4u), and a spacing scale of 4, 8, 12, 16 and 20 used for all gaps, so nothing sits at an arbitrary
// offset. A header tile spans the page; below it a sidebar tile (contact, stack, education) sits beside the main
// column (profile, experience, projects). If the main column runs past page one, page two keeps the same
// columns and the sidebar tile continues. Faces and colours are the site's: Bricolage for the name and section
// heads, Hanken for text, marigold and brown from src/lib/palette.ts.
import { createWriteStream, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';

import PDFDocument from 'pdfkit';

const require = createRequire(import.meta.url);
const face = (family, weight) => require.resolve(`@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`);

const TILE = '#F5B52E'; // marigold: the header tile and the accent rule
const INK = '#533416'; // brown: headings, and the text on marigold
const TEXT = '#2A1F14';
const SOFT = '#6B5A48'; // dates, places, tech lists
const SIDE = '#F4EBDA'; // the sidebar tile

// The grid, in points
const U = 4;
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 9 * U; // outer margin
const GUTTER = 4 * U;
const SIDE_W = 44 * U; // sidebar tile
const PAD = 4 * U; // inside the sidebar tile and the header tile
const RADIUS = 3 * U;
const MAIN_X = M + SIDE_W + GUTTER;
const MAIN_W = PAGE_W - M - MAIN_X;
const SIDE_X = M + PAD;
const SIDE_INNER = SIDE_W - 2 * PAD;
const HEADER_H = 24 * U;
const TOP = M + HEADER_H + GUTTER; // where both columns start
const BOTTOM = PAGE_H - M;

// Spacing scale: the only gaps the sheet uses
const GAP = { xs: U, s: 2 * U, m: 3 * U, l: 4 * U, xl: 5 * U };

export function writeCv(sheet, file, onDone) {
  mkdirSync(dirname(file), { recursive: true });
  const doc = new PDFDocument({ size: 'A4', margin: 0, autoFirstPage: false, info: { Title: `${sheet.name}, CV`, Author: sheet.name } });
  const out = createWriteStream(file);
  if (onDone) out.on('finish', onDone);
  doc.pipe(out);
  doc.registerFont('text', face('hanken-grotesk', 400));
  doc.registerFont('bold', face('hanken-grotesk', 600));
  doc.registerFont('display', face('bricolage-grotesque', 500));

  let page = 0;
  const newPage = () => {
    doc.addPage({ size: 'A4', margin: 0 });
    page += 1;
    if (page === 1) {
      // Header tile: the name over the headline, the ways to reach me along the foot
      doc.roundedRect(M, M, PAGE_W - 2 * M, HEADER_H, RADIUS).fill(TILE);
      doc.fillColor(INK).font('display').fontSize(28).text(sheet.name, M + PAD, M + PAD + 2, { lineBreak: false });
      doc.font('text').fontSize(11).text(sheet.headline, M + PAD, M + PAD + 2 + 36, { lineBreak: false });
    }
    // The sidebar tile runs to the foot of page one. Later pages carry only the main column, full width
    if (page === 1) doc.roundedRect(M, TOP, SIDE_W, BOTTOM - TOP, RADIUS).fill(SIDE);
  };
  // Continues the main column on a fresh page, from the top margin and across the full width
  const overflow = col => {
    newPage();
    col.x = M;
    col.width = PAGE_W - 2 * M;
    col.y = M;
  };

  // A column cursor: text goes where `y` is, and `y` moves down by what was drawn
  const column = (x, width, start) => ({ x, width, y: start });
  const room = (col, need) => col.y + need <= BOTTOM;

  // text() with the column's x and width, returning the new y
  const write = (col, value, { font = 'text', size = 9, color = TEXT, gap = 1.5, indent = 0, align = 'left', link } = {}) => {
    doc.font(font).fontSize(size).fillColor(color).text(value, col.x + indent, col.y, { width: col.width - indent, lineGap: gap, align, link, underline: !!link });
    col.y = doc.y;
  };
  const height = (col, value, { font = 'text', size = 9, gap = 1.5, indent = 0 } = {}) => {
    doc.font(font).fontSize(size);
    return doc.heightOfString(value, { width: col.width - indent, lineGap: gap });
  };

  // A section head: the name, then a short marigold rule, the same on every section in both columns
  const head = (col, title, tight = false) => {
    write(col, title, { font: 'display', size: tight ? 11 : 12, color: INK, gap: 0 });
    col.y += tight ? 2 : GAP.xs;
    doc.rect(col.x, col.y, 6 * U, 2).fill(TILE);
    col.y += tight ? GAP.s : GAP.s + 2;
  };

  // ---- Header foot: contact, in the header tile, on one baseline
  const contact = [sheet.email, sheet.site, sheet.github, sheet.linkedin];
  newPage();
  // Each contact item is its own link, set left to right on one baseline
  const hrefs = [`mailto:${sheet.email}`, `https://${sheet.site}`, `https://${sheet.github}`, `https://${sheet.linkedin}`];
  let cx = M + PAD;
  doc.font('text').fontSize(9).fillColor(INK);
  contact.forEach((item, i) => {
    doc.text(item, cx, M + HEADER_H - PAD - 9, { lineBreak: false, link: hrefs[i], underline: false });
    cx += doc.widthOfString(item) + 5 * U;
  });

  // ---- Sidebar
  const side = column(SIDE_X, SIDE_INNER, TOP + PAD);

  head(side, 'Stack', true);
  for (const group of sheet.skills) {
    write(side, group.category, { font: 'bold', size: 7.5, color: INK, gap: 0 });
    write(side, group.skills.join(', '), { size: 8, color: TEXT, gap: 1 });
    side.y += GAP.s - 1;
  }
  side.y += GAP.xs;

  for (const section of sheet.sections) {
    head(side, section.title, true);
    for (const entry of section.entries) {
      write(side, entry.name, { font: 'bold', size: 8, color: TEXT, gap: 0 });
      const detail = [entry.sub, entry.detail, entry.place].filter(Boolean).join(', ');
      if (detail) write(side, detail, { size: 8, color: SOFT, gap: 1 });
      side.y += GAP.s;
    }
    side.y += GAP.xs;
  }

  // Projects: name, one line, and the repository as a clickable link in full
  head(side, 'Projects', true);
  for (const p of sheet.projects) {
    write(side, p.title, { font: 'bold', size: 8, color: TEXT, gap: 0 });
    write(side, p.summary + (p.figure ? ` ${p.figure} ${p.figureNote ?? ''}`.trimEnd() : ''), { size: 7.5, color: TEXT, gap: 0.5 });
    if (p.link) write(side, p.link.replace(/^https?:\/\//, ''), { size: 7, color: INK, gap: 0, link: p.link });
    side.y += GAP.s - 1;
  }

  // ---- Main column
  const main = column(MAIN_X, MAIN_W, TOP);

  head(main, 'Profile');
  write(main, sheet.intro, { size: 9, gap: 2 });
  main.y += GAP.m + 2;

  head(main, 'Experience');
  for (const [i, job] of sheet.jobs.entries()) {
    const points = job.points.map(p => height(main, p, { size: 8.5, gap: 1.25, indent: 3 * U }) + GAP.xs).reduce((a, b) => a + b, 0);
    const need = 3 * U + 14 + 12 + GAP.s + points;
    if (!room(main, need)) {
      overflow(main);
    }
    // Company on the left, dates on the right of the same line; role and place under it
    const y = main.y;
    doc.font('bold').fontSize(10.5).fillColor(TEXT).text(job.company, main.x, y, { width: main.width * 0.6, lineBreak: false });
    doc.font('text').fontSize(8.5).fillColor(SOFT).text(job.period, main.x, y + 2, { width: main.width, align: 'right', lineBreak: false });
    main.y = y + 15;
    write(main, [job.role, job.location].filter(Boolean).join(', '), { size: 9, color: SOFT, gap: 0 });
    main.y += GAP.s;
    for (const point of job.points) {
      if (!room(main, height(main, point, { size: 8.5, gap: 1.25, indent: 3 * U }) + GAP.xs)) {
        overflow(main);
      }
      doc.circle(main.x + 3, main.y + 4.6, 1.3).fill(INK);
      write(main, point, { size: 8.5, gap: 1.25, indent: 3 * U });
      main.y += GAP.xs;
    }
    main.y += i < sheet.jobs.length - 1 ? GAP.m : GAP.l;
  }

  // Footer on the last page, inside the margin and on the grid
  doc.font('text').fontSize(7.5).fillColor(SOFT).text(`Updated ${sheet.updated}. The same content as ${sheet.site}/cv.`, main.x, BOTTOM - 8, { width: main.width, lineBreak: false });
  doc.end();
  return file;
}
