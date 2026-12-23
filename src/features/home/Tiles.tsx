import { CSSProperties, MouseEvent, PointerEvent, ReactNode, RefObject, useEffect, useRef, useState } from 'react';

import { BLOG_POSTS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO, PROJECTS } from '../../constants';
import { careerMonths } from '../../lib/career';
import { summarize } from '../../lib/activity';
import { useActivity } from '../activity/useActivity';
import { sinceWords, useLastPush } from '../../shared/github';
import { SKILL_COUNT, STACK_GROUPS } from '../stack/stack';
import { postTone } from '../../lib/palette';
import { StackSpotlight } from '../stack/StackSpotlight';
import { useTicker } from '../../shared/useTicker';
import { formatPostDate, scrollToSection } from '../../lib/utils';
import { firstSentence, postTile, postTitle } from '../writing/Blog';
import { Project, TileTone } from '../../types';
import { TransitionLink } from '../../shared/List';
import { Stamp } from './Stamp';
import { EmailCopy } from '../../shared/EmailCopy';
import { ProjectMark } from '../projects/ProjectMark';
import { ThemeToggle } from '../../shared/ThemeToggle';
import { pullPrint, pullSheet } from '../../shared/print';
import { announce } from '../../shared/Notice';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { GAMES } from '../play/list';


// The tiles turn in once per page load; coming back to the home page later shows them still

const tone = (name: TileTone) => `tone-${name}`;

/**
 * The back of a tile: one more fact, printed in reverse (the tile's ink as the ground, its colour as the type). Tiles turn over one at a time on the
 * live-tile clock (Tiles below); the back is decoration, so it is hidden from screen readers, and the front's
 * text stays in the page while it shows
 */
function Back({ k, big, note, sum }: { k: string; big?: ReactNode; note?: ReactNode; sum?: string }) {
  return (
    <span className="t-back" aria-hidden="true">
      <span className="t-back-k">{k}</span>
      {big !== undefined && <span className="t-back-big">{big}</span>}
      {note && <span className="t-back-note">{note}</span>}
      {sum && <span className="t-back-note t-back-sum">{sum}</span>}
    </span>
  );
}

/** A press tilts the tile toward the finger: --rx and --ry for `.t:active` in src/index.css */
export function tilt(event: PointerEvent) {
  const tile = (event.target as HTMLElement).closest<HTMLElement>('.t');
  if (!tile) return;
  const box = tile.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  tile.style.setProperty('--rx', `${(-y * 12).toFixed(1)}deg`);
  tile.style.setProperty('--ry', `${(x * 12).toFixed(1)}deg`);
}

function AboutTile() {
  return (
    <TransitionLink to="/cv" id="tile-about" data-band="about" className={`t w8 ${tone('cv')}`}>
      <span className="t-about">
        {PERSONAL_INFO.about.length ? (
          PERSONAL_INFO.about.map(para => (
            <span key={para} className="t-about-para">
              {/* Odd pieces of the split are the **names** */}
              {para.split('**').map((piece, i) => (i % 2 ? <b key={i}>{piece}</b> : piece))}
            </span>
          ))
        ) : (
          <span className="t-about-line">{PERSONAL_INFO.headline}</span>
        )}
      </span>
      <CareerArt />
      <span className="t-lab">Read my CV</span>
      <Back k={PERSONAL_INFO.role} big={`since ${PERSONAL_INFO.since.slice(0, 4)}`} />
    </TransitionLink>
  );
}

/* The CV tile's picture of the work: a dot for every month I've worked, a row a year, January on the left,
   read from the CV's own experience periods. A ring marks the month a job began, with the company named at
   that row's end; a month between jobs is a hollow dot. One set of dots, and every dot is true */
const CAREER = careerMonths(EXPERIENCES, CV_UPDATED || new Date().toISOString());
const PITCH = 24;
const ROW = 28;

