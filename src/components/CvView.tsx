import { useEffect, useState } from 'react';

import { CV_SECTIONS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO } from '../constants';
import { formatPostDate } from '../lib/utils';
import { Band } from './Band';
import { EmailCopy } from './EmailCopy';
import { ExperienceSection, Skills } from './Experience';
import { downloadResume } from './Hero';
import { SEO } from './SEO';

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

/** "Mithun Reddy Sudireddy's CV: Data Engineer at HSBC, before that Pentagram InfoTech and Zensar Technologies. …" */
function cvDescription() {
  const [current, ...earlier] = EXPERIENCES;
  const before = earlier.map(job => job.company);
  const jobs = current
    ? `${current.role} at ${current.company}${before.length ? `, before that ${before.join(' and ')}` : ''}. `
    : '';
  return `${PERSONAL_INFO.name}'s CV: ${jobs}Experience, education and skills, with a PDF to download.`;
}

export function CvView() {
  const time = useClock();
  const education = CV_SECTIONS.find(s => s.title.toLowerCase() === 'education')?.entries ?? [];

  return (
    <>
      <SEO title="CV" description={cvDescription()} path="/cv" />

      <Band tone="paper" app="cv" heading={PERSONAL_INFO.name}>
        {CV_UPDATED && (
          <p className="band-line">
            Updated <time dateTime={CV_UPDATED}>{formatPostDate(CV_UPDATED, 'long')}</time>
          </p>
        )}
        <EmailCopy email={PERSONAL_INFO.email} />
      </Band>

      <ExperienceSection experiences={EXPERIENCES} />

      <Skills />

      {/* The last row: where I studied, the PDF, and the time where I am */}
      <div className="cv-foot">
        <section aria-labelledby="education-title" className="t tone-mint cv-edu">
          <h2 id="education-title" className="t-lab">
            Education
          </h2>
          {education.length ? (
            education.map((entry, i) => (
              <div key={i} className="cv-edu-entry">
                <p className="t-name">{entry.name}</p>
                <p className="t-sm">
                  {[entry.sub, entry.detail, entry.place].filter(Boolean).join(', ')}
                </p>
              </div>
            ))
          ) : (
            <p className="t-sm">Nothing here yet. Add entries in content/cv.md.</p>
          )}
        </section>

        <button type="button" onClick={() => downloadResume(PERSONAL_INFO.resumeUrl)} className="t tone-salmon cv-pdf print:hidden">
          <svg className="t-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          <span className="t-lab">Download PDF</span>
        </button>

        <div className="t tone-pane cv-clock print:hidden">
          <time className="t-figure t-figure-sm">{time || '\u00a0'}</time>
          <span className="t-lab">Hyderabad, GMT+5:30</span>
        </div>
      </div>

      <footer className="hidden print:block pt-6 border-t border-black/15 text-[12px] text-black/60">
        <div className="flex justify-between items-baseline">
          <span>{PERSONAL_INFO.name}, {PERSONAL_INFO.role}</span>
          <span>https://mithun.fyi/cv</span>
        </div>
      </footer>
    </>
  );
}
