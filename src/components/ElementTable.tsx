import { CSSProperties } from 'react';

import { STACK_GROUPS } from '../lib/stack';
import { StackIcon } from './StackIcon';

/** The /stack page: a periodic table of tools, a row per group in content/skills.md, a numbered element tile per
    tool in its group's colour. `shown` brings one group forward and lets the others recede */
export function ElementTable({ shown = null }: { shown?: string | null }) {
  let number = 0;
  return (
    <div className="el-table">
      {STACK_GROUPS.map(group => (
        <section key={group.slug} id={group.slug} className="el-row" aria-labelledby={`${group.slug}-title`} data-dim={(shown !== null && shown !== group.slug) || undefined}>
          <header className="el-label">
            <h3 id={`${group.slug}-title`}>{group.category}</h3>
            <p>{group.skills.length} tools</p>
          </header>
          <ul className="el-tiles">
            {group.skills.map(skill => {
              number += 1;
              return (
                <li key={skill} className={`el tone-${group.tone}`} style={{ '--i': number } as CSSProperties}>
                  <span className="el-n" aria-hidden="true">
                    {String(number).padStart(2, '0')}
                  </span>
                  <StackIcon skill={skill} />
                  <span className="el-name">{skill}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
