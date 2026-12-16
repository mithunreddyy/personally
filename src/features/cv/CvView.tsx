import { useEffect } from 'react';

import { CV_HEADLINE, CV_SECTIONS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO } from '../../constants';
import { formatPostDate } from '../../lib/utils';
import { Band } from '../home/Band';
import { EmailCopy } from '../../shared/EmailCopy';
import { CvProfile } from './CvProfile';
import { EntrySections, ExperienceSection, ProjectsSection, StackSection } from './CvSections';
import { SEO, SITE_URL } from '../../shared/SEO';

const EXTRA = CV_SECTIONS.map(section => ({ ...section, id: section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') }));

function yearsSince(since: string, on: string) {
  const [year, month] = since.split('-').map(Number);
  const [endYear, endMonth] = on.split('-').map(Number);
  return endYear - year - Number(endMonth < month);
}

function cvDescription() {
  const [current, ...earlier] = EXPERIENCES;
  const before = earlier.map(job => job.company);
  const jobs = current
    ? `${current.role} at ${current.company}${before.length ? `, before that ${before.join(' and ')}` : ''}. `
    : '';
  return `${PERSONAL_INFO.name}'s CV: ${jobs}Experience, stack, projects and education, with a PDF to download.`;
}

export function CvView() {
  const current = EXPERIENCES[0];
  const years = yearsSince(PERSONAL_INFO.since, CV_UPDATED);

  // A folded job would print without its bullets, so printing opens them all
  useEffect(() => {
    const folded = new Set<HTMLDetailsElement>();
    const jobs = document.querySelectorAll<HTMLDetailsElement>('.job details');
    const openAll = () => {
      jobs.forEach(d => d.removeAttribute('name'));
      jobs.forEach(d => {
        if (!d.open) folded.add(d);
        d.open = true;
      });
    };
    const restore = () => {
      folded.forEach(d => (d.open = false));
      folded.clear();
      jobs.forEach(d => d.name = 'experience');
    };
    window.addEventListener('beforeprint', openAll);
    window.addEventListener('afterprint', restore);
    return () => {
      window.removeEventListener('beforeprint', openAll);
      window.removeEventListener('afterprint', restore);
    };
  }, []);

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
          jobTitle: current?.role ?? PERSONAL_INFO.role,
          worksFor: EXPERIENCES[0] && { '@type': 'Organization', name: EXPERIENCES[0].company },
          alumniOf: CV_SECTIONS.find(s => s.title === 'Education')?.entries.map(e => ({ '@type': 'CollegeOrUniversity', name: e.name })),
          sameAs: [`https://github.com/${PERSONAL_INFO.github}`, `https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`],
        }}
      />

      <Band tone="cv" app="cv" tile="about" heading={PERSONAL_INFO.name} compact quiet>
        <p className="band-line cv-role">
          {current && `${current.role} at ${current.company}`}
          {current && years > 0 && ' · '}
          {years > 0 && `${years}+ years in engineering`}
        </p>
        <div className="cv-actions print:hidden">
          <a className="cv-action" href={PERSONAL_INFO.resumeUrl} download="Mithun_Reddy_Resume.pdf">
            Download CV PDF
          </a>
          <span className="cv-action cv-action-mail">
            <EmailCopy email={PERSONAL_INFO.email} />
          </span>
          <a href={`https://github.com/${PERSONAL_INFO.github}`} target="_blank" rel="noreferrer" className="link-line hit-44">
            GitHub
          </a>
          <a href={`https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`} target="_blank" rel="noreferrer" className="link-line hit-44">
            LinkedIn
          </a>
        </div>
        {CV_UPDATED && (
          <p className="cv-updated">
            Updated <time dateTime={CV_UPDATED}>{formatPostDate(CV_UPDATED, 'long')}</time>
          </p>
        )}
      </Band>

      <CvProfile />
      <ExperienceSection experiences={EXPERIENCES} />
      <ProjectsSection />
      <StackSection />
      <EntrySections sections={EXTRA} />

      <footer className="hidden print:block pt-2 text-[12px]">
        {CV_HEADLINE} · {PERSONAL_INFO.email} · mithun.fyi/cv
      </footer>
    </>
  );
}
