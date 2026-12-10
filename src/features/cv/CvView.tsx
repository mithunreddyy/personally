import { CV_SECTIONS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO, PROJECTS } from '../../constants';
import { formatPostDate } from '../../lib/utils';
import { Band } from '../home/Band';
import { CvProfile } from './CvProfile';
import { EntrySections, ExperienceSection, ProjectsSection, StackSection } from './CvSections';
import { SEO, SITE_URL } from '../../shared/SEO';

const EXTRA = CV_SECTIONS.map(section => ({ ...section, id: section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') }));

const PARTS = [
  { id: 'profile', title: 'Profile' },
  { id: 'experience', title: 'Experience' },
  { id: 'stack', title: 'Stack' },
  ...(PROJECTS.length ? [{ id: 'projects', title: 'Projects' }] : []),
  ...(EXTRA.length ? [{ id: EXTRA[0].id, title: EXTRA.map(section => section.title).join(' and ') }] : []),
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
      <SEO
        title="CV"
        description={cvDescription()}
        path="/cv"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: PERSONAL_INFO.name,
          url: SITE_URL,
          jobTitle: PERSONAL_INFO.role,
          worksFor: EXPERIENCES[0] && { '@type': 'Organization', name: EXPERIENCES[0].company },
          alumniOf: CV_SECTIONS.find(s => s.title === 'Education')?.entries.map(e => ({ '@type': 'CollegeOrUniversity', name: e.name })),
          sameAs: [`https://github.com/${PERSONAL_INFO.github}`, `https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`],
        }}
      />

      <Band tone="cv" app="cv" heading={PERSONAL_INFO.name} compact>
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

      <CvProfile />
      <ExperienceSection experiences={EXPERIENCES} updated={CV_UPDATED} />
      <StackSection />
      <ProjectsSection projects={PROJECTS} />
      <EntrySections sections={EXTRA} />

      <footer className="hidden print:block pt-6 border-t border-black/15 text-[12px] text-black/60">
        <div className="flex justify-between items-baseline">
          <span>{PERSONAL_INFO.name}, {PERSONAL_INFO.role}</span>
          <span>https://mithun.fyi/cv</span>
        </div>
      </footer>
    </>
  );
}
