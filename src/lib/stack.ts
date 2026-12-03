import { CV_STACK, EXPERIENCES, PROJECTS, SKILL_GROUPS } from '../constants';
import { SkillGroup } from '../types';
import { stackTone } from './palette';

/** The projects whose frontmatter `tech` names this skill exactly */
export const usedIn = (skill: string) => PROJECTS.filter(p => p.tech.some(t => t.toLowerCase() === skill.toLowerCase()));

/** The jobs whose highlights name this skill */
export const usedAt = (skill: string) => {
  const word = new RegExp(`(^|[^\\w])${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\w])`, 'i');
  return EXPERIENCES.filter(job => job.highlights.some(line => word.test(line)));
};

const toned = (groups: SkillGroup[]) =>
  groups.map((group, i) => ({
    ...group,
    slug: group.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    tone: stackTone(i),
  }));

export const STACK_GROUPS = toned(SKILL_GROUPS);

/** The same tools in the CV's finer groups (content/cv.md) */
export const CV_STACK_GROUPS = toned(CV_STACK);

export const SKILL_COUNT = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);
