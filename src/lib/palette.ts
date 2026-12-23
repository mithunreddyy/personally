// The tile colours (DESIGN.md › Colour), as data: a library of retro print colours, and for each section of the
// site a few "looks" built from it. build/plugins/palette.ts inlines this file into every page's <head>, where each
// load picks a coordinated set before the first paint; the fixed pick gives the built-in colours and the share
// cards. Plain TypeScript with no imports, so Node, Vite and the browser all run it

export type Family = 'cv' | 'experience' | 'projects' | 'writing' | 'stack' | 'activity' | 'education';
/** 0 is the section's main colour (written without a number), 1 to 5 its others; white is the fixed Play cream */
export type TileTone = Family | `${Family}-${1 | 2 | 3 | 4 | 5}` | 'white';

/** The text colours. Charcoal and brown come from the owner's sets; they are never tile fills */
const INK = { charcoal: '#303841', brown: '#533416', black: '#1E140C', cream: '#FFF8EC', white: '#FFFFFF' };

type Ink = keyof typeof INK;

/** The library: each colour, the text colour its set pairs it with, and the two colours of the cells laid on it.
    A cell is never the colour of its tile */
const SWATCHES = {
  // Garage: bone, dusty teal, flame
  bone: ['#EFE8DD', 'charcoal', 'butter', 'mint'],
  teal: ['#64BAAE', 'charcoal', 'bone', 'butter'],
  flame: ['#F16B35', 'black', 'bone', 'butter'],
  // Fruit crate: leaf, butter, marigold, tomato
  leaf: ['#34704A', 'white', 'parchment', 'butter'],
  butter: ['#FFD16A', 'brown', 'bone', 'mint'],
  marigold: ['#F3AB26', 'brown', 'bone', 'mint'],
  tomato: ['#C73821', 'white', 'parchment', 'butter'],
  // Roadside: ochre, parchment, moss
  ochre: ['#DB7933', 'black', 'parchment', 'butter'],
  parchment: ['#EEDFC7', 'brown', 'marigold', 'sage'],
  moss: ['#666E39', 'white', 'parchment', 'marigold'],
  // Workwear: washed denim, bluebell
  denim: ['#42629D', 'white', 'sand', 'mustard'],
  bluebell: ['#879DDB', 'black', 'paper', 'lemon'],
  // Harbour: faded navy, mustard, sand, coral
  navy: ['#235174', 'cream', 'sand', 'mustard'],
  mustard: ['#D99935', 'black', 'sand', 'duck'],
  sand: ['#F2E3C2', 'charcoal', 'duck', 'apricot'],
  coral: ['#DB795F', 'black', 'sand', 'butter'],
  // Adobe: terracotta, sage, adobe, apricot
  terracotta: ['#BB593B', 'black', 'adobe', 'lemon'],
  sage: ['#9CB678', 'black', 'adobe', 'lemon'],
  adobe: ['#EAD9BC', 'brown', 'sage', 'apricot'],
  apricot: ['#FF9865', 'black', 'adobe', 'lemon'],
  // Diner: petrol, salmon, cream, mint
  petrol: ['#086661', 'cream', 'cream', 'butter'],
  salmon: ['#F98D71', 'black', 'cream', 'lemon'],
  cream: ['#F6EBD5', 'charcoal', 'mint', 'lemon'],
  mint: ['#ACCCB2', 'charcoal', 'cream', 'lemon'],
  // Kitchen, 1972: avocado, harvest gold, rust, oat, pear
  avocado: ['#9CA336', 'black', 'oat', 'lemon'],
  harvest: ['#CB9933', 'black', 'oat', 'lemon'],
  rust: ['#AA3919', 'cream', 'oat', 'harvest'],
  oat: ['#EDE0C4', 'brown', 'pear', 'apricot'],
  pear: ['#D2C55C', 'brown', 'oat', 'apricot'],
  indigo: ['#393F88', 'cream', 'paper', 'apricot'],
  lagoon: ['#077D88', 'cream', 'sand', 'butter'],
  vermilion: ['#D23C21', 'cream', 'oat', 'butter'],
  lilac: ['#CCA7E1', 'black', 'paper', 'lemon'],
  copper: ['#975739', 'black', 'bone', 'duck'],
  // Jukebox and powder room: plum, wine, rose, orchid, blush, duck egg, lemon chiffon, paper
  plum: ['#773963', 'cream', 'paper', 'blush'],
  wine: ['#A62740', 'cream', 'paper', 'blush'],
  rose: ['#E68583', 'black', 'paper', 'lemon'],
  orchid: ['#C9799A', 'black', 'paper', 'lemon'],
  blush: ['#FFB496', 'brown', 'paper', 'lemon'],
  duck: ['#A2D6E2', 'charcoal', 'paper', 'lemon'],
  lemon: ['#F9DF89', 'brown', 'paper', 'duck'],
  paper: ['#F3E6DA', 'charcoal', 'blush', 'duck'],
} satisfies Record<string, [string, Ink, string, string]>;

