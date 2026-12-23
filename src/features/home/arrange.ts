// The visitor's own order and sizes for the home tiles. Plain TypeScript with no imports, so Node can test it
// directly (arrange.test.ts)

export type Size = 's1' | 'm2' | 'w4' | 'w8';
export interface Slot {
  id: string;
  size: Size;
}

/** The sizes a tile's content works at, smallest first. A tile missing here takes the first three; Contact keeps its one size */
const SIZES: Record<string, Size[]> = {
  about: ['w4', 'w8'],
  writing: ['m2', 'w4'],
  stack: ['m2', 'w4'],
  contact: ['w8'],
};
const sizesOf = (id: string) => SIZES[id] ?? ['s1', 'm2', 'w4'];

/** What was saved, made safe: tiles that no longer exist are dropped, new ones join the end, an unknown size goes back to its default */
export function restore(saved: unknown, defaults: Slot[]): Slot[] {
  const kept = new Map<string, Slot>();
  for (const entry of Array.isArray(saved) ? saved : []) {
    const base = defaults.find(slot => slot.id === entry?.id);
    if (base && !kept.has(base.id)) kept.set(base.id, { id: base.id, size: sizesOf(base.id).includes(entry.size) ? entry.size : base.size });
  }
  return [...kept.values(), ...defaults.filter(slot => !kept.has(slot.id))];
}

/** Puts a tile at a place in the order; past either end it stays at that end */
export function move(slots: Slot[], id: string, to: number): Slot[] {
  const tile = slots.find(slot => slot.id === id);
  if (!tile) return slots;
  const rest = slots.filter(slot => slot !== tile);
  rest.splice(Math.max(0, Math.min(to, rest.length)), 0, tile);
  return rest;
}

/** The next size up (1) or down (-1), or null when there is none */
export function nextSize({ id, size }: Slot, step: 1 | -1): Size | null {
  const sizes = sizesOf(id);
  return sizes[sizes.indexOf(size) + step] ?? null;
}
