// Drawing shared by every game: one figure built from flat rounded shapes, the ball, and the ground.
// World units are metres with y up; a View maps them onto the canvas in CSS pixels.

export type Pt = [number, number];

export interface Colors {
  ink: string;
  muted: string;
  bg: string;
}

/** The colours in force where the game is drawn, so a stage inside a tile draws in that tile's ink */
export function readColors(el?: Element | null): Colors {
  const style = getComputedStyle(el ?? document.documentElement);
  const get = (name: string) => style.getPropertyValue(name).trim();
  return { ink: get('--color-ink'), muted: get('--color-muted'), bg: get('--color-bg') };
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The figure's proportions in metres
export const HEAD_R = 0.17;
export const THIGH = 0.4;
export const SHIN = 0.38;
export const UPPER_ARM = 0.29;
export const FOREARM = 0.27;
export const HIP = 0.76;
export const TORSO = 0.52;

/** Two-bone reach: the middle joint for a limb from a to b, bending to one side (+1 or -1) */
export function joint(a: Pt, b: Pt, l1: number, l2: number, side: number): Pt {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const d = Math.min(len, l1 + l2 - 1e-4);
  const ux = dx / len;
  const uy = dy / len;
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return [a[0] + ux * along - uy * h * side, a[1] + uy * along + ux * h * side];
}

/** Clamp a target to what a limb of total length len can reach from its root */
export function reach(root: Pt, target: Pt, len: number): Pt {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const d = Math.hypot(dx, dy);
  return d <= len ? target : [root[0] + (dx / d) * len, root[1] + (dy / d) * len];
}

export interface Pose {
  hip: Pt;
  /** Lean of the torso, in metres of shoulder offset along the facing direction */
  lean?: number;
  /** Near foot first, then the far one; same for hands */
  feet: [Pt, Pt];
  hands: [Pt, Pt];
  /** +1 facing right, -1 facing left */
  dir: number;
}

export interface Pen {
  ctx: CanvasRenderingContext2D;
  colors: Colors;
  /** Pixels per metre */
  s: number;
  lw: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  line: (pts: Pt[], color: string, width?: number, alpha?: number) => void;
  figure: (pose: Pose, alpha?: number) => void;
  ball: (x: number, y: number, r: number, spin: number) => void;
  grass: (left: number, right: number, spacing?: number) => void;
}

/** A pen for one frame: world-to-canvas mapping plus the shared drawing routines */
export function makePen(ctx: CanvasRenderingContext2D, colors: Colors, s: number, left: number, groundY: number): Pen {
  const X = (x: number) => (x - left) * s;
  const Y = (y: number) => groundY - y * s;
  const lw = Math.min(2.2, Math.max(1.3, 0.06 * s));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const line = (pts: Pt[], color: string, width = lw, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  // A filled rounded square centred on (cx, cy) in canvas pixels
  const tile = (cx: number, cy: number, side: number, radius: number) => {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - side / 2, cy - side / 2, side, side, radius);
    else ctx.rect(cx - side / 2, cy - side / 2, side, side);
    ctx.fill();
  };

  // Limbs are capsules, the torso a thicker one, the head a rounded square: one flat shape language with the
  // tiles around the stage
  const limbW = Math.max(2.6, 0.1 * s);
  const bodyW = Math.max(4.4, 0.19 * s);
  const figure = (pose: Pose, alpha = 1) => {
    const { hip, dir, feet, hands } = pose;
    const lean = pose.lean ?? 0;
    const shoulder: Pt = [hip[0] + lean * dir, hip[1] + TORSO];
    const neck: Pt = [shoulder[0] + lean * 0.3 * dir, shoulder[1] + 0.09];
    const head: Pt = [neck[0] + lean * 0.15 * dir, neck[1] + HEAD_R + 0.06];
    // Knees bend toward where it faces, elbows away from it
    const limb = (root: Pt, end: Pt, a: number, b: number, bend: number, a2: number) => {
      const tip = reach(root, end, a + b);
      line([root, joint(root, tip, a, b, bend), tip], colors.ink, limbW, a2);
    };
    // Far side first and in half-tone, so the near limbs read in front
    limb(hip, feet[1], THIGH, SHIN, dir, 0.45 * alpha);
    limb(shoulder, hands[1], UPPER_ARM, FOREARM, -dir, 0.45 * alpha);
    line([hip, shoulder], colors.ink, bodyW, alpha);
    limb(hip, feet[0], THIGH, SHIN, dir, alpha);
    limb(shoulder, hands[0], UPPER_ARM, FOREARM, -dir, alpha);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colors.ink;
    const side = HEAD_R * 2.1 * s;
    tile(X(head[0]), Y(head[1]), side, side * 0.3);
    ctx.globalAlpha = 1;
  };

  // A solid disc with one small square on it, turning with the spin
  const ball = (x: number, y: number, radius: number, spin: number) => {
    const r = Math.max(3.2, radius * s);
    const bx = X(x);
    const by = Math.min(Y(y), Y(0) - r);
    ctx.fillStyle = colors.ink;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    // A ring in the stage colour keeps the ball apart from the figure when they touch
    ctx.strokeStyle = colors.bg;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = colors.bg;
    const side = r * 0.55;
    tile(bx + Math.cos(spin) * r * 0.38, by + Math.sin(spin) * r * 0.38, side, side * 0.3);
  };

  // The ground: a flat band under the line, with short marks fixed to the world so a camera move reads as
  // travel
  const grass = (left: number, right: number, spacing = 3.3) => {
    // A bad camera (zero scale, so an endless view) must never turn into an endless loop
    if (!Number.isFinite(left) || !Number.isFinite(right) || right - left > 2000) return;
    const y0 = Y(0);
    ctx.fillStyle = colors.muted;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(X(left - 1), y0, X(right + 1) - X(left - 1), ctx.canvas.height);
    ctx.globalAlpha = 1;
    line([[left - 1, 0], [right + 1, 0]], colors.muted, 2);
    ctx.globalAlpha = 0.5;
    for (let x = Math.floor(left / spacing) * spacing; x < right + spacing; x += spacing) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(X(x), y0 + 5, Math.max(6, 0.3 * s), 3, 1.5);
      else ctx.rect(X(x), y0 + 5, Math.max(6, 0.3 * s), 3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  return { ctx, colors, s, lw, X, Y, line, figure, ball, grass };
}

/** A runner's or walker's legs and arms for a point in the stride, phase 0..1 per full cycle */
export function stridePose(x: number, phase: number, opts: { lift?: number; reachLen?: number; hipY?: number; arms?: number } = {}): Pose {
  const lift = opts.lift ?? 0.22;
  const len = opts.reachLen ?? 0.42;
  const hipY = opts.hipY ?? HIP;
  const arms = opts.arms ?? 0.35;
  const foot = (p: number): Pt => {
    const a = p * Math.PI * 2;
    // Forward half of the cycle the foot swings through the air; the back half it is planted
    const fx = -Math.cos(a) * len;
    const fy = Math.max(0, Math.sin(a)) * lift;
    return [x + fx, fy];
  };
  const hand = (p: number): Pt => [x - Math.cos(p * Math.PI * 2) * arms * 0.7, hipY + 0.2 + Math.abs(Math.sin(p * Math.PI * 2)) * 0.04];
  return {
    hip: [x, hipY + Math.abs(Math.sin(phase * Math.PI * 4)) * 0.03],
    dir: 1,
    lean: 0.06 + lift * 0.2,
    feet: [foot(phase), foot(phase + 0.5)],
    hands: [hand(phase + 0.5), hand(phase)],
  };
}

const BEST_PREFIX = 'games-best-';

export function readBest(id: string): number | null {
  try {
    const raw = window.localStorage.getItem(BEST_PREFIX + id);
    return raw === null ? null : Number(raw) || 0;
  } catch {
    return null;
  }
}

export function saveBest(id: string, value: number) {
  try {
    window.localStorage.setItem(BEST_PREFIX + id, String(value));
  } catch {
    // Private windows can refuse storage; the best score then lasts only for this visit
  }
}

/**
 * The best score, kept live: as soon as a run passes it, the best climbs with the score and is saved
 * straight away, so a closed tab never loses it. offer() returns true once per run, at the moment an
 * earlier best is passed, so the game can say so
 */
export function liveBest(id: string) {
  return {
    value: null as number | null,
    /** The best when this run began */
    before: null as number | null,
    passed: false,
    load() {
      this.value = readBest(id);
      this.before = this.value;
    },
    begin() {
      this.before = this.value;
      this.passed = false;
    },
    offer(score: number) {
      if (score <= 0 || (this.value !== null && score <= this.value)) return false;
      this.value = score;
      saveBest(id, score);
      if (this.passed) return false;
      this.passed = true;
      return this.before !== null && this.before > 0;
    },
  };
}
