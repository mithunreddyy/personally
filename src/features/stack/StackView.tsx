import { useState } from 'react';

import { SKILL_COUNT, STACK_GROUPS } from './stack';
import { Band } from '../home/Band';
import { appear } from '../../shared/List';
import { SEO } from '../../shared/SEO';
import { ElementTable } from './ElementTable';

/** /stack as a periodic table of tools: a row per group in content/skills.md, a numbered element tile per tool.
    The group buttons in the band bring one row forward and let the others recede */
export function StackView() {
  const [shown, setShown] = useState<string | null>(null);

  return (
    <>
      <SEO title="Stack" description={`The tools I work with, in ${STACK_GROUPS.length} groups: ${STACK_GROUPS.map(g => g.category).join(', ')}.`} path="/stack" />

      <Band tone="stack" app="stack" tile="stack" compact>
        <p className="band-summary">
          {SKILL_COUNT} tools in {STACK_GROUPS.length} groups.
        </p>
        <div role="group" aria-label="Bring forward" className="band-pills">
          {[{ slug: null, category: 'All' }, ...STACK_GROUPS].map(g => (
            <button key={g.category} type="button" className="chip" aria-pressed={shown === g.slug} onClick={() => setShown(g.slug)}>
              {g.category}
            </button>
          ))}
        </div>
      </Band>

      <div className="appear" style={appear(80)}>
        <section className="panel tone-stack-5 el-panel" aria-labelledby="el-title">
          <header className="panel-head">
            <h2 id="el-title" className="panel-title">
              Tools
            </h2>
            <p className="panel-k">Grouped the way I think about them</p>
          </header>
          <ElementTable shown={shown} />
        </section>
      </div>
    </>
  );
}