export type Swatch = keyof typeof SWATCHES;

/** The near-whites: tiles inside a section may wear them, a band or a panel may not */
const PAPERS: Swatch[] = ['bone', 'parchment', 'sand', 'adobe', 'cream', 'oat', 'paper'];

type Look = [Swatch, Swatch, Swatch, Swatch, Swatch, Swatch];

/** The looks each section can wear, shades 0 to 5. All six differ, so no tile repeats the one around it or beside it */
export const LOOKS: Record<Family, Look[]> = {
  cv: [
    ['marigold', 'tomato', 'butter', 'parchment', 'moss', 'ochre'],
    ['ochre', 'moss', 'marigold', 'parchment', 'teal', 'butter'],
  ],
  projects: [
    ['tomato', 'flame', 'teal', 'leaf', 'butter', 'rust'],
    ['flame', 'rust', 'sage', 'bluebell', 'apricot', 'terracotta'],
    ['copper', 'indigo', 'butter', 'vermilion', 'duck', 'flame'],
  ],
  writing: [
    ['plum', 'denim', 'blush', 'duck', 'wine', 'orchid'],
    ['orchid', 'plum', 'lemon', 'mustard', 'lagoon', 'duck'],
    ['petrol', 'salmon', 'avocado', 'plum', 'lilac', 'mustard'],
    ['avocado', 'copper', 'plum', 'mint', 'lilac', 'blush'],
  ],
  stack: [
    ['wine', 'marigold', 'bone', 'ochre', 'mint', 'sage'],
    ['leaf', 'butter', 'mint', 'coral', 'parchment', 'avocado'],
    ['avocado', 'harvest', 'oat', 'petrol', 'rust', 'sage'],
    ['orchid', 'rose', 'tomato', 'leaf', 'terracotta', 'mint'],
    ['duck', 'marigold', 'butter', 'leaf', 'indigo', 'rose'],
  ],
  activity: [
    ['teal', 'navy', 'sand', 'marigold', 'flame', 'mint'],
    ['navy', 'coral', 'duck', 'sand', 'mustard', 'teal'],
    ['petrol', 'salmon', 'teal', 'cream', 'butter', 'mint'],
  ],
  experience: [
    ['denim', 'mustard', 'duck', 'sand', 'coral', 'teal'],
    ['bluebell', 'mustard', 'salmon', 'cream', 'wine', 'mint'],
    ['wine', 'navy', 'mustard', 'paper', 'plum', 'blush'],
  ],
  education: [
    ['lilac', 'leaf', 'apricot', 'adobe', 'terracotta', 'petrol'],
    ['rose', 'moss', 'lemon', 'adobe', 'sage', 'terracotta'],
    ['pear', 'rust', 'harvest', 'oat', 'leaf', 'avocado'],
  ],
};

/** Which shades of a section lie inside which: a panel or parent tile, by shade number, and what it holds. A cell
    is kept apart from these too, not only from its own tile */
