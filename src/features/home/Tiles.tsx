import { CSSProperties, MouseEvent, PointerEvent, ReactNode, RefObject, useEffect, useRef, useState } from 'react';

import { BLOG_POSTS, EXPERIENCES, PERSONAL_INFO, PROJECTS } from '../../constants';
import { summarize } from '../../lib/activity';
import { useActivity } from '../activity/useActivity';
import { sinceWords, useLastPush } from '../../shared/github';
import { SKILL_COUNT, STACK_GROUPS } from '../stack/stack';
import { postTone } from '../../lib/palette';
import { StackSpotlight } from '../stack/StackSpotlight';
import { BEAT, useTicker } from '../../shared/useTicker';
import { formatPostDate, scrollToSection } from '../../lib/utils';
import { firstSentence, postTile, postTitle } from '../writing/Blog';
import { Project, TileTone } from '../../types';
import { TransitionLink } from '../../shared/List';
import { EmailCopy } from '../../shared/EmailCopy';
import { ProjectMark } from '../projects/ProjectMark';
import { ThemeToggle } from '../../shared/ThemeToggle';


// The tiles turn in once per page load; coming back to the home page later shows them still
let entered = false;

const tone = (name: TileTone) => `tone-${name}`;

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
const delay = (i: number) => ({ '--d': `${i * 55}ms` }) as CSSProperties;

/** One line that slides up when it changes; the key restarts the slide. Hidden from screen readers, which
    get the tile's own label instead of a line that keeps changing under them */
function Roll({ children, k, className = '' }: { children: ReactNode; k: string | number; className?: string }) {
  return (
    <span className={`roll ${className}`} aria-hidden="true">
      <span key={k}>{children}</span>
    </span>
  );
}

/** Hyderabad's time, once the page runs in a browser; the prerender carries none */
function useHomeClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  if (!now) return null;
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' });
  const hour = Number(time.slice(0, 2));
  const hello = hour >= 5 && hour < 12 ? 'good morning' : hour >= 12 && hour < 17 ? 'good afternoon' : hour >= 17 ? 'good evening' : 'hello';
  return `${hello} from Hyderabad, where it's ${time}`;
}

