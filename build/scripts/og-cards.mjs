// Link-preview cards (1200 by 630 PNG), one per page, drawn at build time: the title in Bricolage Grotesque over
// a row of the start screen's tiles, the first naming what the page is (Writing, Work, or the name on home). Text is set as the fonts' own outlines, so none has to be installed.
// Called by build/scripts/prerender.mjs with the list from entry-server's cards()
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

import { Resvg } from '@resvg/resvg-js';
import opentype from 'opentype.js';

import { builtIn } from '../../src/lib/palette.ts';

const require = createRequire(import.meta.url);
// opentype.js reads WOFF, not WOFF2, so the cards use the static @fontsource builds of the site's faces
const fontFile = (family, weight) => require.resolve(`@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`);
const regular = opentype.loadSync(fontFile('hanken-grotesk', 400));
const medium = opentype.loadSync(fontFile('bricolage-grotesque', 500));

// The dark theme's tokens (src/index.css): the site's default appearance
const BG = '#17130F';
const INK_HOME = '#F3ECDF';
const MUTED_HOME = '#A89F90';

const W = 1200;
const H = 630;
const PAD = 80;

const width = (font, text, size) => font.getAdvanceWidth(text, size, { kerning: true });

/** Breaks text into at most `lines` lines that fit `max`, ending the last one with an ellipsis if it runs over */
function wrap(font, text, size, max, lines) {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const out = [''];
  for (const word of words) {
    const next = out[out.length - 1] ? `${out[out.length - 1]} ${word}` : word;
    if (width(font, next, size) <= max || !out[out.length - 1]) out[out.length - 1] = next;
    else out.push(word);
  }
  if (out.length <= lines) return out;
  const kept = out.slice(0, lines);
  let last = kept[lines - 1];
  while (last && width(font, `${last}…`, size) > max) last = last.replace(/\s*\S+$/, '');
  kept[lines - 1] = `${last}…`;
  return kept;
}

const text = (font, value, x, y, size, fill) => `<path d="${font.getPath(value, x, y, size, { kerning: true }).toPathData(2)}" fill="${fill}"/>`;

// The built-in colours (src/lib/palette.ts). A card is a fixed image, so it takes these rather than a visit's draw
const TILES = Object.fromEntries(builtIn().map(shade => [shade.name, [shade.hex.bg, shade.hex.fg]]));
const LABEL = {
  home: ['mithun', 'cv'],
  cv: ['CV', 'cv'],
  post: ['Writing', 'writing'],
  project: ['Work', 'projects'],
  stack: ['Stack', 'stack'],
  activity: ['Activity', 'activity'],
};
const ROW_Y = 452;
const ROW_H = 118;
const GAP = 14;
const R = 22;

/** The row along the bottom: a wide tile with the page's kind, then four square tiles in the other colours */
function tiles(kind, title = '') {
  const [label, tone] = LABEL[kind];
  const rest = ['projects', 'writing', 'stack', 'activity', 'cv', 'experience', 'education'].filter(t => t !== tone).slice(0, 4);
  const wide = W - PAD * 2 - 4 * (ROW_H + GAP);
  const [bg, ink] = TILES[tone];
  const own = kind !== 'home';
  // On its own colour the wide tile would vanish into the card, so it is only the name; the squares get an ink edge
  let out = own ? '' : `<rect x="${PAD}" y="${ROW_Y}" width="${wide}" height="${ROW_H}" rx="${R}" fill="${bg}"/>`;
  if (!(own && title.replace(/^[^:]*: /, '') .startsWith(label))) out += text(medium, label, own ? PAD : PAD + 26, ROW_Y + ROW_H - 28, own ? 44 : 34, ink);
  rest.forEach((t, i) => {
    const x = PAD + wide + GAP + i * (ROW_H + GAP);
    out += `<rect x="${x}" y="${ROW_Y}" width="${ROW_H}" height="${ROW_H}" rx="${R}" fill="${TILES[t][0]}"${own ? ` stroke="${ink}" stroke-width="3"` : ''}/>`;
  });
  return out;
}

export function card({ title, line, kind }) {
  // Home keeps the dark ground. Every other page's card is the colour of that page's tile, so a pasted link looks
  // like the page it opens. Text takes the tile's own ink, a pair src/lib/palette.ts checks at 4.5:1
  const own = kind !== 'home';
  const [ground, INK, MUTED] = own ? [...TILES[LABEL[kind][1]], TILES[LABEL[kind][1]][1]] : [BG, INK_HOME, MUTED_HOME];
  const titleLines = wrap(medium, title, 66, W - PAD * 2, 2);
  const lineLines = wrap(regular, line, 28, W - PAD * 2, 2);
  const parts = [text(regular, 'mithun.fyi', PAD, 118, 26, MUTED)];
  titleLines.forEach((value, i) => parts.push(text(medium, value, PAD, 196 + i * 78, 66, INK)));
  // The line under the title starts one short step below its last baseline
  let y = 196 + (titleLines.length - 1) * 78 + 56;
  for (const value of lineLines) {
    parts.push(text(regular, value, PAD, y, 28, MUTED));
    y += 40;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${ground}"/>${parts.join('')}${tiles(kind, title)}</svg>`;
  return new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
}

export function writeCards(cards, dist) {
  for (const entry of cards) {
    const file = join(dist, entry.file);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, card(entry));
  }
  return cards.length;
}
