import { BlogPost, CaseBlock, CaseSection, CvSection, Experience, PersonalInfo, Project, SkillGroup } from '../types';

import { projectTone } from './palette';
import { calculateReadTime, parsePostDate } from './utils';

type Frontmatter = Record<string, string | number | boolean | string[]>;

const files = (glob: Record<string, string>) =>
  Object.entries(glob)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, raw]) => ({ path, ...parseMarkdown(raw) }));

const slugOf = (path: string) =>
  path.split('/').pop()!.replace(/\.md$/, '').replace(/^\d+-/, '');

function scalar(raw: string): string | number | boolean {
  const v = raw.trim();
  if (v.startsWith('"') && v.endsWith('"')) return JSON.parse(v);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v !== '' && !isNaN(Number(v))) return Number(v);
  return v;
}

/** Splits a file into `key: value` frontmatter (with `- item` lists) and a body. */
function parseMarkdown(raw: string): { data: Frontmatter; body: string } {
  const match = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw.trim() };

  const data: Frontmatter = {};
  let listKey: string | null = null;
  for (const line of match[1].split('\n')) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      (data[listKey] as string[]).push(String(scalar(item[1])));
      continue;
    }
    const pair = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!pair) continue;
    if (pair[2] === '') {
      listKey = pair[1];
      data[listKey] = [];
    } else {
      listKey = null;
      data[pair[1]] = scalar(pair[2]);
    }
  }
  return { data, body: match[2].trim() };
}

const bulletsOf = (body: string) =>
  body
    .split('\n')
    .map(l => l.match(/^-\s+(.*)$/)?.[1])
    .filter((l): l is string => Boolean(l));

const str = (v: Frontmatter[string] | undefined, fallback = '') =>
  typeof v === 'string' ? v : fallback;

// Root-relative paths in content point into public/, so they need the deploy base prefix
const asset = (path: string) =>
  path.startsWith('/') ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path;

const profile = files(import.meta.glob('/content/profile.md', { query: '?raw', import: 'default', eager: true }))[0];

export const PERSONAL_INFO: PersonalInfo = {
  name: str(profile.data.name),
  role: str(profile.data.role),
  location: str(profile.data.location),
  email: str(profile.data.email),
  github: str(profile.data.github),
  linkedin: str(profile.data.linkedin),
  birthYear: Number(profile.data.birthYear),
  resumeUrl: asset(str(profile.data.resumeUrl)),
  summary: profile.body,
};

export const EXPERIENCES: Experience[] = files(
  import.meta.glob('/content/experience/*.md', { query: '?raw', import: 'default', eager: true }),
).map(({ path, data, body }) => ({
  id: slugOf(path),
  role: str(data.role),
  company: str(data.company),
  location: str(data.location),
  period: str(data.period),
  highlights: bulletsOf(body),
}));

const list = (v: Frontmatter[string] | undefined) => (Array.isArray(v) ? v : []);

const pair = (line: string) => {
  const at = line.indexOf(' | ');
  return { label: line.slice(0, at).trim(), value: line.slice(at + 3).trim() };
};


function blocksOf(text: string): CaseBlock[] {
  return text
    .split(/\n\s*\n/)
    .map(chunk => chunk.trim())
    .filter(Boolean)
    .map((chunk): CaseBlock => {
      const items = bulletsOf(chunk);
      if (!items.length) return { kind: 'text', text: chunk.replace(/\s*\n\s*/g, ' ') };
      return items.every(item => item.includes(' | '))
        ? { kind: 'rows', rows: items.map(pair) }
        : { kind: 'list', items };
    });
}

