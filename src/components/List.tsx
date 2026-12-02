import { ComponentProps, CSSProperties, ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { preloadRoute } from '../lib/routes';
import { navigateWithTransition } from '../lib/viewTransition';

const appear = (delay: number) => ({ '--appear-delay': `${delay}ms` }) as CSSProperties;

/**
 * North-east arrow after a link, drawn like the shedsgns.me icon. It marks a link that leaves
 * the site (and project titles); the underline stays on the text, not the arrow.
 */
export function Arrow({ newTab = false }: { newTab?: boolean }) {
  return (
    <>
      {/* Takes no room at rest, so "GitHub." never reads "GitHub  ."; the box opens on hover or focus */}
      <span
        aria-hidden="true"
        className="inline-block w-0 group-hover:w-[0.92em] group-focus-visible:w-[0.92em] overflow-x-clip align-baseline whitespace-nowrap leading-none transition-[width] duration-200 motion-reduce:transition-none"
      >
        <svg
          viewBox="0 0 22 22"
          fill="none"
          className="inline-block w-[0.62em] h-[0.62em] ml-[0.3em] text-ink opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity motion-reduce:transition-none"
        >
          <path
            d="M3.14 18.86 17.38 4.62M18.86 18.86V7.96c0-2.66-2.16-4.82-4.82-4.82H3.14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );
}

/**
 * An internal link that changes page with a view transition (lib/viewTransition.ts) and warms the next
 * page's chunk on hover or focus. With `travel`, the link's title moves into the new page's heading.
 * Modified clicks (new tab, new window) and the current page behave as ordinary links.
 */
export function TransitionLink({
  to,
  travel = false,
  beforeChange,
  onClick,
  ...props
}: Omit<ComponentProps<typeof Link>, 'to'> & { to: string; travel?: boolean; beforeChange?: () => void }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const warm = () => preloadRoute(to);

  return (
    <Link
      {...props}
      to={to}
      onPointerEnter={warm}
      onFocus={warm}
      onClick={e => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (to === pathname) {
          beforeChange?.();
          return;
        }
        e.preventDefault();
        const link = e.currentTarget;
        // A tile (data-band) grows into the band of the page it opens; a band's Start shrinks back into its tile
        const band = link.closest<HTMLElement>('.band');
        // The tile is the link, or the parent tile a link sits in; a link to a section lands there without a morph
        const tile = to.includes('#') ? null : link.closest<HTMLElement>('[data-band]');
        const morph = tile
          ? { from: tile, to: '.band' }
          : band?.dataset.tile && link.classList.contains('band-start')
            ? { from: band, to: `#tile-${band.dataset.tile}` }
            : undefined;
        navigateWithTransition(navigate, to, travel && !morph ? (link.querySelector<HTMLElement>('.link-line') ?? link) : null, beforeChange, morph);
      }}
    />
  );
}

/** Internal route or external URL, both wearing the hairline underline; external URLs get the arrow.
    `travel` carries an internal link's title into the page it opens */
export function TextLink({ to, arrow, travel, children }: { to: string; arrow?: boolean; travel?: boolean; children: ReactNode }) {
  const external = /^https?:/.test(to);
  const withArrow = arrow ?? external;
  const body = withArrow ? (
    <>
      <span className="link-line">{children}</span>
      <Arrow newTab={external} />
    </>
  ) : (
    children
  );
  const className = withArrow ? 'group' : 'link-line';

  if (external || to.startsWith('mailto:')) {
    return (
      <a href={to} className={className} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {body}
      </a>
    );
  }
  return (
    <TransitionLink to={to} travel={travel} className={className}>
      {body}
    </TransitionLink>
  );
}

export { appear };
