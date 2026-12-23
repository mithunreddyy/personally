import { ReactNode, useRef } from 'react';

import { CV_SECTIONS, CV_SKILLS, EXPERIENCES, PERSONAL_INFO } from '../../constants';
import { TileTone } from '../../types';
import { PauseButton, tilt, useLiveTiles } from '../../shared/liveTiles';
import { useTicker } from '../../shared/useTicker';
import { StackIcon } from '../stack/StackIcon';
import { stackIcon } from '../stack/stackIcons';

// Every colour is one from the home page's grid, which never look alike in any print set (smoke.test.mjs). A colour
// here names one thing: a job, or a group of skills with all its tools
const JOB_TONES: TileTone[] = ['projects-1', 'projects-2'];
const SKILL_TONES: TileTone[] = ['stack', 'projects-3', 'writing-1', 'projects-4', 'writing-2', 'writing-4'];

const Points = ({ items }: { items: string[] }) => <ul className="cv-points">{items.map(item => <li key={item}>{item}</li>)}</ul>;

/** A tile that turns over to words worth reading: pressing it turns it and holds it there (shared/liveTiles.tsx).
    The button covers the whole tile; its dots say there is more */
function TurnTile({ className, name, back, children }: { className: string; name: string; back: ReactNode; children: ReactNode }) {
  return (
    <article className={`t cv-t ${className}`}>
      <div className="cv-front">{children}</div>
      <div className="t-back cv-back">{back}</div>
      <button type="button" className="t-turn" aria-pressed="false" aria-label={`Turn over ${name}`}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
          <circle cx="4" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="20" cy="12" r="2" />
        </svg>
      </button>
    </article>
  );
}

const LogoBack = ({ skill }: { skill: string }) => <div className="t-back cv-logo" aria-hidden="true"><StackIcon skill={skill} /></div>;

/** "GCP (Cloud Run, IAM), SQL" as its tools: the name, what is in its brackets, and the logo it is known by */
function toolsOf(value: string) {
  return value.split(/,\s*(?![^(]*\))/).map(tool => {
    const [, name, detail = ''] = tool.match(/^(.*?)(?:\s*\((.*)\))?$/) ?? ['', tool];
    return { name, detail, logo: [name, detail].find(stackIcon) };
  });
}

/** A group of skills: a tile with its name and whatever has no logo, then a small tile for each tool. A platform
    whose services are listed gets a bigger tile of its own. `flip` puts the tools on the left on phones, so groups
    stacked there don't all have the same shape */
function SkillGroup({ label, value, tone, flip }: { label: string; value: string; tone: TileTone; flip: boolean }) {
  const tools = toolsOf(value);
  const platforms = tools.filter(tool => tool.detail.includes(','));
  if (platforms.length) {
    return platforms.map(({ name, detail, logo }, i) => (
      <article key={name} className={`t cv-t cv-platform tone-${tone}`}>
        <div className="cv-front">
          {i === 0 && <h3 className="cv-k">{label}</h3>}
          {logo && <StackIcon skill={logo} />}
          <p className="cv-title">{name}</p>
          <p>{detail}</p>
        </div>
        {logo && <LogoBack skill={logo} />}
      </article>
    ));
  }
  const words = tools.filter(tool => !tool.logo);
  // One short name without a logo (SQL) still makes a small tile, set as type
  const small = tools.filter(tool => tool.logo || (words.length === 1 && tool.name.length < 4));
  const rest = tools.filter(tool => !small.includes(tool)).map(tool => tool.name).join(', ');
  return (
    <>
      <div className={`t cv-t cv-lead tone-${tone}${rest.length > 40 ? ' cv-lead-wide' : flip ? ' cv-flip' : ''}`}>
        <div className="cv-front">
          <h3 className="cv-title">{label}</h3>
          {rest && <p className="cv-words">{rest}</p>}
        </div>
      </div>
      <ul className={`cv-pack${small.length < 3 ? ' cv-pack-two' : ''}`}>
        {small.map(({ name, detail, logo }) => (
          <li key={name} className={`t cv-t cv-small tone-${tone}`}>
            {logo ? <StackIcon skill={logo} /> : null}
            <span className={logo ? undefined : 'cv-type'}>{name}{detail && <span className="sr-only"> ({detail})</span>}</span>
            {logo && <LogoBack skill={logo} />}
          </li>
        ))}
      </ul>
    </>
  );
}

