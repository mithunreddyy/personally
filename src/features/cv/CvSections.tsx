import { Fragment, ReactNode } from 'react';

import { CvSection, Experience } from '../../types';
import { TransitionLink } from '../../shared/List';
import { SKILL_COUNT, STACK_GROUPS } from '../stack/stack';
import { CvPanel } from './CvPanel';

/* The CV as a summary a recruiter reads in one pass: every fact is on screen, and only a job's bullets fold away */

const until = (period: string) => period.replace(/ to present$/, ' to now');

function JobHead({ job, folds }: { job: Experience; folds: boolean }) {
  return (
    <>
      <span className="job-co">{job.company}</span>
      <span className="job-when">{until(job.period)}</span>
      {folds && (
        <svg className="job-mark" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      )}
      <span className="job-role">{[job.role, job.location].filter(Boolean).join(', ')}</span>
    </>
  );
}

/** A row per job. The bullets sit in a <details> so they stay in the HTML (search, find in page, print); the
    current job starts open */
export function ExperienceSection({ experiences }: { experiences: Experience[] }) {
  return (
    <CvPanel id="experience" title="Experience" tone="experience">
      <ul className="jobs">
        {experiences.map((job, i) => (
          <li key={job.id} className="job">
            {job.highlights.length ? (
              <details open={i === 0}>
                <summary>
                  <JobHead job={job} folds />
                </summary>
                <ul className="job-points">
                  {job.highlights.map(line => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </details>
            ) : (
              <div className="job-static">
                <JobHead job={job} folds={false} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </CvPanel>
  );
}

/** Every tool as a word, in its group, so a search for "dbt" finds it. The icons live on /stack */
export function StackSection() {
  return (
    <CvPanel
      id="stack"
      title="Stack"
      tone="stack"
      note={
        <TransitionLink to="/stack" className="link-line hit-44">
          {SKILL_COUNT} tools as icons
        </TransitionLink>
      }
    >
      <dl className="stack-words">
        {STACK_GROUPS.map(group => (
          <Fragment key={group.slug}>
            <dt>{group.category}</dt>
            <dd>{group.skills.join(', ')}</dd>
          </Fragment>
        ))}
      </dl>
    </CvPanel>
  );
}

/** Education, and any other section content/cv.md gains (certifications, awards): a line each, in one panel */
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
