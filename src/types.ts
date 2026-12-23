/** A shade of a section's colour family (src/lib/palette.ts) */
import type { TileTone } from './lib/palette';

export type { TileTone };

export interface Project {
  id: string;
  title: string;
  summary: string;
  /** The paragraph before the first "## " heading: the page's lead */
  intro: string;
  /** Each "## " heading of the write-up, in order */
  sections: CaseSection[];
  /** "Label | value" lines: the at-a-glance sheet */
  facts: { label: string; value: string }[];
  /** "What it is | url" lines; the write-up cites them in order as [1], [2] */
  notes: { text: string; url: string }[];
  tech: string[];
  link?: string;
  demoUrl?: string;
  /** Path under public/, e.g. "projects/nook.svg" */
  logo?: string;
  /** A one-colour logo under public/. It is drawn in the tile's ink and casts a moving shadow (ProjectMark.tsx) */
  mark?: string;
  /** One measured result, shown as the page's lead. Real numbers only; leave it out otherwise */
  outcome?: string;
  /** The app colour of its tile and page band (DESIGN.md › Colour): navy, mint, salmon, indigo. Pane if unset */
  tile: TileTone;
  /** The measured result cut to a figure and a line, for the back of its tile. Only when `outcome` holds it */
  figure?: string;
  figureNote?: string;
  /** The few words a phone-width tile has room for: the result, or what the project is */
  short?: string;
  /** Listed first in Projects (`featured: true` in frontmatter) */
  featured?: boolean;
  /** A screenshot (.png, .jpg, .webp) or screen recording (.mp4, .webm) under public/, shown above the details */
  media?: string;
  /** What the media shows, for screen readers */
  mediaAlt?: string;
  /** "width x height" of the media in pixels, so the page keeps its space before it loads */
  mediaSize?: string;
  /** A still from the recording, shown until it plays */
  poster?: string;
  date: string;
}

/** A blank-line-separated block: prose, a bullet list, or "- label | value" rows */
export type CaseBlock =
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'rows'; rows: { label: string; value: string }[] };

export interface CaseSection {
  id: string;
  title: string;
  blocks: CaseBlock[];
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface CvEntry {
  name: string;
  detail: string;
  sub: string;
  place: string;
}

export interface CvSection {
  title: string;
  entries: CvEntry[];
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content?: string;
  category: string;
  readTime: string;
  published?: boolean;
}

export interface PersonalInfo {
  name: string;
  role: string;
  location: string;
  /** Shown on /brief only when it is filled in */
  availability: string;
  email: string;
  github: string;
  linkedin: string;
  birthYear: number;
  resumeUrl: string;
  summary: string;
  /** First month of work, as YYYY-MM */
  since: string;
  headline: string;
  /** The CV tile's paragraphs; **name** marks a name to set brighter */
  about: string[];
  intro: string;
  afterHours: string;
  focus: string[];
}
