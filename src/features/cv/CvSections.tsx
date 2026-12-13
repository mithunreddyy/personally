import { Fragment, ReactNode } from 'react';

import { CV_PROJECTS, CV_SKILLS } from '../../constants';
import { CvSection, Experience } from '../../types';
import { TransitionLink } from '../../shared/List';
import { CvPanel } from './CvPanel';
import { TimelineJob } from './TimelineJob';

export function ExperienceSection({ experiences }: { experiences: Experience[] }) {
  return (
    <CvPanel id="experience" title="Experience" tone="experience">
      <ol className="jobs">
        {experiences.map((job, i) => <TimelineJob key={job.id} job={job} current={i === 0} />)}
      </ol>
    </CvPanel>
  );
}

export function ProjectsSection() {
  if (!CV_PROJECTS.length) return null;
  return (
    <CvPanel id="projects" title="Selected projects" tone="projects">
      <div className="cv-projects">
        {CV_PROJECTS.map(project => (
          <article key={project.title}>
            <h3>{project.id
              ? <TransitionLink className="link-line hit-44" to={`/work/${project.id}`}>{project.title}</TransitionLink>
              : project.title}</h3>
            <div>
              <p>{project.summary}</p>
              <ul>{project.highlights.map(point => <li key={point}>{point}</li>)}</ul>
            </div>
          </article>
        ))}
      </div>
    </CvPanel>
  );
}

export function StackSection() {
  return (
    <CvPanel
      id="stack"
      title="Technical skills"
      tone="stack"
      note={<TransitionLink to="/stack" className="link-line hit-44">Tool icons</TransitionLink>}
    >
      <dl className="stack-words">
        {CV_SKILLS.map(group => (
          <Fragment key={group.label}>
            <dt>{group.label}</dt>
            <dd>{group.value}</dd>
          </Fragment>
        ))}
      </dl>
    </CvPanel>
  );
}

export function EntrySections({ sections }: { sections: (CvSection & { id: string })[] }): ReactNode {
  if (!sections.length) return null;
  return (
    <CvPanel id={sections[0].id} title="Education and certification" tone="education">
      <ul className="entries">
        {sections.flatMap(section =>
          section.entries.map(entry => (
            <li key={`${section.id}-${entry.name}`}>
              <strong>{section.title}</strong> · {[entry.name, entry.sub, entry.detail, entry.place].filter(Boolean).join(', ')}
            </li>
          )),
        )}
      </ul>
    </CvPanel>
  );
}
