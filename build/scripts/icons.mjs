// Draws the site icons: favicon.svg, favicon.ico, the PNG icons and the Apple touch icon.
// The mark is the letter "m" from Micro 5, the face the name is set in (DESIGN.md › Type), taken from the font's
// own outline: 5 by 4 squares on a 150-unit grid. Sizes are chosen so a square lands on whole pixels at 16, 32
// and 48px. Colours are the CV tile's marigold and the palette's brown ink (src/lib/palette.ts).
// Run: node build/scripts/icons.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const out = file => fileURLToPath(new URL(`../../public/${file}`, import.meta.url));
const M = 'M300 450H150V0H0V600H300ZM450 600H600V450H450ZM300 450H450V0H300ZM600 450H750V0H600Z';
const TILE = '#F5B52E';
const INK = '#533416';

// Font outlines point y up, so the path is flipped. `unit` is one square in a 512 box, `radius` rounds the tile (0 for icons the OS masks itself)
function icon({ unit, radius }) {
  const scale = unit / 150;
  const x = (512 - 750 * scale) / 2;
  const y = (512 - 600 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><title>mithun</title><rect width="512" height="512" rx="${radius}" fill="${TILE}"/><path fill="${INK}" transform="translate(${x} ${y + 600 * scale}) scale(${scale} ${-scale})" d="${M}"/></svg>`;
}

const rounded = icon({ unit: 64, radius: 112 });
const square = icon({ unit: 64, radius: 0 });
const safe = icon({ unit: 52, radius: 0 });

const png = (svg, size) => sharp(Buffer.from(svg), { density: (72 * size) / 512 }).resize(size, size).png().toBuffer();

// An .ico is a small directory followed by the PNG images themselves
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head[at] = size;
    head[at + 1] = size;
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map(image => image.data)]);
}

writeFileSync(out('favicon.svg'), rounded);
writeFileSync(out('favicon.ico'), ico(await Promise.all([16, 32, 48].map(async size => ({ size, data: await png(rounded, size) })))));
writeFileSync(out('apple-touch-icon.png'), await png(square, 180));
writeFileSync(out('icon-192.png'), await png(rounded, 192));
writeFileSync(out('icon-512.png'), await png(rounded, 512));
writeFileSync(out('icon-maskable-192.png'), await png(safe, 192));
writeFileSync(out('icon-maskable-512.png'), await png(safe, 512));
console.log('icons written');
