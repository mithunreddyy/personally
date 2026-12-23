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
import { Back, PauseButton, useLiveTiles } from '../../shared/liveTiles';
import { GAMES } from '../play/list';
import { Size, Slot } from './arrange';
import { ArrangeBar, useArrange } from './useArrange';


// The tiles turn in once per page load; coming back to the home page later shows them still

const tone = (name: TileTone) => `tone-${name}`;

function AboutTile({ size }: { size: Size }) {
  return (
    <TransitionLink to="/cv" id="tile-about" data-band="about" className={`t ${size} ${tone('cv')}`}>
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

export function ProjectTile({ project, tick, still, size }: { project: Project; tick: number; still: boolean; size: Size }) {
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
      className={`t ${size} t-proj ${tone(project.tile)}`}
    >
      {size === 's1' ? (
        <>
          <span className="t-mini">
            <ProjectMark project={project} className="t-mark" />
            {art}
          </span>
          <span className="t-lab">{project.title}<span className="sr-only">: {project.summary}</span></span>
        </>
      ) : (
        <>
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
        </>
      )}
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
function WritingTile({ size }: { size: Size }) {
  if (!BLOG_POSTS.length) return null;
  const latest = BLOG_POSTS.slice(0, 3);
  return (
    <div id="tile-writing" data-band="writing" className={`t ${size} nest ${tone('writing')}`}>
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
function ActivityTile({ size }: { size: Size }) {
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
      className={`t ${size} ${tone('activity')}`}
    >
      <span className={size === 's1' ? 't-mini' : 'face'}>
        {recent.length > 0 && (
          <span className="t-days" aria-hidden="true">
            {recent.map(day => (
              <i key={day.date} data-l={day.count === 0 ? 0 : day.count < 4 ? 1 : day.count < 10 ? 2 : 3} />
            ))}
          </span>
        )}
        {total !== null && size !== 's1' && <span className="t-figure t-figure-sm">{total.toLocaleString('en-US')}</span>}
        <span className={size === 's1' ? 'sr-only' : 't-sm'}>{total !== null
            ? <>contributions<span className="t-sm-more"> on GitHub in the past year</span></>
            : state === 'unavailable'
              ? `On GitHub as ${PERSONAL_INFO.github}`
              : 'A year on GitHub'}</span>
      </span>
      <span className="t-lab">Activity</span>
      {summary && summary.longestStreak > 0 && size !== 's1' && (
        <Back k="Activity" big={summary.longestStreak} note={summary.longestStreak === 1 ? 'day, the longest run in the past year' : 'days in a row, the longest run in the past year'} />
      )}
    </TransitionLink>
  );
}

function PlayTile({ size }: { size: Size }) {
  return (
    <SectionTile to="games" id="tile-play" className={`t ${size} ${tone('white')}`}>
      <span className="t-art t-play" aria-hidden="true">
        <i className="t-ball" />
        <i className="t-floor" />
      </span>
      <span className="t-lab">Play</span>
      {size !== 's1' && <span className="t-k">{GAMES.length} games</span>}
      {size !== 's1' && <Back k="Play" big={GAMES.length} note={GAMES.map(g => g.name).join(', ')} />}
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
function StackTile({ size }: { size: Size }) {
  if (!STACK_GROUPS.length) return null;
  return (
    <TransitionLink
      to="/stack"
      id="tile-stack"
      data-band="stack"
      className={`t ${size === 'w4' && !BLOG_POSTS.length ? 'w8' : size} el-tile ${tone('stack')}`}
      style={{ '--el-cols': Math.ceil(SKILL_COUNT / 4) } as CSSProperties}
    >
      <span className="el-tile-head">
        <span className="nest-title">Stack</span>
        <span className="nest-more">All {SKILL_COUNT} tools</span>
      </span>
      <StackSpotlight tick={0} still />
      <Back k="Stack" big={`${STACK_GROUPS.length} groups`} note={STACK_GROUPS.map(g => g.skills[0]).join(', ')} />
    </TransitionLink>
  );
}

/** The start screen as it comes: what each tile is called, and its size. A visitor's own layout starts from here */
const NAMES: Record<string, string> = { about: 'About', ...Object.fromEntries(PROJECTS.map(p => [p.id, p.title])), writing: 'Writing', stack: 'Stack', activity: 'Activity', play: 'Play', contact: 'Contact' };
const DEFAULTS: Slot[] = [
  { id: 'about', size: 'w8' },
  ...PROJECTS.map((project): Slot => ({ id: project.id, size: 'm2' })),
  ...(BLOG_POSTS.length ? [{ id: 'writing', size: 'w4' } as Slot] : []),
  ...(STACK_GROUPS.length ? [{ id: 'stack', size: 'w4' } as Slot] : []),
  { id: 'activity', size: 'm2' },
  { id: 'play', size: 'm2' },
  { id: 'contact', size: 'w8' },
];

/**
 * The home page's start screen: every place on the site as a tile, each in its app's colour, several of them
 * live. Tiles that open a page grow into that page's band as it opens (lib/viewTransition.ts)
 */
export function Tiles() {
  const grid = useRef<HTMLElement>(null);
  const { tick, still, paused, toggle } = useTicker(grid);
  const arrange = useArrange(grid, DEFAULTS);
  const { slots, selected, arranging, handlers, setSelected } = arrange;
  useLiveTiles(grid, still || arranging);
  // The chosen tile is marked on the element, so the tiles themselves need not know
  useEffect(() => {
    grid.current?.querySelectorAll<HTMLElement>(':scope > .t').forEach(tile => tile.toggleAttribute('data-selected', tile.id.replace('tile-', '') === selected));
  }, [selected, slots]);

  const tile = ({ id, size }: Slot) => {
    if (id === 'about') return <AboutTile key={id} size={size} />;
    if (id === 'writing') return <WritingTile key={id} size={size} />;
    if (id === 'stack') return <StackTile key={id} size={size} />;
    if (id === 'activity') return <ActivityTile key={id} size={size} />;
    if (id === 'play') return <PlayTile key={id} size={size} />;
    if (id === 'contact') return <ContactTile key={id} />;
    return <ProjectTile key={id} project={PROJECTS.find(project => project.id === id)!} tick={tick} still={still} size={size} />;
  };

  return (
    <>
      <div className="tiles-bar">
        <TransitionLink to="/brief" className="tiles-pause tiles-brief">Hiring? One-minute version</TransitionLink>
        <div className="tiles-bar-end">
          <button type="button" id="arrange" className="tiles-pause" aria-pressed={arranging} onClick={() => setSelected(arranging ? null : slots[0].id)}>
            Arrange<span className="sr-only"> the tiles</span>
          </button>
          <PauseButton paused={paused} toggle={toggle} />
          <ThemeToggle />
        </div>
      </div>
      <ArrangeBar arrange={arrange} name={NAMES[selected ?? ''] ?? ''} />
      <nav
        ref={grid}
        id="projects"
        aria-label="Start"
        className="tiles"
        data-still={still || undefined}
        data-arranging={arranging || undefined}
        {...handlers}
      >
        {slots.map(tile)}
      </nav>
    </>
  );
}
