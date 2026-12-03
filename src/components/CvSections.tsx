import { ReactNode, useEffect, useState } from 'react';

import { PERSONAL_INFO } from '../constants';
import { entryTone, roleTone } from '../lib/palette';
import { CV_STACK_GROUPS, SKILL_COUNT, usedAt, usedIn } from '../lib/stack';
import { CvSection, Experience, Project, TileTone } from '../types';
import { EmailCopy } from './EmailCopy';
import { downloadResume } from './Hero';
import { TransitionLink } from './List';
import { ProjectMark } from './ProjectMark';
import { StackIcon } from './StackIcon';

/* The CV in three levels: a panel per part of the CV (primary), a tile per role, group, project or entry
   inside it (section), and cells holding one fact each (content) */

const HOME_ZONE = 'Asia/Kolkata';

// Empty until mounted, so the prerendered page carries no build-time clock
function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now?.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: HOME_ZONE }) ?? '';
}

const until = (period: string) => period.replace(/ to present$/, ' to now');
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

function Panel({ id, title, tone, note, children }: { id: string; title: string; tone: TileTone; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`panel cv-panel tone-${tone}`}>
      <header className="panel-head">
        <h2 id={`${id}-title`} className="panel-title">
          {title}
        </h2>
        {note && <div className="panel-k">{note}</div>}
      </header>
      {children}
    </section>
  );
}

