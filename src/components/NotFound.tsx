import { Band } from './Band';
import { SEO } from './SEO';

/** The band says what happened; the footer's tiles under it are the ways on */
export function NotFound() {
  return (
    <section aria-label="Page not found">
      <SEO title="Not found" description="This page does not exist." noindex />
      <Band tone="amber" app="404" heading="Nothing lives at this address">
        <p className="band-summary">It moved, or it was never here. The tiles below go everywhere on the site.</p>
      </Band>
    </section>
  );
}
