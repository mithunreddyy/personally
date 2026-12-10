import { Fragment } from 'react';

import { PERSONAL_INFO, PROJECTS } from '../../constants';
import { TransitionLink } from '../../shared/List';
import { CvPanel } from './CvPanel';

/** Who I am in two lines from profile.md, then the side projects as one line of links */
export function CvProfile() {
  const { headline, intro } = PERSONAL_INFO;
  return (
    <CvPanel id="profile" title="Profile" tone="writing">
      <div className="pf">
        <p className="pf-headline">{headline}</p>
        <p>{intro}</p>
        {PROJECTS.length > 0 && (
          <p className="pf-side">
            <span className="pf-side-k">Side projects</span>{' '}
            {PROJECTS.map((project, i) => (
              <Fragment key={project.id}>
                {i > 0 && ', '}
                <TransitionLink to={`/work/${project.id}`} className="link-line hit-44">
                  {project.title}
                </TransitionLink>
              </Fragment>
            ))}
          </p>
        )}
      </div>
    </CvPanel>
  );
}
