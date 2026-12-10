import { SKILL_GROUPS } from '../../constants';
import { SkillGroup } from '../../types';
import { stackTone } from '../../lib/palette';

const toned = (groups: SkillGroup[]) =>
  groups.map((group, i) => ({
    ...group,
    slug: group.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    tone: stackTone(i),
  }));

export const STACK_GROUPS = toned(SKILL_GROUPS);

export const SKILL_COUNT = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);