const HOLDS: Record<Family, Record<number, number[]>> = {
  cv: { 5: [1, 2, 3, 4] },
  experience: { 0: [3, 2, 5] },
  projects: { 5: [1, 2, 3, 4] },
  writing: { 0: [2, 4, 1] },
  stack: { 0: [1, 2, 3, 4], 5: [1, 2, 3, 4] },
  activity: { 5: [1, 3, 4] },
  education: { 0: [3, 2, 1] },
};

/** Shades that sit straight on the page, as a band, a panel or a home tile: never a near-white */
const onPage = (family: Family, i: number) =>
  i === 0 || i === 5 || family === 'writing' || (family === 'projects') || (family === 'cv' && i === 4);

/** Light colours a cell can borrow when its own two would repeat a colour around it */
const SPARES: Swatch[] = ['bone', 'butter', 'mint', 'apricot', 'lemon', 'sage', 'duck', 'blush', 'marigold', 'paper'];

/** The page grounds in src/index.css, dark and light */
export const GROUNDS = ['#000000', '#FFFFFF'];

/** Sections whose main colours meet: on the home page at any width, and down the CV page */
const MEET: [Exclude<TileTone, 'white'>, Exclude<TileTone, 'white'>][] = [
  ['cv', 'writing'],
  ...(['projects-1', 'projects-2', 'projects-3', 'projects-4'] as const).flatMap(
    (p): [Exclude<TileTone, 'white'>, Exclude<TileTone, 'white'>][] => [['cv', p], ['writing', p], [p, 'stack'], [p, 'activity']],
  ),
  ['stack', 'activity'],
  ['cv', 'cv-5'],
  ['cv-5', 'experience'],
  ['experience', 'stack-5'],
  ['stack-5', 'projects-5'],
  ['projects-5', 'education'],
  // The CV page, top to bottom: band, Profile, Experience, Stack, Projects, Education, Certifications
  ['cv', 'writing'],
  ['writing', 'experience'],
  ['experience', 'stack'],
  ['stack', 'projects'],
  ['projects', 'education'],
  ['education', 'activity'],
];

/** The rules every pick passes. Contrast is WCAG's; distances are Euclidean in OKLab */
export const RULES = {
  text: 4.5, // any text on its tile or cell
  apart: 0.045, // between any two shades of a section
  meet: 0.07, // between colours of two sections that touch (MEET)
  cell: 0.045, // between a tile and the cells on it
  ground: 0.08, // between a band or panel and the page behind it
};

type Rgb = [number, number, number];

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const toHex = (c: Rgb) => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const linear = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : Math.pow((v / 255 + 0.055) / 1.055, 2.4));

export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = rgb(hex).map(linear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function distance(a: string, b: string) {
  const lab = (hex: string) => {
    const [r, g, bl] = rgb(hex).map(linear);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * bl);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * bl);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * bl);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  };
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

/** color-mix(in srgb, a p, b) */
const mix = (a: string, b: string, p: number) => {
  const [x, y] = [rgb(a), rgb(b)];
  return toHex(x.map((v, i) => Math.round(v * p + y[i] * (1 - p))) as Rgb);
};

/** The text colour for a background: the one its set pairs it with, or the first of the others that reads */
function inkOn(bg: string, preferred: Ink) {
  const order: Ink[] = [preferred, 'black', 'cream', 'white'];
  return INK[order.find(name => contrast(INK[name], bg) >= RULES.text) ?? 'white'];
}

/** A softer text colour where it still reads, else the text colour itself */
const soften = (fg: string, bg: string, p: number) => {
  const soft = mix(fg, bg, p);
  return contrast(soft, bg) >= RULES.text ? soft : fg;
};

export interface Shade {
  name: Exclude<TileTone, 'white'>;
  family: Family;
  swatch: Swatch;
  hex: { bg: string; fg: string; muted: string; body: string; cell: string; cellFg: string; cell2: string; cell2Fg: string };
}

