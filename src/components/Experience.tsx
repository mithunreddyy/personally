import { CSSProperties } from 'react';

import { SKILL_GROUPS } from '../constants';
import { stackLogo } from '../lib/stack';
import { Experience } from '../types';
import { TransitionLink } from './List';

/** Every role as a cell in one navy tile: the job on the left, what I did there on the right */
export function ExperienceSection({ experiences }: { experiences: Experience[] }) {
  const since = experiences.length ? experiences[experiences.length - 1].period.slice(0, 4) : '';
  return (
    <section id="experience" aria-labelledby="experience-title" className="panel tone-navy">
      <header className="panel-head">
        <h2 id="experience-title" className="panel-title">
          Experience
        </h2>
        {since && (
          <p className="panel-k">
            {experiences.length} {experiences.length === 1 ? 'role' : 'roles'} since {since}
          </p>
        )}
      </header>
      <ol className="cells cells-one">
        {experiences.map(exp => (
          <li key={exp.id} className="cell cell-role">
            <div className="cell-role-head">
              <span className="cell-k">{exp.period.replace(/ to present$/, ' to now')}</span>
              <h3 className="cell-title">{exp.company}</h3>
              <p className="cell-sub">
                {exp.role}, {exp.location}
              </p>
            </div>
            {exp.highlights.length > 0 && (
              <ul className="cell-list">
                {exp.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** One amber tile, a cell per group from content/skills.md, each skill with its logo masked to the tile's ink */
export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="panel tone-amber">
      <header className="panel-head">
        <h2 id="skills-title" className="panel-title">
          Stack
        </h2>
        <p className="panel-k print:hidden">
          <TransitionLink to="/stack" className="link-line hit-44">
            Open the Stack page
          </TransitionLink>
        </p>
      </header>
      <ul className="cells cells-four">
        {SKILL_GROUPS.map(group => (
          <li key={group.category} className="cell">
            <h3 className="cell-k">{group.category}</h3>
            <ul className="cell-skills">
              {group.skills.map(skill => {
                const logo = stackLogo(skill);
                return (
                  <li key={skill}>
                    {logo && <span className="cell-logo" aria-hidden="true" style={{ '--logo': logo } as CSSProperties} />}
                    {skill}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
