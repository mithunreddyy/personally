import { CV_SKILLS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO, PROJECTS } from '../../constants';
import { yearsSince } from '../../lib/career';
import { EmailCopy } from '../../shared/EmailCopy';
import { TransitionLink } from '../../shared/List';
import { announce } from '../../shared/Notice';
import { SEO, SITE_URL } from '../../shared/SEO';
import { Band } from '../home/Band';

const URL = `${SITE_URL}/brief`;

async function share() {
  // Phones have a share sheet worth opening; on a computer the link itself is what gets pasted
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    await navigator.share({ title: `${PERSONAL_INFO.name}, ${PERSONAL_INFO.role}`, url: URL }).catch(() => {});
    return;
  }
  await navigator.clipboard?.writeText(URL).then(() => announce('Link copied, ready to paste'), () => {});
}

/** One screen for a recruiter with a minute: what I do, the proof, where I am, and how to reach me. Everything
    on it is read from the same content as the CV and the projects */
export function BriefView() {
  const [current, ...earlier] = EXPERIENCES;
  const years = yearsSince(PERSONAL_INFO.since, CV_UPDATED);
  const proofs = PROJECTS.filter(project => project.figure && project.figureNote).slice(0, 2);
  const place = PERSONAL_INFO.location || current?.location;
  const tools = CV_SKILLS.find(group => group.label === 'Data engineering')?.value;

  return (
    <>
      <SEO
        title={`In brief: ${PERSONAL_INFO.name}, ${PERSONAL_INFO.role}`}
        description={`${PERSONAL_INFO.name} in one screen: current role, measured results, location, contact details and the CV as a PDF.`}
        path="/brief"
      />
      <Band tone="cv" app="brief" heading={PERSONAL_INFO.name} compact quiet>
        <p className="band-line cv-role">
          {PERSONAL_INFO.role}
          {current && ` at ${current.company}`}
        </p>
        <div className="cv-actions print:hidden">
          <a className="cv-action" href={PERSONAL_INFO.resumeUrl} download="Mithun_Reddy_Resume.pdf">Download CV PDF</a>
          <span className="cv-action cv-action-mail"><EmailCopy email={PERSONAL_INFO.email} /></span>
          <a href={`https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`} target="_blank" rel="noreferrer" className="link-line hit-44">LinkedIn</a>
          <button type="button" className="link-line hit-44" onClick={share}>Share</button>
        </div>
      </Band>

      <div className="brief">
        <section className="t brief-t brief-wide tone-activity">
          <h2>What I do</h2>
          <p className="brief-say">{PERSONAL_INFO.intro}</p>
          {tools && <p>{tools}</p>}
        </section>
        <section className="t brief-t tone-education">
          <h2>Experience</h2>
          {years > 0 && <p className="brief-big">{years}+ years</p>}
          <p>{[current, ...earlier].filter(Boolean).map(job => job.company.replace(/\s*\(.*\)$/, '')).join(', ')}</p>
        </section>
        {place && (
          <section className="t brief-t tone-writing">
            <h2>Where</h2>
            <p className="brief-big brief-place">{place}</p>
            {PERSONAL_INFO.availability && <p>{PERSONAL_INFO.availability}</p>}
          </section>
        )}
        {proofs.map(project => (
          <TransitionLink key={project.id} to={`/work/${project.id}`} className={`t brief-t tone-${project.tile}`}>
            <h2>{project.title}</h2>
            <p className="brief-big">{project.figure}</p>
            <p>{project.figureNote}</p>
          </TransitionLink>
        ))}
      </div>
      <p className="brief-more">
        <TransitionLink to="/cv" className="link-line hit-44">Read the full CV</TransitionLink>
      </p>
    </>
  );
}