function CareerArt() {
  if (!CAREER.length) return null;
  const first = CAREER[0].year;
  const years = CAREER.at(-1)!.year - first + 1;
  const height = years * ROW + 30;
  const x = (month: number) => 52 + month * PITCH;
  const y = (year: number) => 14 + (year - first) * ROW;
  const starts = CAREER.filter(m => m.start);
  return (
    <svg className="t-pipeline" viewBox={`0 0 500 ${height}`} aria-hidden="true" preserveAspectRatio="xMaxYMid meet">
      {Array.from({ length: years }, (_, i) => (
        <text key={i} x={0} y={y(first + i) + 5} className="t-career-year">
          {first + i}
        </text>
      ))}
      {CAREER.map(m =>
        m.company ? (
          <circle key={`${m.year}-${m.month}`} cx={x(m.month)} cy={y(m.year)} r={6} />
        ) : (
          <circle key={`${m.year}-${m.month}`} cx={x(m.month)} cy={y(m.year)} r={4.5} className="t-career-gap" />
        ),
      )}
      {starts.map(m => (
        <circle key={`ring-${m.year}`} cx={x(m.month)} cy={y(m.year)} r={10} className="t-career-gap" />
      ))}
      {starts.map(m => (
        <text key={`co-${m.year}`} x={x(11) + 20} y={y(m.year) + 4.5} className="t-career-co">
          {m.company}
        </text>
      ))}
      <text x={0} y={height - 4} className="t-career-note">
        A dot for each month I&apos;ve worked
      </text>
    </svg>
  );
}

/** stepboard's tile: its own board, with the taken branch solid and the skipped one dashed */
function WiresArt() {
  return (
    <span className="t-art t-wires" aria-hidden="true">
      <svg viewBox="0 0 120 80" preserveAspectRatio="none">
        <path d="M14 40 C40 40 40 16 64 16 L104 16" className="wire-on" />
        <path d="M14 40 C40 40 40 64 64 64 L104 64" className="wire-off" />
        <path d="M14 40 C40 40 40 16 64 16 L104 16" className="wire-token" />
        <rect x="4" y="32" width="20" height="16" rx="4" className="node-on" />
        <rect x="56" y="8" width="20" height="16" rx="4" className="node-on" />
        <rect x="56" y="56" width="20" height="16" rx="4" className="node-off" />
        <rect x="96" y="8" width="20" height="16" rx="4" className="node-on" />
      </svg>
    </span>
  );
}