export function CvTiles() {
  const grid = useRef<HTMLDivElement>(null);
  const { still, paused, toggle } = useTicker(grid);
  useLiveTiles(grid, still);
  const [current, ...earlier] = EXPERIENCES;
  // "CSI Global (client: HSBC)": the employer is set large, the client goes with the role
  const [company, client = ''] = current?.company.split(/ (?=\()/) ?? [];
  const [education, coursework, certification] = ['Education', 'Relevant coursework', 'Certification'].map(
    title => CV_SECTIONS.find(section => section.title === title)?.entries[0],
  );

  return (
    <>
      <div className="tiles-bar cv-bar">
        <PauseButton paused={paused} toggle={toggle} />
      </div>
      <div ref={grid} className="tiles cv-grid" onPointerDown={tilt}>
        <TurnTile
          className="cv-profile tone-writing"
          name="Profile"
          back={
            <>
              <p className="cv-k">What I work on</p>
              {/* The first two repeat the intro on the front */}
              <ul className="cv-intro">{PERSONAL_INFO.focus.slice(2).map(item => <li key={item}>{item}</li>)}</ul>
            </>
          }
        >
          <h2 id="profile" className="cv-k">Profile</h2>
          <p className="cv-intro">{PERSONAL_INFO.intro}</p>
        </TurnTile>
        {certification && (
          <article className="t cv-t cv-cert tone-education">
            <div className="cv-front">
              <StackIcon skill="GCP" />
              <h2 className="cv-k">Certification</h2>
              <p className="cv-title">{certification.name}</p>
              <p>{[certification.sub, certification.detail].filter(Boolean).join(', ')}</p>
            </div>
            <LogoBack skill="GCP" />
          </article>
        )}

        <h2 id="experience" className="sr-only">Experience</h2>
        {current && (
          // No back: the job that matters most never turns away from someone reading it
          <article className="t cv-t cv-now tone-activity">
            <div className="cv-front">
              <p className="cv-k">{current.period}</p>
              <h3 className="cv-name">{company}</h3>
              <p className="cv-job-role">{`${current.role} ${client}`.trim()}, <span className="whitespace-nowrap">{current.location}</span></p>
              <Points items={current.highlights} />
            </div>
          </article>
        )}
        {earlier.map((job, i) => (
          <TurnTile key={job.id} className={`cv-job tone-${JOB_TONES[i % JOB_TONES.length]}`} name={job.company} back={<Points items={job.highlights} />}>
            <p className="cv-k">{job.period}</p>
            <h3 className="cv-name">{job.company}</h3>
            <p className="cv-job-role">{job.role}, <span className="whitespace-nowrap">{job.location}</span></p>
          </TurnTile>
        ))}

        <h2 id="stack" className="sr-only">Technical skills</h2>
        {CV_SKILLS.map((group, i) => <SkillGroup key={group.label} label={group.label} value={group.value} tone={SKILL_TONES[i % SKILL_TONES.length]} flip={i % 2 === 0} />)}

        {education && (
          <TurnTile
            className="cv-school tone-cv"
            name={education.name}
            back={<><p className="cv-k">{education.place}</p>{coursework && <p>{coursework.name}</p>}</>}
          >
            <h2 id="education" className="cv-k">Education</h2>
            <p className="cv-title">{education.name}</p>
            <p>{[education.detail, education.sub].filter(Boolean).join(', ')}</p>
          </TurnTile>
        )}
      </div>
    </>
  );
}
