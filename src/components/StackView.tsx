import { CSSProperties, useState } from 'react';

import { SKILL_COUNT, STACK_GROUPS, stackLogo, usedIn } from '../lib/stack';
import { Band } from './Band';
import { appear, TransitionLink } from './List';
import { SEO } from './SEO';

/** A skill's logo in the surrounding ink, or its first letter when public/stack/ has none */
function Logo({ skill }: { skill: string }) {
  const logo = stackLogo(skill);
  return logo ? (
    <span className="tool-logo" aria-hidden="true" style={{ '--logo': logo } as CSSProperties} />
  ) : (
    <span className="tool-letter" aria-hidden="true">
      {skill[0]}
    </span>
  );
}

/** /stack: one board of tiles, a smaller tile for each group in content/skills.md, and a compact row for each
    tool inside it. The buttons above show one group at a time */
export function StackView() {
  const [shown, setShown] = useState<string | null>(null);

  return (
    <>
      <SEO title="Stack" description={`The tools I work with, in ${STACK_GROUPS.length} groups: ${STACK_GROUPS.map(g => g.category).join(', ')}.`} path="/stack" />

      <Band tone="amber" app="stack" tile="stack">
        <p className="band-summary">
          {SKILL_COUNT} tools in {STACK_GROUPS.length} groups.
        </p>
        <div role="group" aria-label="Show" className="band-pills">
          {[{ slug: null, category: 'All' }, ...STACK_GROUPS].map(g => (
            <button key={g.category} type="button" className="chip" aria-pressed={shown === g.slug} onClick={() => setShown(g.slug)}>
              {g.category}
            </button>
          ))}
        </div>
      </Band>

      <div className="appear board tone-paper" style={appear(80)} data-one={shown ? true : undefined}>
        {STACK_GROUPS.map(group => (
          <section key={group.slug} id={group.slug} aria-labelledby={`${group.slug}-title`} className={`module tone-${group.tone}`} hidden={shown !== null && shown !== group.slug}>
            <header className="module-head">
              <h2 id={`${group.slug}-title`} className="module-title">
                {group.category}
              </h2>
              <p className="module-count">{group.skills.length} tools</p>
            </header>
            <ul className="tools">
              {group.skills.map(skill => {
                const projects = usedIn(skill);
                return (
                  <li key={skill} className="tool">
                    <Logo skill={skill} />
                    <span className="tool-name">{skill}</span>
                    {projects.length > 0 && (
                      <span className="tool-note">
                        in{' '}
                        {projects.map((p, i) => (
                          <span key={p.id}>
                            {i > 0 && ', '}
                            <TransitionLink to={`/work/${p.id}`} className="link-line hit-44">
                              {p.title}
                            </TransitionLink>
                          </span>
                        ))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
