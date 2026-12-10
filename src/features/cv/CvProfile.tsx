import { CV_UPDATED, EXPERIENCES, PERSONAL_INFO } from '../../constants';
import { CvPanel } from './CvPanel';
import { GitHubMark, LinkedInMark, MailMark, PdfMark } from '../../shared/ContactIcons';
import { EmailCopy } from '../../shared/EmailCopy';
import { downloadResume } from '../home/Hero';

/** Whole years from the first month of work (`since`, YYYY-MM) to the CV's updated date, rounded */
function yearsSince(since: string, on: string) {
  const [year, month] = since.split('-').map(Number);
  const date = new Date(on);
  if (!year || !month || Number.isNaN(date.getTime())) return 0;
  return Math.round(((date.getFullYear() - year) * 12 + date.getMonth() + 1 - month) / 12);
}

const startYear = (period: string) => period.match(/\d{4}/)?.[0] ?? '';

/** The Profile panel: the years, who I am, the path that led here, and what I work on, then ways to reach me */
export function CvProfile() {
  const { since, headline, intro, focus } = PERSONAL_INFO;
  const years = yearsSince(since, CV_UPDATED);
  const path = [...EXPERIENCES].reverse();
  const links = [
    PERSONAL_INFO.github && { label: 'GitHub', handle: PERSONAL_INFO.github, href: `https://github.com/${PERSONAL_INFO.github}`, mark: <GitHubMark /> },
    PERSONAL_INFO.linkedin && { label: 'LinkedIn', handle: PERSONAL_INFO.linkedin, href: `https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`, mark: <LinkedInMark /> },
  ].filter(link => !!link);

  return (
    <CvPanel id="profile" title="Profile" tone="writing">
      <div className="pf">
        {years > 0 && (
          <div className="cv-cell pf-years">
            <span className="pf-figure">{years}</span>
            <p>years in software and data, since {since.slice(0, 4)}</p>
          </div>
        )}
        <div className="cv-cell pf-lead">
          <h3 className="pf-headline">{headline}</h3>
          <p>{intro}</p>
        </div>
        {path.length > 0 && (
          <div className="cv-cell pf-career">
            <h3 className="cv-h">Career</h3>
            <ol className="pf-path">
              {path.map(job => (
                <li key={job.id}>
                  <span className="pf-year">{startYear(job.period)}</span>
                  <span>
                    {job.role}, {job.company}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {focus.length > 0 && (
          <div className="cv-cell pf-focus">
            <h3 className="cv-h">Focus</h3>
            <ul className="pf-areas">
              {focus.map(area => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <ul className="pf-links">
        <li className="cv-cell cv-contact">
          <MailMark />
          <span className="cv-contact-name">Email</span>
          <EmailCopy email={PERSONAL_INFO.email} />
        </li>
        {links.map(link => (
          <li key={link.label} className="cv-cell cv-contact">
            {link.mark}
            <span className="cv-contact-name">{link.label}</span>
            <a href={link.href} target="_blank" rel="noreferrer" className="link-line">
              {link.handle}
            </a>
          </li>
        ))}
        <li className="cv-cell cv-contact print:hidden">
          <PdfMark />
          <span className="cv-contact-name">Resume</span>
          <button type="button" className="link-line" onClick={() => downloadResume(PERSONAL_INFO.resumeUrl)}>
            Download PDF
          </button>
        </li>
      </ul>
    </CvPanel>
  );
}
