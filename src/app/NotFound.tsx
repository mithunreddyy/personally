import { BLOG_POSTS } from '../constants';
import { Band } from '../features/home/Band';
import { TransitionLink } from '../shared/List';
import { SEO } from '../shared/SEO';

/** The band says what happened and offers the ways on */
export function NotFound() {
  return (
    <section aria-label="Page not found">
      <SEO title="Not found" description="This page does not exist." noindex />
      <Band tone="cv-1" app="404" heading="Nothing lives at this address">
        <p className="band-summary">It moved, or it was never here. Try one of these.</p>
        <nav aria-label="Places" className="band-pills">
          {[['/cv', 'CV'], ...(BLOG_POSTS.length ? [['/writing', 'Writing']] : []), ['/stack', 'Stack'], ['/activity', 'Activity']].map(([to, label]) => (
            <TransitionLink key={to} to={to} className="chip">
              {label}
            </TransitionLink>
          ))}
        </nav>
      </Band>
    </section>
  );
}
