import { CSSProperties, ReactNode, useRef } from 'react';

import { useTicker } from '../../shared/useTicker';

import { CvSection, Experience, Project } from '../../types';
import { STACK_GROUPS } from '../stack/stack';
import { CvPanel } from './CvPanel';
import { ExperienceTile } from './ExperienceTile';
import { TransitionLink } from '../../shared/List';
import { StackSpotlight } from '../stack/StackSpotlight';

/* The CV in tiles: a panel per part (Profile, Experience, Stack, Projects, Education), and inside it cells that
   each hold one thing. A cell sits on the panel's two cell colours in turn */

const years = (period: string, now: number) => {
  const found = period.match(/\d{4}/g)?.map(Number) ?? [];
  const running = /present/.test(period);
  return found.length ? { from: found[0], to: running ? now : found[found.length - 1], running } : null;
};

/** The career as a scheduler's run grid: a row per job, a square per year. The filled square marks the run
    still going, the muted one a finished run; the State column says it in words too */
function CareerRuns({ experiences, updated }: { experiences: Experience[]; updated: string }) {
  const now = Number(updated.slice(0, 4));
  const runs = [...experiences].reverse().flatMap(job => {
    const span = years(job.period, now);
    return span ? [{ name: job.company, ...span }] : [];
  });
  if (!runs.length) return null;
  const first = Math.min(...runs.map(run => run.from));
  const columns = Array.from({ length: now - first + 1 }, (_, i) => first + i);

  return (
    <table className="runs cv-cell">
      <caption className="sr-only">Jobs by year</caption>
      <thead>
        <tr>
          <th scope="col">
            <span className="sr-only">Run</span>
          </th>
          {columns.map(year => (
            <th key={year} scope="col" className="runs-year">
              <span aria-hidden="true">{String(year).slice(2)}</span>
              <span className="sr-only">{year}</span>
            </th>
          ))}
          <th scope="col" className="runs-state">
            State
          </th>
        </tr>
      </thead>
      <tbody>
        {runs.map(run => (
          <tr key={run.name} data-running={run.running || undefined}>
            <th scope="row">{run.name}</th>
            {columns.map(year => {
              const on = year >= run.from && year <= run.to;
              return (
                <td key={year}>
                  <i data-on={on || undefined} aria-hidden="true" />
                  {on && <span className="sr-only">yes</span>}
                </td>
              );
            })}
            <td className="runs-state">{run.running ? 'Running' : 'Done'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ExperienceSection({ experiences, updated }: { experiences: Experience[]; updated: string }) {
  return (
    <CvPanel id="experience" title="Experience" tone="experience">
      <CareerRuns experiences={experiences} updated={updated} />
      <ol className="xt-list">
        {experiences.map(job => (
          <ExperienceTile key={job.id} job={job} />
        ))}
      </ol>
    </CvPanel>
  );
}

/** The home Stack tile's spotlight, wide: a cell per tool, one group lit at a time on the clock, with a Pause
    button. The full list sits below it for screen readers and the printed CV */
export function StackSection() {
  const panel = useRef<HTMLDivElement>(null);
  const { tick, still, paused, toggle } = useTicker(panel);
  return (
    <CvPanel id="stack" title="Stack" tone="stack" note={`${STACK_GROUPS.reduce((n, g) => n + g.skills.length, 0)} tools in ${STACK_GROUPS.length} groups`}>
      <div className="el-live" ref={panel}>
        <StackSpotlight tick={tick} still={still} detail />
        <button type="button" className="link-line el-pause print:hidden" onClick={toggle}>
          {paused ? 'Play the sweep' : 'Pause the sweep'}
        </button>
      </div>
      <dl className="el-list">
        {STACK_GROUPS.map(group => (
          <div key={group.slug}>
            <dt>{group.category}</dt>
            <dd>{group.skills.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </CvPanel>
  );
}

function ProjectCell({ project, lead }: { project: Project; lead: boolean }) {
  return (
    <li className={`cv-cell cv-project${lead ? ' cv-project-lead' : ''}`}>
      <div className="cv-project-text">
        <h3 className="cv-h">
          <TransitionLink to={`/work/${project.id}`} className="link-line hit-44">
            {project.title}
          </TransitionLink>
        </h3>
        <p>{project.summary}</p>
        <p className="cv-meta">
          {project.tech.join(', ')}
          {project.link && (
            <>
              {'. '}
              <a href={project.link} target="_blank" rel="noreferrer" className="link-line hit-44 print:hidden" aria-label={`${project.title} source code`}>
                Source
              </a>
            </>
          )}
        </p>
        {project.link && <p className="hidden print:block">{project.link}</p>}
      </div>
      {project.figure && (
        <p className="cv-figure-block">
          <span className="cv-figure">{project.figure}</span>
          <span className="cv-meta">{project.figureNote}</span>
        </p>
      )}
    </li>
  );
}

export function ProjectsSection({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  const [lead, ...rest] = projects;
  const columns = rest.length % 3 === 0 ? 3 : rest.length % 2 === 0 ? 2 : Math.min(rest.length, 3);
  return (
    <CvPanel id="projects" title="Projects" tone="projects">
      <ul className="cv-project-grid" style={{ '--cols': columns } as CSSProperties}>
        <ProjectCell project={lead} lead />
        {rest.map(project => (
          <ProjectCell key={project.id} project={project} lead={false} />
        ))}
      </ul>
    </CvPanel>
  );
}

/** Education, and any other section content/cv.md gains (certifications, awards). Each is a line or two, so they
    share one panel instead of a band apiece; a cell's small label names its section */
export function EntrySections({ sections }: { sections: (CvSection & { id: string })[] }): ReactNode {
  if (!sections.length) return null;
  return (
    <CvPanel id={sections[0].id} title={sections.map(s => s.title).join(' and ')} tone="education">
      <ul className="cv-grid">
        {sections.flatMap(section =>
          section.entries.map(entry => (
            <li key={`${section.id}-${entry.name}`} className="cv-cell">
              <p className="cv-meta cv-kind">{section.title}</p>
              <h3 className="cv-h">{entry.name}</h3>
              <p className="cv-meta">{[entry.sub, entry.detail, entry.place].filter(Boolean).join(', ')}</p>
            </li>
          )),
        )}
      </ul>
    </CvPanel>
  );
}
