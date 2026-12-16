import type { ComponentType } from 'react';

// Each game loads on demand, so the page carries only the one in play. The home page's Play tile reads the names
export const GAMES: { id: string; name: string; hint: string; load: () => Promise<{ default: ComponentType }> }[] = [
  { id: 'freekick', name: 'Free kick', hint: 'Ten kicks at goal', load: () => import('./FreeKick') },
  { id: 'keepyuppy', name: 'Keepy-uppy', hint: 'Keep the ball up', load: () => import('./KeepyUppy') },
  { id: 'hurdles', name: 'Hurdles', hint: 'Clear the hurdles', load: () => import('./Hurdles') },
  { id: 'kite', name: 'Kite', hint: 'Fly it high', load: () => import('./Kite') },
];
