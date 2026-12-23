import { DragEvent, MouseEvent, PointerEvent, RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { tilt } from '../../shared/liveTiles';
import { move, nextSize, restore, Slot } from './arrange';

const KEY = 'start-layout'; // index.html reads it too
const HOLD = 500;
const SIZE_NAMES = { s1: 'small', m2: 'medium', w4: 'wide', w8: 'full width' };

/** A tile's name in the layout, from its id in the page: "tile-sieve" is "sieve" */
const idOf = (tile: Element) => tile.id.replace('tile-', '');
const tileAt = (target: Element | null) => target?.closest<HTMLElement>('.start .tiles > .t') ?? null;

/**
 * The start screen the visitor's way, as on a Windows phone: press and hold a tile (or press Arrange), then drag
 * it, or move and resize it from the bar. The order is the page's real order, so the keyboard and screen readers
 * follow it, and it is kept in this browser
 */
export function useArrange(grid: RefObject<HTMLElement | null>, defaults: Slot[]) {
  const [slots, setSlots] = useState(defaults);
  // The tile being arranged, or null when the tiles are links as usual
  const [selected, setSelected] = useState<string | null>(null);
  const arranging = selected !== null;
  const hold = useRef<number | undefined>(undefined);
  const drag = useRef<{ tile: HTMLElement; x: number; y: number; moved: boolean } | null>(null);
  const touch = useRef(false);
  // Where each tile was before a change, so it can glide to its new place
  const before = useRef<Map<string, { x: number; y: number }> | null>(null);

  const tiles = () => [...(grid.current?.querySelectorAll<HTMLElement>(':scope > .t') ?? [])];

  // The built page has the usual order; a saved one is put in before the tiles are shown (index.html hides them)
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setSlots(restore(JSON.parse(saved), defaults));
    } catch {
      // Storage blocked or unreadable: the usual order stands
    }
    delete document.documentElement.dataset.arranged;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const tile of tiles()) {
      const old = was.get(tile.id);
      const x = (old?.x ?? 0) - tile.offsetLeft;
      const y = (old?.y ?? 0) - tile.offsetTop;
      if (old && !calm && (x || y)) tile.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: 280, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
    }
    tiles().find(tile => idOf(tile) === selected)?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slots]);

  useEffect(() => {
    if (!arranging) return;
    const leave = (event: KeyboardEvent) => event.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', leave);
    return () => window.removeEventListener('keydown', leave);
  }, [arranging]);
  useEffect(() => () => window.clearTimeout(hold.current), []);

  const change = (next: Slot[], dropped?: { tile: HTMLElement; x: number; y: number }) => {
    before.current = new Map(tiles().map(tile => [tile.id, {
      x: tile.offsetLeft + (tile === dropped?.tile ? dropped.x : 0),
      y: tile.offsetTop + (tile === dropped?.tile ? dropped.y : 0),
    }]));
    setSlots(next);
    try {
      if (next === defaults) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage blocked: the layout lasts for this visit
    }
  };

  const letGo = () => {
    window.clearTimeout(hold.current);
    const held = drag.current;
    drag.current = null;
    if (held) {
      held.tile.style.translate = '';
      delete held.tile.dataset.dragging;
    }
    return held;
  };

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      touch.current = event.pointerType === 'touch';
      const tile = tileAt(event.target as Element);
      if (!tile || event.button !== 0 || !event.isPrimary || (event.target as Element).closest('dialog')) return;
      letGo();
      if (!arranging) {
        tilt(event);
        hold.current = window.setTimeout(() => {
          drag.current = null;
          setSelected(idOf(tile));
        }, HOLD);
      }
      // A finger scrolls the page unless it is on the chosen tile (touch-action in arrange.css)
      if (!arranging || !touch.current || idOf(tile) === selected) drag.current = { tile, x: event.clientX, y: event.clientY, moved: false };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const held = drag.current;
      if (!held) return;
      const x = event.clientX - held.x;
      const y = event.clientY - held.y;
      if (!held.moved && Math.hypot(x, y) < 8) return;
      window.clearTimeout(hold.current);
      if (!arranging) return;
      if (!held.moved) {
        held.moved = true;
        held.tile.dataset.dragging = '';
        event.currentTarget.setPointerCapture(event.pointerId);
        setSelected(idOf(held.tile));
      }
      held.tile.style.translate = `${x}px ${y}px`;
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      // The bar and the dragged tile let the pointer through (arrange.css), so this finds the tile under it
      const target = drag.current?.moved ? tileAt(document.elementFromPoint(event.clientX, event.clientY)) : null;
      const held = letGo();
      if (!held || !target || target === held.tile) return;
      change(move(slots, idOf(held.tile), slots.findIndex(slot => slot.id === idOf(target))), {
        tile: held.tile, x: event.clientX - held.x, y: event.clientY - held.y,
      });
    },
    onPointerCancel: letGo,
    // While arranging, pressing a tile chooses it instead of opening it. Enter on a focused tile lands here too
    onClickCapture(event: MouseEvent<HTMLElement>) {
      if (!arranging || (event.target as Element).closest('dialog')) return;
      event.preventDefault();
      event.stopPropagation();
      const tile = tileAt(event.target as Element);
      if (tile) setSelected(idOf(tile));
    },
    onDragStart: (event: DragEvent) => arranging && event.preventDefault(),
    // A long press by touch arranges; the browser's own link menu would cover it
    onContextMenu: (event: MouseEvent) => touch.current && tileAt(event.target as Element) && event.preventDefault(),
  };

  const index = slots.findIndex(slot => slot.id === selected);
  return { slots, selected, arranging, handlers, index, slot: slots[index] as Slot | undefined, setSelected, change, reset: () => change(defaults) };
}

/** The bar for the chosen tile. Every drag has a button here that does the same */
export function ArrangeBar({ arrange, name }: { arrange: ReturnType<typeof useArrange>; name: string }) {
  const { slots, slot, index, change, reset, setSelected } = arrange;
  if (!slot) return null;
  const resize = (step: 1 | -1) => {
    const size = nextSize(slot, step);
    return size && (() => change(slots.map(s => (s === slot ? { ...s, size } : s))));
  };
  const actions: [string, (() => void) | null][] = [
    ['Smaller', resize(-1)],
    ['Bigger', resize(1)],
    ['Earlier', index > 0 ? () => change(move(slots, slot.id, index - 1)) : null],
    ['Later', index < slots.length - 1 ? () => change(move(slots, slot.id, index + 1)) : null],
  ];
  return (
    <div className="arrange-bar" role="group" aria-label="Arrange the tiles">
      <p role="status">
        <b>{name}</b> {SIZE_NAMES[slot.size]}, {index + 1} of {slots.length}
      </p>
      <div className="arrange-actions">
        {/* aria-disabled, not disabled: a button that runs out keeps the keyboard's place */}
        {actions.map(([label, run]) => (
          <button key={label} type="button" aria-disabled={!run} onClick={() => run?.()}>{label}</button>
        ))}
      </div>
      <div className="arrange-end">
        <button type="button" onClick={reset}>Reset</button>
        <button type="button" className="arrange-done" onClick={() => { setSelected(null); document.getElementById('arrange')?.focus({ preventScroll: true }); }}>Done</button>
      </div>
    </div>
  );
}