/** A case study body: a lead paragraph, then "## " sections */
function caseOf(body: string): { intro: string; sections: CaseSection[] } {
  const [intro, ...parts] = body.split(/^##\s+/m);
  return {
    intro: intro.trim().replace(/\s*\n\s*/g, ' '),
    sections: parts.map(part => {
      const [title, ...rest] = part.split('\n');
      const name = title.trim();
      return {
        id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        title: name,
        blocks: blocksOf(rest.join('\n')),
      };
    }),
  };
}

export const PROJECTS: Project[] = files(
  import.meta.glob('/content/projects/*.md', { query: '?raw', import: 'default', eager: true }),
)
  // `draft: true` keeps a project off the site until it has a write-up
  .filter(({ data }) => data.draft !== true)
  .map(({ path, data, body }) => ({
  id: slugOf(path),
  title: str(data.title),
  summary: str(data.summary),
  ...caseOf(body),
  facts: list(data.facts).filter(line => line.includes(' | ')).map(pair),
  notes: list(data.notes)
    .filter(line => line.includes(' | '))
    .map(line => {
      const { label, value } = pair(line);
      return { text: label, url: value };
    }),
  tech: list(data.tech),
  link: str(data.link) || undefined,
  demoUrl: str(data.demoUrl) || undefined,
  logo: str(data.logo) || undefined,
  mark: str(data.mark) || undefined,
  outcome: str(data.outcome) || undefined,
  figure: str(data.figure) || undefined,
  figureNote: str(data.figureNote) || undefined,
  media: str(data.media) || undefined,
  mediaAlt: str(data.mediaAlt) || undefined,
  mediaSize: str(data.mediaSize) || undefined,
  poster: str(data.poster) || undefined,
  date: str(data.date),
  featured: data.featured === true,
}))
  .sort((a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date)) // featured, then newest first (ISO dates)
  .map((project, i) => ({ ...project, tile: projectTone(i) }));

export const SKILL_GROUPS: SkillGroup[] = Object.values(
  import.meta.glob('/content/skills.md', { query: '?raw', import: 'default', eager: true }),
).flatMap(raw =>
  parseMarkdown(raw as string)
    .body.split(/^##\s+/m)
    .filter(Boolean)
    .map(section => {
      const [category, ...rest] = section.split('\n');
      return { category: category.trim(), skills: bulletsOf(rest.join('\n')) };
    }),
);

const cv = files(import.meta.glob('/content/cv.md', { query: '?raw', import: 'default', eager: true }))[0];

export const CV_UPDATED = str(cv?.data.updated);

// "## Title" starts a section; each "- name | detail | sub | place" line is one entry
const cvSections: CvSection[] = (cv?.body ?? '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .split(/^##\s+/m)
  .filter(section => section.trim())
  .map(section => {
    const [title, ...rest] = section.split('\n');
    return {
      title: title.trim(),
      entries: bulletsOf(rest.join('\n')).map(line => {
        const [name = '', detail = '', sub = '', place = ''] = line.split('|').map(part => part.trim());
        return { name, detail, sub, place };
      }),
    };
  });

const isStack = (section: CvSection) => section.title.toLowerCase() === 'stack';

export const CV_SECTIONS = cvSections.filter(section => !isStack(section) && section.entries.length > 0);

// cv.md's "## Stack" regroups the tools in skills.md for the CV: "- Group | tool, tool". It adds none: a name
// skills.md lacks is dropped, and a tool no line names keeps its skills.md group, so none goes missing
export const CV_STACK: SkillGroup[] = (() => {
  const known = new Set(SKILL_GROUPS.flatMap(group => group.skills));
  const placed = new Set<string>();
  const groups = (cvSections.find(isStack)?.entries ?? []).map(entry => ({
    category: entry.name,
    skills: entry.detail.split(',').map(name => name.trim()).filter(name => known.has(name) && !placed.has(name) && placed.add(name)),
  }));
  const rest = SKILL_GROUPS.map(group => ({ category: group.category, skills: group.skills.filter(name => !placed.has(name)) }));
  return [...groups, ...rest].filter(group => group.skills.length > 0);
})();

export const BLOG_POSTS: BlogPost[] = files(
  import.meta.glob('/content/blog/*.md', { query: '?raw', import: 'default', eager: true }),
)
  .filter(({ data }) => data.published !== false)
  .map(({ path, data, body }) => ({
    id: slugOf(path),
    slug: slugOf(path),
    title: str(data.title),
    date: str(data.date),
    excerpt: str(data.excerpt),
    content: body,
    category: str(data.category),
    readTime: calculateReadTime(body, str(data.excerpt)),
    published: true,
  }))
  .sort((a, b) => parsePostDate(b.date).getTime() - parsePostDate(a.date).getTime());
