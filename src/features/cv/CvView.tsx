import { CV_HEADLINE, CV_SECTIONS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO } from '../../constants';
import { yearsSince } from '../../lib/career';
import { formatPostDate } from '../../lib/utils';
import { Band } from '../home/Band';
import { EmailCopy } from '../../shared/EmailCopy';
import { CvTiles } from './CvTiles';
import { SEO, SITE_URL } from '../../shared/SEO';

function cvDescription() {
  const [current, ...earlier] = EXPERIENCES;
  const before = earlier.map(job => job.company);
  const jobs = current
    ? `${current.role} at ${current.company}${before.length ? `, before that ${before.join(' and ')}` : ''}. `
    : '';
  return `${PERSONAL_INFO.name}'s CV: ${jobs}Experience, stack and education, with a PDF to download.`;
}

export function CvView() {
  const current = EXPERIENCES[0];
  const years = yearsSince(PERSONAL_INFO.since, CV_UPDATED);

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

      <Band tone="cv" app="cv" tile="about" heading={PERSONAL_INFO.name} compact quiet>
        <p className="band-line cv-role">
          {PERSONAL_INFO.role}
          {current && `, currently at ${current.company}`}
          {years > 0 && ' · '}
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

      <CvTiles />

      <footer className="hidden print:block pt-2 text-[12px]">
        {CV_HEADLINE} · {PERSONAL_INFO.email} · mithun.fyi/cv
      </footer>
    </>
  );
}
