import { Colors, reducedMotion } from './draw';

// Clouds for a game's sky, as flat tiles: each is two or three rounded bars stacked, the widest at the base,
// filled in the muted colour with no outline. Each is built from a fixed seed, so it keeps its shape. Far
// clouds are small, faint and slow and shift least as the camera moves; near ones are larger and firmer

type Bar = { x: number; y: number; w: number; h: number };

interface Cloud {
  bars: Bar[];
  /** Share of a lap where it starts, and its base line as a share of the stage height */
  at: number;
  y: number;
  /** Pixels per unit at a 700px stage, drift in px/s, strength, and how much it shifts per metre the camera moves */
  scale: number;
  speed: number;
  alpha: number;
  parallax: number;
  span: number;
}

// A small seeded generator, so each cloud keeps its shape on every frame and every visit
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A wide bar on the base, then one or two narrower bars stepped up on it, off centre */
function shape(seed: number, span: number): Pick<Cloud, 'bars' | 'span'> {
  const rand = seeded(seed);
  const h = 0.42;
  const bars: Bar[] = [{ x: 0, y: -h, w: span, h }];
  let left = 0;
  let width = span;
  const tiers = 1 + Math.round(rand());
  for (let tier = 1; tier <= tiers; tier++) {
    const w = width * (0.45 + rand() * 0.2);
    left += (width - w) * (0.2 + rand() * 0.6);
    width = w;
    bars.push({ x: left, y: -h * (tier + 1) + 0.04 * tier, w, h });
  }
  return { bars, span };
}

const CLOUDS: Cloud[] = [
  // Far: high, small and faint
  { ...shape(11, 3), at: 0.05, y: 0.15, scale: 16, speed: 3.5, alpha: 0.3, parallax: 1.5 },
  { ...shape(23, 2.2), at: 0.58, y: 0.25, scale: 13, speed: 3, alpha: 0.28, parallax: 1.2 },
  // Middle distance
  { ...shape(5, 2.8), at: 0.32, y: 0.38, scale: 22, speed: 6, alpha: 0.48, parallax: 3 },
  // Near: the largest, the one the eye takes first
  { ...shape(42, 4), at: 0.78, y: 0.3, scale: 30, speed: 9, alpha: 0.7, parallax: 5 },
];

/**
 * The sky behind the game. `sky` picks an arrangement; `camLeft` is the camera's left edge in metres,
 * for parallax; `strength` fades the whole sky. Under reduced motion the clouds hold still
 */
export function drawClouds(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  colors: Colors,
  now: number,
  { sky = 0, camLeft = 0, strength = 1 }: { sky?: number; camLeft?: number; strength?: number } = {},
) {
  const fit = Math.max(0.6, W / 700);
  const seconds = reducedMotion() ? 0 : now / 1000;
  ctx.fillStyle = colors.muted;
  CLOUDS.forEach((cloud, i) => {
    // Each sky moves every cloud along its lap and a little up or down, by an amount fixed per game
    const shift = seeded(sky * 97 + i * 13);
    const c = { ...cloud, at: (cloud.at + sky * 0.37 + shift() * 0.3) % 1, y: cloud.y + (shift() - 0.5) * 0.08, alpha: cloud.alpha * strength };
    const k = c.scale * fit;
    const wide = (c.span + 1) * k;
    const lap = W + wide;
    const x = ((((c.at * lap + seconds * c.speed * fit - camLeft * c.parallax) % lap) + lap) % lap) - wide + 0.5 * k;

    // One path for every bar, filled once, so where bars overlap the cloud stays one flat shade
    const body = new Path2D();
    for (const b of c.bars) {
      if (body.roundRect) body.roundRect(b.x, b.y, b.w, b.h, 0.14);
      else body.rect(b.x, b.y, b.w, b.h);
    }
    ctx.save();
    ctx.translate(x, c.y * H);
    ctx.scale(k, k);
    ctx.globalAlpha = c.alpha * 0.4;
    ctx.fill(body);
    ctx.restore();
  });
}