/** nook's tile: its four windows, tiled the way nook splits the newest space in half */
function PanesArt({ open }: { open: number }) {
  return (
    <span className={`t-art t-panes panes-${open}`} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export function ProjectTile({ project, tick, still }: { project: Project; tick: number; still: boolean }) {
  const pushed = useLastPush(project.link);
  const art =
    project.id === 'stepboard' ? <WiresArt /> : project.id === 'nook' ? <PanesArt open={still ? 4 : (tick % 4) + 1} /> : null;

  // Hidden from screen readers, which get the full summary and result beside it
  const short = project.short && <span className="t-short" aria-hidden="true">{project.short}</span>;

  return (
    <TransitionLink
      to={`/work/${project.id}`}
      id={`tile-${project.id}`}
      data-band={project.id}
      className={`t m2 t-proj ${tone(project.tile)}`}
    >
      <ProjectMark project={project} className="t-mark" />
      {art ? (
        <>
          {art}
          <span className="t-lab t-lab-sum">
            <span>{project.title}</span>
            <span className="t-sm">{project.summary}</span>
            {short}
          </span>
        </>
      ) : (
        <span className="face">
          <span className="t-name">{project.title}</span>
          <span className="t-sm">{project.summary}</span>
          {project.figure && project.figureNote && <span className="t-result">{project.figure} {project.figureNote}</span>}
          {short}
        </span>
      )}
      {pushed && <span className="t-k" aria-hidden="true"><span className="t-pushed">pushed </span>
          {sinceWords(pushed)}</span>}
      <Back
        k="Built with"
        big={project.figure ?? project.title}
        note={project.figure ? project.tech.join(', ') : `${project.tech.join(', ')}. ${project.outcome ?? ''}`.trim()}
        sum={project.summary}
      />
    </TransitionLink>
  );
}

/** Scrolls to a section of the home page, keeping a real #anchor for new tabs */
function SectionTile({ to, id, className, children }: { to: string; id?: string; className: string; children: ReactNode }) {
  const go = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    scrollToSection(to);
    history.replaceState(history.state, '', `#${to}`);
  };
  return (
    <a href={`${import.meta.env.BASE_URL}#${to}`} id={id} className={className} onClick={go}>
      {children}
    </a>
  );
}

/** Writing, as a parent tile holding the newest posts as smaller tiles: one leading, two beside it */
function WritingTile() {
  if (!BLOG_POSTS.length) return null;
  const latest = BLOG_POSTS.slice(0, 3);
  return (
    <div id="tile-writing" data-band="writing" className={`t w4 nest ${tone('writing')}`}>
      <TransitionLink to="/writing" className="nest-head">
        <span className="nest-title">Writing</span>
        {BLOG_POSTS.length > 1 && <span className="nest-more">All {BLOG_POSTS.length} posts</span>}
      </TransitionLink>
      <ul className="nest-posts">
        {latest.map((post, n) => (
          <li key={post.slug}>
            <TransitionLink to={`/blog/${post.slug}`} id={`tile-${postTile(post.slug)}`} data-band={postTile(post.slug)} className={`sub ${tone(postTone(n))}`}>
              <span className="sub-k">
                {post.category}, <time dateTime={post.date}>{formatPostDate(post.date, 'long')}</time>
              </span>
              <span className="sub-title">{postTitle(post)}</span>
              <span className="sub-text">{firstSentence(post.excerpt)}</span>
            </TransitionLink>
          </li>
        ))}
      </ul>
      <Back k="Writing" big={BLOG_POSTS.length} note={`${BLOG_POSTS.length === 1 ? 'post' : 'posts'}, the newest on ${formatPostDate(BLOG_POSTS[0].date, 'long')}`} />
    </div>
  );
}

/** The last five weeks of GitHub contributions, a square a day, read live from the worker */
function ActivityTile() {
  const { data, state } = useActivity();
  const days = data?.days ?? null;
  const summary = days ? summarize(days) : null;
  const total = summary ? summary.total : null;
  const recent = days ? days.slice(-35) : [];
  return (
    <TransitionLink
      to="/activity"
      id="tile-activity"
      data-band="activity"
      className={`t m2 ${tone('activity')}`}
    >
      <span className="face">
        {recent.length > 0 && (
          <span className="t-days" aria-hidden="true">
            {recent.map(day => (
              <i key={day.date} data-l={day.count === 0 ? 0 : day.count < 4 ? 1 : day.count < 10 ? 2 : 3} />
            ))}
          </span>
        )}
        {total !== null && <span className="t-figure t-figure-sm">{total.toLocaleString('en-US')}</span>}
        <span className="t-sm">{total !== null
            ? <>contributions<span className="t-sm-more"> on GitHub in the past year</span></>
            : state === 'unavailable'
              ? `On GitHub as ${PERSONAL_INFO.github}`
              : 'A year on GitHub'}</span>
      </span>
      <span className="t-lab">Activity</span>
      {summary && summary.longestStreak > 0 && (
        <Back k="Activity" big={summary.longestStreak} note={summary.longestStreak === 1 ? 'day, the longest run in the past year' : 'days in a row, the longest run in the past year'} />
      )}
    </TransitionLink>
  );
}

function PlayTile() {
  return (
    <SectionTile to="games" id="tile-play" className={`t m2 ${tone('white')}`}>
      <span className="t-art t-play" aria-hidden="true">
        <i className="t-ball" />
        <i className="t-floor" />
      </span>
      <span className="t-lab">Play</span>
      <span className="t-k">{GAMES.length} games</span>
      <Back k="Play" big={GAMES.length} note={GAMES.map(g => g.name).join(', ')} />
    </SectionTile>
  );
}

/** The way to reach me, as a full-width tile: the email is the biggest thing in it and copies in one press */
function ContactTile() {
  const { email, github, linkedin, resumeUrl } = PERSONAL_INFO;
  const links = [
    { label: 'GitHub', href: `https://github.com/${github}` },
    { label: 'LinkedIn', href: `https://linkedin.com/in/${linkedin}` },
    { label: 'CV PDF', href: resumeUrl },
  ];
  return (
    <section id="contact" className={`t w8 t-contact ${tone('education')}`} aria-label="Contact">
      <h2 className="t-lab">Write to me</h2>
      <p className="t-contact-mail">
        <EmailCopy email={email} />
      </p>
      <Stamp />
      <ul className="t-contact-links">
        {links.map(l => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noreferrer" className="link-line hit-44">
              {l.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <Back k="Write to me" big="Hello" note={`${email}, or GitHub and LinkedIn`} />
    </section>
  );
}

/** Stack on the home screen: the spotlight of cells, in a tile that links to /stack */
function StackTile() {
  if (!STACK_GROUPS.length) return null;
  return (
    <TransitionLink
      to="/stack"
      id="tile-stack"
      data-band="stack"
      className={`t ${BLOG_POSTS.length ? 'w4' : 'w8'} el-tile ${tone('stack')}`}
      style={{ '--el-cols': Math.ceil(SKILL_COUNT / 4) } as CSSProperties}
    >
      <span className="el-tile-head">
        <span className="nest-title">Stack</span>
        <span className="nest-more">All {SKILL_COUNT} tools</span>
      </span>
      <StackSpotlight tick={0} still />
      <Back k="Stack" big={STACK_GROUPS.length} note={`groups: ${STACK_GROUPS.map(g => g.category).join(', ')}`} />
    </TransitionLink>
  );
}

/**
 * The home page's start screen: every place on the site as a tile, each in its app's colour, several of them
 * live. Tiles that open a page grow into that page's band as it opens (lib/viewTransition.ts)
 */
export function Tiles() {
  const grid = useRef<HTMLElement>(null);
  const { tick, still, paused, toggle } = useTicker(grid);

  /* Live tiles, the way a phone's start screen keeps them: every tile turns over on its own clock, after a
     random wait, top over bottom or side to side, rests on its back a while, then turns home the same way.
     At most two are ever over, so the grid never churns. The turn is the tiles' only motion: their art holds
     still. A tile you point at or focus turns straight home. Paused, scrolled away or under reduced motion,
     every tile shows its front */
  const { contextSafe } = useGSAP({ scope: grid });
  // Each tile's turn and its next scheduled turn, so a pause or a pointer can stop them whole
  const turns = useRef(new WeakMap<HTMLElement, gsap.core.Animation>());
  const axis = useRef(new WeakMap<HTMLElement, { prop: 'rotationX' | 'rotationY'; sign: 1 | -1 }>());
  const MAX_OVER = 2;
  // Tiles from the moment they start turning over until they are home again, so the cap counts turns in flight
  const out = useRef(new Set<HTMLElement>());

  /* One card turning, as a phone's live tile does: the whole tile rotates half a turn in one continuous, eased
     move, and the back takes over the moment the tile is edge on. Over, it rests at 180 degrees with the back
     un-mirrored by CSS; home carries on the same way to 360, which reads as the front again. Wide tiles only
     turn top over bottom (a wide card turned side to side swings its edges at the eye); squares turn either way */
  const flip = contextSafe((tile: HTMLElement, back: boolean, then?: () => void) => {
    turns.current.get(tile)?.kill();
    const box = tile.getBoundingClientRect();
    const way = back
      ? ({ prop: box.width > box.height * 1.3 || Math.random() < 0.5 ? 'rotationX' : 'rotationY', sign: Math.random() < 0.5 ? 1 : -1 } as const)
      : (axis.current.get(tile) ?? ({ prop: 'rotationX', sign: 1 } as const));
    axis.current.set(tile, way);
    tile.dataset.axis = way.prop === 'rotationX' ? 'x' : 'y';
    tile.dataset.turning = '';
    const from = back ? 0 : 180 * way.sign;
    const angle = { a: from };
    const run = gsap.to(angle, {
      a: from + 180 * way.sign,
      duration: 1.05,
      ease: 'power2.inOut',
      onUpdate: () => {
        const turned = Math.abs(angle.a) % 360;
        // Edge on at 90 (over) and 270 (home): the side swaps there, so neither face is ever seen mirrored
        if (turned >= 90 && turned < 270) tile.dataset.side = 'back';
        else delete tile.dataset.side;
        // A distant eye scaled to the tile, so a big tile turns as calmly as a small one
        gsap.set(tile, { transformPerspective: Math.max(box.width, box.height) * 3, [way.prop]: angle.a });
      },
      onComplete: () => {
        delete tile.dataset.turning;
        if (!back) {
          gsap.set(tile, { clearProps: 'transform' });
          delete tile.dataset.axis;
        }
        then?.();
      },
    });
    turns.current.set(tile, run);
  });

  // Waits on the front, then turns over; rests on the back, then turns home and starts again
  const schedule = contextSafe((tile: HTMLElement, first = false) => {
    const wait = first ? gsap.utils.random(2, 10) : gsap.utils.random(7, 16);
    turns.current.set(
      tile,
      gsap.delayedCall(wait, () => {
        // Busy grid, or the visitor is using this tile: try again a little later
        // A back that isn't there yet (Activity waits on its data) counts as busy too
        if (out.current.size >= MAX_OVER || tile.matches(':hover, :focus-within') || !tile.querySelector(':scope > .t-back')) return schedule(tile);
        out.current.add(tile);
        flip(tile, true, () => {
          // Pointed at or focused while it was turning: it goes straight home
          if (tile.matches(':hover, :focus-within')) return goHome(tile);
          turns.current.set(tile, gsap.delayedCall(gsap.utils.random(4, 6.5), () => goHome(tile)));
        });
      }),
    );
  });

  const goHome = contextSafe((tile: HTMLElement) =>
    flip(tile, false, () => {
      out.current.delete(tile);
      schedule(tile);
    }),
  );

  const reset = contextSafe(() =>
    gsap.utils.toArray<HTMLElement>(':scope > .t', grid.current).forEach(t => {
      turns.current.get(t)?.kill();
      if (t.dataset.axis) gsap.set(t, { clearProps: 'transform' });
      delete t.dataset.side;
      delete t.dataset.turning;
      delete t.dataset.axis;
      out.current.delete(t);
    }),
  );

  useEffect(() => {
    if (still) return reset();
    gsap.utils.toArray<HTMLElement>(':scope > .t', grid.current).forEach(t => schedule(t, true));
    return reset;
    // reset and schedule are new functions each render but do the same thing; only stillness restarts the clocks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const home = (event: Event) => {
      const tile = (event.target as Element).closest<HTMLElement>('.tiles > .t');
      if (tile?.dataset.side === 'back') goHome(tile);
    };
    el.addEventListener('pointerover', home);
    el.addEventListener('focusin', home);
    return () => {
      el.removeEventListener('pointerover', home);
      el.removeEventListener('focusin', home);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="tiles-bar">
        {/* Anything that changes on its own can be stopped (WCAG 2.2.2) */}
        <div className="tiles-bar-end">
          <button type="button" className="tiles-pause" onClick={toggle} aria-label={paused ? 'Play the live tiles' : 'Pause the live tiles'} title={paused ? 'Play the live tiles' : 'Pause the live tiles'}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              {paused ? <path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
            </svg>
            {paused ? 'Play' : 'Pause'}
          </button>
          <PullGrip />
          <ThemeToggle />
        </div>
      </div>
      <nav
        ref={grid}
        id="projects"
        aria-label="Start"
        className="tiles"
        data-still={still || undefined}
        onPointerDown={tilt}
      >
        <AboutTile />
        {PROJECTS.map(project => (
          <ProjectTile key={project.id} project={project} tick={tick} still={still} />
        ))}
        <WritingTile />
        <StackTile />
        <ActivityTile />
        <PlayTile />
        <ContactTile />
      </nav>
    </>
  );
}

/**
 * Pull another print, by hand: press the button and pull down, and the next print uncovers the page as far as
 * you pull. Let go past 40% of the way, or flick it, and the sheet runs on; let go short and it slides back. A
 * click, Enter or the P key pulls a whole print in one roll (shared/print.ts)
 */
function PullGrip() {
  const pull = useRef<{ y: number; dy: number; t: number; v: number; sheet: ReturnType<typeof pullSheet> | undefined } | null>(null);
  const dragged = useRef(false);
  const reach = () => window.innerHeight * 0.55;

  return (
    <button
      type="button"
      className="tiles-pause tiles-pull"
      title="Pull another print (P), or press and pull down"
      onPointerDown={event => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pull.current = { y: event.clientY, dy: 0, t: event.timeStamp, v: 0, sheet: null };
        dragged.current = false;
      }}
      onPointerMove={event => {
        const p = pull.current;
        if (!p) return;
        const dy = event.clientY - p.y;
        // A few pixels of slack, so a click that wobbles stays a click
        // Where the sheet can't be held (reduced motion, older browsers) the press stays a click
        if (p.sheet === null && dy > 6) {
          p.sheet = pullSheet() ?? undefined;
          dragged.current = p.sheet !== undefined;
        }
        if (!p.sheet) return;
        // Speed of the pull in sheets per second, smoothed, so a quick flick can finish the sheet on its own
        const dt = Math.max(event.timeStamp - p.t, 1) / 1000;
        p.v = 0.6 * p.v + 0.4 * ((dy - p.dy) / reach() / dt);
        p.t = event.timeStamp;
        p.dy = dy;
        p.sheet.to(dy / reach());
      }}
      onPointerUp={event => {
        const p = pull.current;
        pull.current = null;
        if (!p?.sheet) return;
        const far = (event.clientY - p.y) / reach();
        const set = p.sheet.release(far > 0.4 || (far > 0.08 && p.v > 1.5));
        if (set) announce(`Print set ${set}`);
      }}
      onPointerCancel={() => {
        pull.current?.sheet?.release(false);
        pull.current = null;
      }}
      onClick={() => {
        // The pointer already pulled a sheet by hand
        if (dragged.current) return void (dragged.current = false);
        announce(`Print set ${pullPrint()}`);
      }}
    >
      {/* A sheet coming off the roller, pulled down */}
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5h16" />
        <path d="M7 5v9.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V5" />
        <path d="M12 9v11M9 17l3 3 3-3" />
      </svg>
      New print
    </button>
  );
}
