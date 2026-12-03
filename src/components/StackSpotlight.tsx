import { STACK_GROUPS } from '../lib/stack';
import { StackIcon } from './StackIcon';
import { TileTone } from '../types';

const tone = (name: TileTone) => `tone-${name}`;

/** Stack as a periodic table in miniature: one cell per tool in its group's colour, in the order of
    content/skills.md, so each group is a run of one colour. On the shared clock one group lights at a time while
    the rest recede, and the caption names it and its tools. Still, or off screen, nothing is dimmed. The full
    list is always in the page for screen readers and print */
export function StackSpotlight({ tick, still, detail = false }: { tick: number; still: boolean; detail?: boolean }) {
  const lit = still ? -1 : tick % STACK_GROUPS.length;
  const group = STACK_GROUPS[lit];
  return (
    <>
      <span className="el-cells" aria-hidden="true">
        {STACK_GROUPS.map((g, gi) =>
          g.skills.map(skill => (
            <span key={skill} className={`el-cell ${tone(g.tone)}`} data-dim={(lit >= 0 && lit !== gi) || undefined}>
              <StackIcon skill={skill} />
            </span>
          )),
        )}
      </span>
      <span className="el-caption" aria-hidden="true">
        {group ? (
          <span key={lit} className="el-roll">
            <span>{group.category}</span>
            <span className="el-count">{detail ? group.skills.join(', ') : `${group.skills.length} tools`}</span>
          </span>
        ) : (
          <span>
            {STACK_GROUPS.reduce((n, g) => n + g.skills.length, 0)} tools in {STACK_GROUPS.length} groups
          </span>
        )}
      </span>
    </>
  );
}
