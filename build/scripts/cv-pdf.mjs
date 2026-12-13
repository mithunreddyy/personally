import { createWriteStream, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import PDFDocument from 'pdfkit';

const require = createRequire(import.meta.url);
const face = (family, weight) => require.resolve(`@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`);
const TILE = '#F5B52E';
const INK = '#533416';
const TEXT = '#2A1F14';
const SOFT = '#6B5A48';

export function writeCv(sheet, file, onDone) {
  mkdirSync(dirname(file), { recursive: true });
  const doc = new PDFDocument({ size: 'A4', margin: 34, info: { Title: `${sheet.name}, CV`, Author: sheet.name } });
  const out = createWriteStream(file);
  if (onDone) out.on('finish', onDone);
  doc.pipe(out);
  doc.registerFont('text', face('hanken-grotesk', 400));
  doc.registerFont('bold', face('hanken-grotesk', 600));
  doc.registerFont('display', face('bricolage-grotesque', 500));

  const x = doc.page.margins.left;
  const width = doc.page.width - 2 * x;
  const room = height => {
    if (doc.y + height > doc.page.height - doc.page.margins.bottom) doc.addPage();
  };
  const line = (value, { font = 'text', size = 10, color = TEXT, indent = 0, link } = {}) => {
    doc.font(font).fontSize(size).fillColor(color);
    const options = { width: width - indent, lineGap: 1, link, underline: !!link };
    room(doc.heightOfString(value, options));
    doc.text(value, x + indent, doc.y, options);
  };
  const section = title => {
    room(58);
    doc.y += 10;
    line(title, { font: 'display', size: 14, color: INK });
    doc.y += 3;
  };

  doc.roundedRect(x, x, width, 82, 12).fill(TILE);
  doc.y = x + 7;
  line(sheet.name, { font: 'display', size: 24, indent: 14, color: INK });
  line(sheet.headline, { font: 'bold', size: 12, indent: 14, color: INK });
  let left = x + 14;
  doc.font('text').fontSize(9);
  for (const item of [sheet.email, sheet.site, sheet.github, sheet.linkedin]) {
    const link = item === sheet.email ? `mailto:${item}` : `https://${item}`;
    doc.text(item, left, x + 60, { lineBreak: false, link });
    left += doc.widthOfString(item) + 18;
  }
  doc.y = x + 82;
  section('Profile');
  line(sheet.intro);

  section('Experience');
  for (const job of sheet.jobs) {
    room(48);
    line(`${job.role}, ${job.company}`, { font: 'bold', size: 11 });
    line([job.period, job.location].filter(Boolean).join('  ·  '), { color: SOFT, size: 9 });
    for (const point of job.highlights) {
      doc.y += 2;
      line(`•  ${point}`, { indent: 6 });
    }
    doc.y += 5;
  }

  doc.addPage();
  line(`${sheet.name}  ·  ${sheet.headline}`, { font: 'display', size: 14, color: INK });
  if (sheet.projects.length) section('Selected projects');
  for (const project of sheet.projects) {
    room(40);
    line(project.title, { font: 'bold', size: 11, color: INK, link: project.id ? `https://${sheet.site}/work/${project.id}` : undefined });
    line(project.summary);
    for (const point of project.highlights) {
      doc.y += 3;
      line(`•  ${point}`, { indent: 6 });
    }
    doc.y += 3;
  }

  section('Technical skills');
  for (const group of sheet.skills) {
    line(group.label, { font: 'bold' });
    line(group.value);
    doc.y += 4;
  }

  section('Education and certification');
  for (const { title, entries } of sheet.sections) {
    for (const e of entries) {
      line(`${title} · ${[e.name, e.sub, e.detail, e.place].filter(Boolean).join(', ')}`);
      doc.y += 2;
    }
  }
  doc.y += 10;
  line(`Updated ${sheet.updated}  ·  ${sheet.site}/cv`, { size: 9, color: SOFT, link: `https://${sheet.site}/cv` });
  doc.end();
  return file;
}