function shade(family: Family, i: number, look: Look): Shade {
  const swatch = look[i];
  const [bg, ink, first, second] = SWATCHES[swatch] as [string, Ink, Swatch, Swatch];
  const fg = inkOn(bg, ink);
  const around = [bg, ...Object.entries(HOLDS[family]).filter(([, held]) => held.includes(i)).map(([parent]) => SWATCHES[look[Number(parent)]][0])];
  const clear = (name: Swatch, others: string[]) => others.every(other => distance(SWATCHES[name][0], other) >= RULES.cell);
  const choices = [first, second, ...SPARES];
  const one = choices.find(name => clear(name, around)) ?? first;
  const two = choices.find(name => clear(name, [...around, SWATCHES[one][0]])) ?? second;
  const [cell, cellInk] = SWATCHES[one] as [string, Ink, Swatch, Swatch];
  const [cell2, cell2Ink] = SWATCHES[two] as [string, Ink, Swatch, Swatch];
  return {
    name: (i ? `${family}-${i}` : family) as Shade['name'],
    family,
    swatch,
    hex: {
      bg,
      fg,
      muted: soften(fg, bg, 0.85),
      body: soften(fg, bg, 0.92),
      cell,
      cellFg: inkOn(cell, cellInk),
      cell2,
      cell2Fg: inkOn(cell2, cell2Ink),
    },
  };
}

const NAMES = Object.keys(LOOKS) as Family[];

export const worn = (family: Family, look: Look) => look.map((_, i) => shade(family, i, look));

/** What a pick gets wrong, as sentences; none means it can be used */
export function faults(shades: Shade[]): string[] {
  const out: string[] = [];
  for (const { name, family, swatch, hex: c } of shades) {
    const pairs: [string, string][] = [[c.fg, c.bg], [c.muted, c.bg], [c.body, c.bg], [c.cellFg, c.cell], [c.cell2Fg, c.cell2]];
    if (pairs.some(([fg, bg]) => contrast(fg, bg) < RULES.text)) out.push(`${name} (${swatch}): text`);
    if (Math.min(distance(c.bg, c.cell), distance(c.bg, c.cell2)) < RULES.cell) out.push(`${name} (${swatch}): cell like its tile`);
    if (c.cell === c.cell2) out.push(`${name} (${swatch}): cells alike`);
    if (onPage(family, Number(name.split('-')[1] ?? 0))) {
      if (PAPERS.includes(swatch)) out.push(`${name} (${swatch}): a panel in a paper colour`);
      if (GROUNDS.some(ground => distance(c.bg, ground) < RULES.ground)) out.push(`${name} (${swatch}): lost in the page`);
    }
  }
  for (const [family, panels] of Object.entries(HOLDS)) {
    for (const [parent, held] of Object.entries(panels)) {
      const named = (i: number | string) => shades.find(s => s.name === (Number(i) ? `${family}-${i}` : family));
      const panel = named(parent);
      for (const child of held.map(named)) {
        if (!panel || !child) continue;
        if (Math.min(distance(panel.hex.bg, child.hex.cell), distance(panel.hex.bg, child.hex.cell2)) < RULES.cell)
          out.push(`${child.name}: cell like the panel ${panel.name}`);
      }
    }
  }
  shades.forEach((a, i) => {
    for (const b of shades.slice(i + 1))
      if (a.family === b.family && distance(a.hex.bg, b.hex.bg) < RULES.apart) out.push(`${a.name} and ${b.name} alike`);
  });
  for (const [one, two] of MEET) {
    const a = shades.find(s => s.name === one);
    const b = shades.find(s => s.name === two);
    if (a && b && distance(a.hex.bg, b.hex.bg) < RULES.meet) out.push(`neighbours ${one} (${a.swatch}) and ${two} (${b.swatch}) alike`);
  }
  return out;
}

// Each print set chooses a look per section. The first also supplies the share cards and no-script colours.
export const PRINT_SETS: Record<Family, number>[] = [
  { cv: 0, projects: 0, writing: 0, stack: 2, activity: 1, experience: 0, education: 0 },
  { cv: 1, projects: 1, writing: 1, stack: 1, activity: 1, experience: 1, education: 2 },
  { cv: 0, projects: 2, writing: 2, stack: 0, activity: 0, experience: 0, education: 2 },
  { cv: 1, projects: 2, writing: 3, stack: 0, activity: 2, experience: 1, education: 1 },
  { cv: 0, projects: 0, writing: 3, stack: 4, activity: 1, experience: 0, education: 1 },
  { cv: 1, projects: 1, writing: 1, stack: 4, activity: 2, experience: 2, education: 0 },
  { cv: 0, projects: 2, writing: 0, stack: 3, activity: 0, experience: 1, education: 0 },
];

