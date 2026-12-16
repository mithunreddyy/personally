import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';

import { SKILL_COUNT, STACK_GROUPS } from './stack';
import { Band } from '../home/Band';
import { appear } from '../../shared/List';
import { SEO } from '../../shared/SEO';
import { ElementTable } from './ElementTable';

gsap.registerPlugin(useGSAP, Flip);

/** /stack as a type case of tools: a compartment per group in content/skills.md, a numbered sort per tool.
    A group button in the band lifts that group's sorts out of their compartment and sets them in the stick
    above the case; another group puts them back as the new ones come forward, and All puts everything away */
export function StackView() {
  const [shown, setShown] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);
  // Where every sort was the moment before a pick, so after React moves them they can travel from there
  const before = useRef<Flip.FlipState | null>(null);
  const [moved, setMoved] = useState(false);

  useGSAP(
    () => {
      const state = before.current;
      before.current = null;
      if (!state) return;
      Flip.from(state, {
        targets: gsap.utils.toArray<HTMLElement>('[data-flip-id]', panel.current),
        duration: 0.6,
        ease: 'power3.inOut',
        // The sorts going into the stick leave first, then the rest of the case closes up behind them
        stagger: { amount: 0.18 },
        absolute: false,
        nested: true,
        prune: true,
      });
    },
    { scope: panel, dependencies: [shown] },
  );

  const pick = (slug: string | null) => {
    if (slug === shown) return;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      before.current = Flip.getState(gsap.utils.toArray<HTMLElement>('[data-flip-id]', panel.current));
    setMoved(true);
    setShown(slug);
  };

  return (
    <>
      <SEO title="Stack" description={`The tools I work with, in ${STACK_GROUPS.length} groups: ${STACK_GROUPS.map(g => g.category).join(', ')}.`} path="/stack" />

      <Band tone="stack" app="stack" tile="stack" compact>
        <p className="band-summary">
          {SKILL_COUNT} tools in {STACK_GROUPS.length} groups.
        </p>
        <div role="group" aria-label="Set in the stick" className="band-pills">
          {[{ slug: null, category: 'All' }, ...STACK_GROUPS].map(g => (
            <button key={g.category} type="button" className="chip" aria-pressed={shown === g.slug} onClick={() => pick(g.slug)}>
              {g.category}
            </button>
          ))}
        </div>
      </Band>

      <div className="appear" style={appear(80)}>
        <section ref={panel} className="panel tone-stack-5 el-panel" aria-labelledby="el-title" data-moved={moved || undefined}>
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