export function ProfilePanel({ current }: { current?: Experience }) {
  const time = useClock();
  const links = [
    PERSONAL_INFO.github && { label: 'GitHub', value: PERSONAL_INFO.github, href: `https://github.com/${PERSONAL_INFO.github}` },
    PERSONAL_INFO.linkedin && { label: 'LinkedIn', value: PERSONAL_INFO.linkedin, href: `https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}` },
  ].filter(link => !!link);

  return (
    <Panel id="profile" title="Profile" tone="cv-5">
      <div className="cv-profile">
        <div className="cv-sec cv-summary tone-cv-3">
          <p className="cv-lead">{sentence(PERSONAL_INFO.summary)}</p>
          <ul className="cv-contacts">
            <li className="cv-cell">
              <span className="cv-k">Email</span>
              <EmailCopy email={PERSONAL_INFO.email} />
            </li>
            {links.map(link => (
              <li key={link.label}>
                <a className="cv-cell cv-link" href={link.href} target="_blank" rel="noreferrer">
                  <span className="cv-k">{link.label}</span>
                  <span>{link.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {current && (
          <a className="cv-sec cv-now tone-cv-1" href="#experience">
            <span className="cv-k">{/present$/.test(current.period) ? 'Now' : 'Latest role'}</span>
            <span className="cv-big">{current.company}</span>
            <span>
              {current.role}, {until(current.period)}
            </span>
          </a>
        )}

        <button type="button" onClick={() => downloadResume(PERSONAL_INFO.resumeUrl)} className="t tone-cv-4 cv-pdf print:hidden">
          <svg className="t-ico" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          <span className="t-lab">Download PDF</span>
        </button>

        <div className="t tone-cv-2 cv-clock print:hidden">
          <time className="t-figure t-figure-sm">{time || ' '}</time>
          <span className="t-lab">Hyderabad, GMT+5:30</span>
        </div>
      </div>
    </Panel>
  );
}

export function ExperiencePanel({ experiences }: { experiences: Experience[] }) {
  const since = experiences.length ? experiences[experiences.length - 1].period.slice(0, 4) : '';
  return (
    <Panel id="experience" title="Experience" tone="experience" note={since && `${plural(experiences.length, 'role')} since ${since}`}>
      <ol className="cv-roles">
        {experiences.map((job, i) => (
          <li key={job.id} className={`cv-sec cv-role tone-${roleTone(i)}`}>
            <div className="cv-role-grid" data-bare={job.highlights.length ? undefined : true}>
              <div className="cv-role-head">
                <h3 className="cv-big">{job.company}</h3>
                <p className="cv-role-name">{job.role}</p>
                <ul className="cv-tags">
                  <li className="cv-tag">{until(job.period)}</li>
                  {job.location && <li className="cv-tag">{job.location}</li>}
                </ul>
              </div>
              {job.highlights.length > 0 && (
                <ul className="cv-points">
                  {job.highlights.map((line, n) => (
                    <li key={n} className="cv-cell">
                      {line}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/** Where a tool shows up in the CV's own content. A tool nothing names gets no line, and no level either */
function Used({ skill }: { skill: string }) {
  const jobs = usedAt(skill);
  const projects = usedIn(skill);
  if (!jobs.length && !projects.length) return null;
  return (
    <span className="cv-tool-note">
      {jobs.length > 0 && `At ${jobs.map(job => job.company).join(', ')}`}
      {jobs.length > 0 && projects.length > 0 && '. '}
      {projects.length > 0 && (
        <>
          In{' '}
          {projects.map((project, i) => (
            <span key={project.id}>
              {i > 0 && ', '}
              <TransitionLink to={`/work/${project.id}`} className="link-line hit-44">
                {project.title}
              </TransitionLink>
            </span>
          ))}
        </>
      )}
    </span>
  );
}

export function StackPanel() {
  return (
    <Panel
      id="stack"
      title="Stack"
      tone="stack-5"
      note={
        <>
          {SKILL_COUNT} tools in {CV_STACK_GROUPS.length} groups.{' '}
          <TransitionLink to="/stack" className="link-line hit-44 print:hidden">
            Open the Stack page
          </TransitionLink>
        </>
      }
    >
      <ul className="cv-stack">
        {CV_STACK_GROUPS.map(group => (
          <li key={group.slug} className={`cv-sec cv-group tone-${group.tone}`} data-wide={group.skills.length > 2 || undefined}>
            <h3 className="cv-group-title">{group.category}</h3>
            <ul className="cv-tools">
              {group.skills.map(skill => (
                <li key={skill} className="cv-cell cv-tool">
                  <StackIcon skill={skill} />
                  <span className="cv-tool-name">{skill}</span>
                  <Used skill={skill} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function ProjectsPanel({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  return (
    <Panel id="projects" title="Projects and results" tone="projects-5">
      <ul className="cv-projects">
        {projects.map(project => (
          <li key={project.id} className={`cv-sec cv-project tone-${project.tile}`}>
            <div className="cv-project-head">
              <h3 className="cv-big">{project.title}</h3>
              <ProjectMark project={project} className="cv-mark" />
            </div>
            <p className="cv-project-sum">{project.summary}</p>
            {project.figure ? (
              <p className="cv-cell cv-result">
                <span className="cv-figure">{project.figure}</span>
                <span>{project.figureNote}</span>
              </p>
            ) : (
              // No measured result: the first fact from the project's frontmatter stands in its place
              project.facts[0] && (
                <p className="cv-cell cv-result">
                  <span className="cv-k">{project.facts[0].label}</span>
                  <span>{project.facts[0].value}</span>
                </p>
              )
            )}
            <ul className="cv-tags" aria-label="Built with">
              {project.tech.map(tech => (
                <li key={tech} className="cv-tag">
                  {tech}
                </li>
              ))}
            </ul>
            <p className="cv-actions print:hidden">
              <TransitionLink to={`/work/${project.id}`} className="chip" aria-label={`${project.title} case study`}>
                Case study
              </TransitionLink>
              {project.link && (
                <a href={project.link} target="_blank" rel="noreferrer" className="chip" aria-label={`${project.title} source code`}>
                  Source
                </a>
              )}
            </p>
            {project.link && <p className="hidden print:block">{project.link}</p>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Education, and any other section content/cv.md gains (certifications, awards): a panel each, a tile per entry */
export function EntryPanels({ sections }: { sections: (CvSection & { id: string })[] }) {
  // Education first; a later section borrows a shade of its own family
  const tones: TileTone[] = ['education', 'writing-5', 'activity'];
  return (
    <div className="cv-extra">
      {sections.map((section, i) => (
        <Panel key={section.id} id={section.id} title={section.title} tone={tones[i % tones.length]}>
          <ul className="cv-entries">
            {section.entries.map((entry, n) => (
              <li key={n} className={`cv-sec cv-entry tone-${entryTone(i + n)}`}>
                <h3 className="cv-big">{entry.name}</h3>
                {entry.sub && <p className="cv-role-name">{entry.sub}</p>}
                <ul className="cv-tags">
                  {[entry.detail, entry.place].filter(Boolean).map(fact => (
                    <li key={fact} className="cv-tag">
                      {fact}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}