export function palette(set: Record<Family, number>, rand?: () => number) {
  return NAMES.flatMap(family => {
    const look = [...LOOKS[family][set[family]]] as Look;
    if (rand) {
      const seats = [look[1], look[2], look[4]];
      for (const i of [1, 2, 4]) look[i] = seats.splice(Math.floor(rand() * seats.length), 1)[0];
    }
    return worn(family, look);
  });
}

export const builtIn = () => palette(PRINT_SETS[0]);

export const variables = (shades: Shade[]) =>
  shades.flatMap(({ name, hex: c }) =>
    Object.entries({ '': c.bg, '-fg': c.fg, '-muted': c.muted, '-body': c.body, '-cell': c.cell, '-cellfg': c.cellFg, '-cell2': c.cell2, '-cell2fg': c.cell2Fg }).map(
      ([part, value]) => [`--t-${name}${part}`, value],
    ),
  );

/** The built-in values and one class per shade, written into every page's <head> */
export function stylesheet() {
  const shades = builtIn();
  const root = variables(shades).map(([k, v]) => `${k}:${v}`).join(';');
  const classes = shades
    .map(({ name: n }) => `.tone-${n}{--tile-bg:var(--t-${n});--tile-fg:var(--t-${n}-fg);--tile-muted:var(--t-${n}-muted);--tile-body:var(--t-${n}-body);--tile-cell:var(--t-${n}-cell);--tile-cell-fg:var(--t-${n}-cellfg);--tile-cell-2:var(--t-${n}-cell2);--tile-cell-2-fg:var(--t-${n}-cell2fg);--cell-bg:var(--t-${n}-cell);--cell-fg:var(--t-${n}-cellfg);--tile-line:var(--tile-edge)}`)
    .join('');
  return `:root{${root}}${classes}`;
}

/** A print set drawn at random, with its seating, as `:root` variables. `skip` keeps a fresh pull off the set
    already showing */
export function printCss(skip = -1) {
  // The browser's crypto source: Math.random can repeat itself across quick reloads of one tab
  const rand = () => {
    try {
      return crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
    } catch {
      return Math.random();
    }
  };
  let set = Math.floor(rand() * PRINT_SETS.length);
  if (set === skip) set = (set + 1) % PRINT_SETS.length;
  return { set, css: `:root{${variables(palette(PRINT_SETS[set], rand)).map(([k, v]) => `${k}:${v}`).join(';')}}` };
}

/** Runs in the browser, in <head>. Every page is repainted, so the pick holds as you move around the site and a
    reload draws anew. Nothing is stored. The designed look stays for the share cards and for no-script visits.
    Pull another print (shared/print.ts) redraws the same style element */
export function paint() {
  const { set, css } = printCss();
  const style = document.createElement('style');
  style.id = 'print';
  style.dataset.set = String(set);
  style.textContent = css;
  document.head.appendChild(style);
}

// ── Which section wears which shade ──

/** The nth item of a section takes the nth shade of this order, so neighbours never match */
const turnOf = (family: Family, order: number[], i: number) => {
  const n = order[i % order.length];
  return (n ? `${family}-${n}` : family) as TileTone;
};

export const projectTone = (i: number) => turnOf('projects', [1, 2, 3, 4, 0, 5], i);
/** A post keeps one shade on the home tile, on /writing and as its page's band */
export const postTone = (i: number) => turnOf('writing', [2, 4, 1], i);
/** Category panels take shades no post wears, a strong one between the two quiet ones so neighbours differ */
export const categoryTone = (i: number) => turnOf('writing', [5, 0, 3], i);
export const stackTone = (i: number) => turnOf('stack', [1, 2, 4, 3, 1, 2, 4, 3], i);
