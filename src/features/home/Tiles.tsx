import { CSSProperties, MouseEvent, PointerEvent, ReactNode, RefObject, useEffect, useRef, useState } from 'react';

import { BLOG_POSTS, PERSONAL_INFO, PROJECTS } from '../../constants';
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

function AboutTile({ i }: { i: number }) {
  return (
    <TransitionLink to="/cv" id="tile-about" className={`t w8 ${tone('cv')}`} style={delay(i)}>
      <span className="t-about">
        <span className="t-about-line">{PERSONAL_INFO.headline}</span>
      </span>
      <span className="t-lab">Read my CV</span>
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
  const art =
    project.id === 'stepboard' ? <WiresArt /> : project.id === 'nook' ? <PanesArt tick={tick + beat} /> : null;

  return (
    <TransitionLink
      to={`/work/${project.id}`}
      id={`tile-${project.id}`}
      data-band={project.id}
      className={`t m2 ${tone(project.tile)}`}
      style={delay(i)}
    >
      <ProjectMark project={project} className="t-mark" />
      {art ? (
        <>
          {art}
          <span className="t-lab t-lab-sum">
            <span>{project.title}</span>
            <span className="t-sm">{project.summary}</span>
          </span>
        </>
      ) : (
        <span className="face">
          <span className="t-name">{project.title}</span>
          <span className="t-sm">{project.summary}</span>
          {project.figure && project.figureNote && <span className="t-result">{project.figure} {project.figureNote}</span>}
        </span>
      )}
      {pushed && <span className="t-k" aria-hidden="true"><span className="t-pushed">pushed </span>
          {sinceWords(pushed)}</span>}
    </TransitionLink>
  );
}

/** Scrolls to a section of the home page, keeping a real #anchor for new tabs */
function SectionTile({ to, id, className, style, children }: { to: string; id?: string; className: string; style: CSSProperties; children: ReactNode }) {
  const go = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    scrollToSection(to);
    history.replaceState(history.state, '', `#${to}`);
  };
  return (
    <a href={`${import.meta.env.BASE_URL}#${to}`} id={id} className={className} style={style} onClick={go}>
      {children}
    </a>
  );
}

/** Writing, as a parent tile holding the newest posts as smaller tiles: one leading, two beside it */
function WritingTile({ i }: { i: number }) {
  if (!BLOG_POSTS.length) return null;
  const latest = BLOG_POSTS.slice(0, 3);
  return (
    <div id="tile-writing" data-band="writing" className={`t w4 nest ${tone('writing')}`} style={delay(i)}>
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
    >
      <span className="face">
        {recent.length > 0 && (
          <span className="t-days" aria-hidden="true">
            {recent.map(day => (
              <i key={day.date} data-l={day.count === 0 ? 0 : day.count < 4 ? 1 : day.count < 10 ? 2 : 3} />
            ))}
          </span>
        )}
        {total !== null && <span className="t-figure t-figure-sm">{total}</span>}
        <span className="t-sm">{total !== null
            ? 'contributions on GitHub in the past year'
            : state === 'unavailable'
              ? `On GitHub as ${PERSONAL_INFO.github}`
              : 'A year on GitHub'}</span>
      </span>
      <span className="t-lab">Activity</span>
    </TransitionLink>
  );
}

function PlayTile({ i }: { i: number }) {
  return (
    <SectionTile to="games" id="tile-play" className={`t m2 ${tone('white')}`} style={delay(i)}>
      <span className="t-art t-play" aria-hidden="true">
        <i className="t-ball" />
        <i className="t-floor" />
      </span>
      <span className="t-lab">Play</span>
      <span className="t-k">4 games</span>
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
    <section id="contact" className={`t w8 t-contact ${tone('education')}`} style={delay(i)} aria-label="Contact">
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
      className={`t ${BLOG_POSTS.length ? 'w4' : 'w8'} el-tile ${tone('stack')}`}
      style={delay(i)}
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
        <AboutTile i={i++} />
        {PROJECTS.map((project, n) => (
          <ProjectTile key={project.id} project={project} tick={tick} beat={n} i={i++} />
        ))}
        <WritingTile i={i++} />
        <StackTile tick={tick} still={still} i={i++} />
        <ActivityTile i={i++} />
        <PlayTile i={i++} />
        <ContactTile i={i++} />
      </nav>
    </>
  );
}
