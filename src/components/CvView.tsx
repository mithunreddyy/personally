import { CV_SECTIONS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO, PROJECTS } from '../constants';
import { formatPostDate } from '../lib/utils';
import { Band } from './Band';
import { EntryPanels, ExperiencePanel, ProfilePanel, ProjectsPanel, StackPanel } from './CvSections';
import { SEO } from './SEO';

const EXTRA = CV_SECTIONS.map(section => ({ ...section, id: section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') }));

const PARTS = [
  { id: 'profile', title: 'Profile' },
  { id: 'experience', title: 'Experience' },
  { id: 'stack', title: 'Stack' },
  ...(PROJECTS.length ? [{ id: 'projects', title: 'Projects' }] : []),
  ...EXTRA,
];

/** "Mithun Reddy Sudireddy's CV: Data Engineer at HSBC, before that Pentagram InfoTech and Zensar Technologies. …" */
function cvDescription() {
  const [current, ...earlier] = EXPERIENCES;
  const before = earlier.map(job => job.company);
  const jobs = current
    ? `${current.role} at ${current.company}${before.length ? `, before that ${before.join(' and ')}` : ''}. `
    : '';
  return `${PERSONAL_INFO.name}'s CV: ${jobs}Experience, stack, projects and education, with a PDF to download.`;
}

export function CvView() {
  return (
    <>
      <SEO title="CV" description={cvDescription()} path="/cv" />

      <Band tone="cv" app="cv" heading={PERSONAL_INFO.name}>
        {CV_UPDATED && (
          <p className="band-line">
            Updated <time dateTime={CV_UPDATED}>{formatPostDate(CV_UPDATED, 'long')}</time>
          </p>
        )}
        <nav aria-label="On this page" className="band-pills">
          {PARTS.map(part => (
            <a key={part.id} href={`#${part.id}`} className="chip">
              {part.title}
            </a>
          ))}
        </nav>
      </Band>

      <ProfilePanel current={EXPERIENCES[0]} />
      <ExperiencePanel experiences={EXPERIENCES} />
      <StackPanel />
      <ProjectsPanel projects={PROJECTS} />
      <EntryPanels sections={EXTRA} />

      <footer className="hidden print:block pt-6 border-t border-black/15 text-[12px] text-black/60">
        <div className="flex justify-between items-baseline">
          <span>{PERSONAL_INFO.name}, {PERSONAL_INFO.role}</span>
          <span>https://mithun.fyi/cv</span>
        </div>
      </footer>
    </>
  );
}
