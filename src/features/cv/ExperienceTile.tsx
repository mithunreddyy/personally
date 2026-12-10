import { Experience } from '../../types';

const until = (period: string) => period.replace(/ to present$/, ' to now');

/** One job. Every job on the CV is this tile: the name block on the left, the work as tiles on the right */
export function ExperienceTile({ job }: { job: Experience }) {
  return (
    <li className="cv-cell xt">
      <header className="xt-head">
        <h3 className="cv-h">{job.company}</h3>
        <p className="xt-role">{job.role}</p>
        <p className="cv-meta">{until(job.period)}</p>
        {job.location && <p className="cv-meta">{job.location}</p>}
      </header>
      {job.highlights.length > 0 && (
        <ul className="xt-points">
          {job.highlights.map(line => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </li>
  );
}
