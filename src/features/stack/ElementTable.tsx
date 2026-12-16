import { CSSProperties } from 'react';

import { STACK_GROUPS } from './stack';
import { StackIcon } from './StackIcon';

/** The /stack page as a type case: a compartment per group in content/skills.md, a numbered sort per tool in its
    group's colour. `shown` is the group set in the stick above the case: its sorts are moved there (in the page,
    not only on screen, so the reading order matches) and their compartment keeps their empty places */
export function ElementTable({ shown = null }: { shown?: string | null }) {
  let number = 0;
  const numbered = STACK_GROUPS.map(group => ({ group, skills: group.skills.map(skill => ({ skill, n: (number += 1) })) }));
  const sort = (skill: string, n: number, tone: string) => (
    <li key={skill} data-flip-id={skill} className={`el tone-${tone}`} style={{ '--i': n } as CSSProperties}>
      <span className="el-n" aria-hidden="true">
        {String(n).padStart(2, '0')}
      </span>
      <StackIcon skill={skill} />
      <span className="el-name">{skill}</span>
    </li>
  );
  const set = numbered.find(r => r.group.slug === shown);

  return (
    <div className="el-table">
      {set && (
        <section className="el-stick" data-flip-id="stick" aria-labelledby="el-stick-title">
          <h3 id="el-stick-title" className="sr-only">
            {set.group.category}, set in the stick
          </h3>
          <ul className="el-tiles">{set.skills.map(({ skill, n }) => sort(skill, n, set.group.tone))}</ul>
        </section>
      )}
      {numbered.map(({ group, skills }) => (
        <section key={group.slug} id={group.slug} className="el-row" aria-labelledby={`${group.slug}-title`} data-dim={(shown !== null && shown !== group.slug) || undefined}>
          <header className="el-label" data-flip-id={`label-${group.slug}`}>
            <h3 id={`${group.slug}-title`}>{group.category}</h3>
            <p>{group.slug === shown ? 'In the stick' : `${skills.length} tools`}</p>
          </header>
          <ul className="el-tiles">
            {skills.map(({ skill, n }) =>
              group.slug === shown ? <li key={skill} className="el el-gap" aria-hidden="true" /> : sort(skill, n, group.tone),
            )}
          </ul>
        </section>
      ))}
    </div>
  );
}