function AboutTile({ tick, i }: { tick: number; i: number }) {
  const clock = useHomeClock();
  const [job, before] = EXPERIENCES;
  const lines = [
    job && `${job.role} at ${job.company} ${job.period.replace(/^(\d{4}) to present$/, 'since $1')}`,
    before && `Before that, ${before.role} at ${before.company}`,
    clock,
  ].filter((line): line is string => Boolean(line));
  const line = lines[tick % lines.length];

  return (
    <TransitionLink to="/cv" id="tile-about" className={`t ${BLOG_POSTS.length ? 'w4' : 'w8'} ${tone('cv')}`} style={delay(i)} aria-label="About me, on the CV page">
      <span className="t-about">
        <span className="t-about-line">I trace regulatory data to its source for HSBC, and build tools for AI coding agents.</span>
        <Roll k={tick % lines.length} className="t-roll-about">{line}</Roll>
      </span>
      <span className="t-lab">About</span>
      <span className="t-k">cv</span>
    </TransitionLink>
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

/** nook's tile: its windows, splitting the newest space in half as each one opens */
function PanesArt({ tick }: { tick: number }) {
  return (
    <span className={`t-art t-panes panes-${(tick % 4) + 1}`} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export function ProjectTile({ project, tick, beat, i }: { project: Project; tick: number; beat: number; i: number }) {
  const pushed = useLastPush(project.link);
  const flip = project.figure && project.figureNote;
  // Two beats on the front, two on the back, offset per tile so the grid never changes all at once
  const back = flip && tick > 0 && (tick + beat) % 4 >= 2;
  const art =
    project.id === 'stepboard' ? <WiresArt /> : project.id === 'nook' ? <PanesArt tick={tick + beat} /> : null;

  return (
    <TransitionLink
      to={`/work/${project.id}`}
      id={`tile-${project.id}`}
      data-band={project.id}
      className={`t m2 ${tone(project.tile)}${flip ? ' t-flips' : ''}`}
      style={delay(i)}
      aria-label={`${project.title}: ${project.summary}${project.outcome ? ` ${project.outcome}` : ''}`}
    >
      <ProjectMark project={project} className="t-mark" />
      {flip ? (
        <span className={`flip${back ? ' on' : ''}`} aria-hidden="true">
          <span className="face">
            <span className="t-name">{project.title}</span>
            <span className="t-sm">{project.summary}</span>
          </span>
          <span className="face face-back">
            <span className="t-figure">{project.figure}</span>
            <span className="t-sm">{project.figureNote}</span>
          </span>
        </span>
      ) : art ? (
        <>
          {art}
          <span className="t-lab t-lab-sum" aria-hidden="true">
            <span>{project.title}</span>
            <span className="t-sm">{project.summary}</span>
          </span>
        </>
      ) : (
        <span className="face" aria-hidden="true">
          <span className="t-name">{project.title}</span>
          <span className="t-sm">{project.summary}</span>
        </span>
      )}
      {pushed && <span className="t-k" aria-hidden="true"><span className="t-pushed">pushed </span>
          {sinceWords(pushed)}</span>}
    </TransitionLink>
  );
}

/** Scrolls to a section of the home page, keeping a real #anchor for new tabs */
function SectionTile({ to, id, className, style, label, children }: { to: string; id?: string; className: string; style: CSSProperties; label: string; children: ReactNode }) {
  const go = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    scrollToSection(to);
    history.replaceState(history.state, '', `#${to}`);
  };
  return (
    <a href={`${import.meta.env.BASE_URL}#${to}`} id={id} className={className} style={style} onClick={go} aria-label={label}>
      {children}
    </a>
  );
}

/** Writing, as a parent tile holding the newest posts as smaller tiles: one leading, two beside it */
function WritingTile({ i }: { i: number }) {
  if (!BLOG_POSTS.length) return null;
  const latest = BLOG_POSTS.slice(0, 3);
  const count = `${BLOG_POSTS.length} ${BLOG_POSTS.length === 1 ? 'post' : 'posts'}`;
  return (
    <div id="tile-writing" data-band="writing" className={`t w4 nest ${tone('writing')}`} style={delay(i)}>
      <TransitionLink to="/writing" className="nest-head">
        <span className="nest-title">Writing</span>
        <span className="nest-more">All {count}</span>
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
    </div>
  );
}

/** The last five weeks of GitHub contributions, a square a day, read live from the worker */
function ActivityTile({ i }: { i: number }) {
  const { data, state } = useActivity();
  const days = data?.days ?? null;
  const total = days ? summarize(days).total : null;
  const recent = days ? days.slice(-35) : [];
  return (
    <TransitionLink
      to="/activity"
      id="tile-activity"
      data-band="activity"
      className={`t m2 ${tone('activity')}`}
      style={delay(i)}
      aria-label={total !== null ? `Activity: ${total} GitHub contributions in the last year` : 'Activity on GitHub'}
    >
      <span className="face" aria-hidden="true">
        {recent.length > 0 && (
          <span className="t-days">
            {recent.map(day => (
              <i key={day.date} data-l={day.count === 0 ? 0 : day.count < 4 ? 1 : day.count < 10 ? 2 : 3} />
            ))}
          </span>
        )}
        {total !== null && <span className="t-figure t-figure-sm">{total}</span>}
        <span className="t-sm">{total !== null
            ? 'contributions on GitHub this year'
            : state === 'unavailable'
              ? `On GitHub as ${PERSONAL_INFO.github}`
              : 'A year on GitHub'}</span>
      </span>
      <span className="t-lab" aria-hidden="true">Activity</span>
    </TransitionLink>
  );
}

function PlayTile({ i }: { i: number }) {
  return (
    <SectionTile to="games" id="tile-play" className={`t m2 ${tone('white')}`} style={delay(i)} label="Play: four small games, opens below">
      <span className="t-art t-play" aria-hidden="true">
        <i className="t-ball" />
        <i className="t-floor" />
      </span>
      <span className="t-lab" aria-hidden="true">Play</span>
      <span className="t-k" aria-hidden="true">4 games</span>
    </SectionTile>
  );
}

/** The way to reach me, as a full-width tile: the email is the biggest thing in it and copies in one press */
function ContactTile({ i }: { i: number }) {
  const { email, github, linkedin, resumeUrl } = PERSONAL_INFO;
  const links = [
    { label: 'GitHub', href: `https://github.com/${github}` },
    { label: 'LinkedIn', href: `https://linkedin.com/in/${linkedin}` },
    { label: 'CV PDF', href: resumeUrl },
  ];
  return (
    <section id="tile-contact" className={`t w8 t-contact ${tone('education')}`} style={delay(i)} aria-label="Contact">
      <h2 className="t-lab">Write to me</h2>
      <p className="t-contact-mail">
        <EmailCopy email={email} />
      </p>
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
    </section>
  );
}

/** Stack on the home screen: the spotlight of cells, in a tile that links to /stack */
function StackTile({ tick, still, i }: { tick: number; still: boolean; i: number }) {
  if (!STACK_GROUPS.length) return null;
  return (
    <TransitionLink
      to="/stack"
      id="tile-stack"
      data-band="stack"
      className={`t w4 el-tile ${tone('stack')}`}
      style={delay(i)}
      aria-label={`Stack: ${SKILL_COUNT} tools in ${STACK_GROUPS.length} groups, ${STACK_GROUPS.map(g => g.category).join(', ')}`}
    >
      <span className="el-tile-head">
        <span className="nest-title">Stack</span>
        <span className="nest-more">All {SKILL_COUNT} tools</span>
      </span>
      <StackSpotlight tick={tick} still={still} />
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
  const [enter] = useState(() => !entered);
  useEffect(() => {
    entered = true;
  }, []);

  let i = 0;

  return (
    <>
      <div className="tiles-bar">
        {/* Anything that changes on its own can be stopped (WCAG 2.2.2) */}
        <div className="tiles-bar-end">
          <button type="button" className="tiles-pause" onClick={toggle}>
            {paused ? 'Play the live tiles' : 'Pause the live tiles'}
          </button>
          <ThemeToggle />
        </div>
      </div>
      <nav
        ref={grid}
        id="projects"
        aria-label="Start"
        className="tiles"
        data-enter={enter || undefined}
        data-still={still || undefined}
        onPointerDown={tilt}
      >
        <AboutTile tick={tick} i={i++} />
        <WritingTile i={i++} />
        {PROJECTS.map((project, n) => (
          <ProjectTile key={project.id} project={project} tick={tick} beat={n} i={i++} />
        ))}
        <StackTile tick={tick} still={still} i={i++} />
        <ActivityTile i={i++} />
        <PlayTile i={i++} />
        <ContactTile i={i++} />
      </nav>
    </>
  );
}
