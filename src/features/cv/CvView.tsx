import { useEffect } from 'react';

import { CV_SECTIONS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO } from '../../constants';
import { formatPostDate } from '../../lib/utils';
import { Band } from '../home/Band';
import { downloadResume } from '../home/Hero';
import { EmailCopy } from '../../shared/EmailCopy';
import { CvProfile } from './CvProfile';
import { EntrySections, ExperienceSection, StackSection } from './CvSections';
import { SEO, SITE_URL } from '../../shared/SEO';

const EXTRA = CV_SECTIONS.map(section => ({ ...section, id: section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') }));

/** Whole years from the first month of work (`since`, YYYY-MM) to the CV's updated date, rounded */
function yearsSince(since: string, on: string) {
  const [year, month] = since.split('-').map(Number);
  const date = new Date(on);
  if (!year || !month || Number.isNaN(date.getTime())) return 0;
  return Math.round(((date.getFullYear() - year) * 12 + date.getMonth() + 1 - month) / 12);
}

/** "Mithun Reddy Sudireddy's CV: GCP AI Engineer at CSI Global (client: HSBC), before that Pentagram InfoTech and Zensar Technologies. …" */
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
    const openAll = () => document.querySelectorAll<HTMLDetailsElement>('.job details').forEach(d => (d.open = true));
    window.addEventListener('beforeprint', openAll);
    return () => window.removeEventListener('beforeprint', openAll);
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
          jobTitle: PERSONAL_INFO.role,
          worksFor: EXPERIENCES[0] && { '@type': 'Organization', name: EXPERIENCES[0].company },
          alumniOf: CV_SECTIONS.find(s => s.title === 'Education')?.entries.map(e => ({ '@type': 'CollegeOrUniversity', name: e.name })),
          sameAs: [`https://github.com/${PERSONAL_INFO.github}`, `https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`],
        }}
      />

      <Band tone="cv" app="cv" heading={PERSONAL_INFO.name} compact>
        <p className="band-line cv-role">
          {current && `${current.role} at ${current.company}`}
          {current && years > 0 && ' · '}
          {years > 0 && `${years} years`}
        </p>
        <div className="cv-actions print:hidden">
          <button type="button" className="cv-action" onClick={() => downloadResume(PERSONAL_INFO.resumeUrl)}>
            Download CV PDF
          </button>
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
      <StackSection />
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
