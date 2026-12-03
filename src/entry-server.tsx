import { PassThrough } from 'node:stream';
import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { HelmetProvider } from 'react-helmet-async';
import { StaticRouter } from 'react-router';

import { Site } from './App';
import { markdownPath, SITE_DESCRIPTION, SITE_URL } from './components/SEO';
import { BLOG_POSTS, CV_SECTIONS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO, PROJECTS, SKILL_GROUPS } from './constants';
import { Activity, summarize } from './lib/activity';
export { cvSheet } from './lib/cvSheet';

// The projects' write-ups as written, for their Markdown copies. Read here, in the build-only server
// bundle, so the browser's bundle doesn't carry a second copy of every case study
const PROJECT_FILES = import.meta.glob('/content/projects/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;
const ACTIVITY = Object.values(import.meta.glob('/content/activity.json', { eager: true, import: 'default' }))[0] as
  | Activity
  | undefined;
const bodyOf = (raw = '') =>
  raw
    .replace(/\r\n/g, '\n')
    .replace(/^---\n[\s\S]*?\n---\n?/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

/** Every page the site has, in the paths the browser router uses */
export function routes(): string[] {
  return [
    '/',
    '/cv',
    '/activity',
    '/writing',
    '/stack',
    ...PROJECTS.map(project => `/work/${project.id}`),
    ...BLOG_POSTS.map(post => `/blog/${post.slug}`),
  ];
}

/** The link-preview card for each page (scripts/og-cards.mjs draws them). Paths match ogImage() in SEO.tsx */
export function cards(): { file: string; title: string; line: string; kind: 'home' | 'cv' | 'post' | 'project' | 'stack' | 'activity' }[] {
  return [
    { file: 'og-image.png', title: PERSONAL_INFO.name, line: `${PERSONAL_INFO.role}. Case studies, writing and small games.`, kind: 'home' },
    { file: 'og/cv.png', title: `CV: ${PERSONAL_INFO.name}`, line: 'Experience, stack, projects and education.', kind: 'cv' },
    { file: 'og/writing.png', title: 'Writing', line: `Posts by ${PERSONAL_INFO.name}.`, kind: 'post' },
    { file: 'og/stack.png', title: 'Stack', line: `${SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0)} tools in ${SKILL_GROUPS.length} groups.`, kind: 'stack' },
    { file: 'og/activity.png', title: 'Activity', line: 'A year of public GitHub contributions, a square a day.', kind: 'activity' },
    ...PROJECTS.map(project => ({ file: `og/work/${project.id}.png`, title: project.title, line: project.summary, kind: 'project' as const })),
    ...BLOG_POSTS.map(post => ({
      file: `og/blog/${post.slug}.png`,
      title: post.title.replace(/\n/g, ' '),
      line: [post.category, post.readTime].filter(Boolean).join(', '),
      kind: 'post' as const,
    })),
  ];
}

/** Renders one route to HTML, waiting for its lazy chunks so the page is complete, not a loading state */
export async function render(url: string, basename: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <HelmetProvider>
        <Site router={children => <StaticRouter location={url} basename={basename}>{children}</StaticRouter>} />
      </HelmetProvider>
    </StrictMode>,
  );
  const chunks: Buffer[] = [];
  for await (const chunk of prelude.pipe(new PassThrough())) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();
const postTitle = (title: string) => title.replace(/\n/g, ' ');
const md = (path: string) => `${SITE_URL}${markdownPath(path)}`;

/** The head every Markdown copy starts with: what it is, where the page lives, who wrote it */
function header(title: string, path: string, lines: (string | false | undefined)[]) {
  const facts = lines.filter((line): line is string => typeof line === 'string' && line !== '');
  return [`# ${title}`, '', `- Page: ${SITE_URL}${path}`, `- Author: ${PERSONAL_INFO.name}`, ...facts, ''];
}

/**
 * A plain Markdown copy of every indexable page, from the same content files and data the HTML is built
 * from. scripts/prerender.mjs writes each to its path, and /sitemap.md lists them all
 */
export function markdownPages(): { path: string; page: string; title: string; markdown: string }[] {
  const [current, ...earlier] = EXPERIENCES;
  const activity = ACTIVITY && ACTIVITY.days.length > 0 ? ACTIVITY : undefined;
  const stats = activity ? summarize(activity.days) : undefined;
  const pages: { page: string; title: string; markdown: (string | false | undefined)[] }[] = [
    {
      page: '/',
      title: `${PERSONAL_INFO.name}, ${PERSONAL_INFO.role}`,
      markdown: [
        ...header(PERSONAL_INFO.name, '/', [`- Role: ${PERSONAL_INFO.role}`, PERSONAL_INFO.location && `- Based in: ${PERSONAL_INFO.location}`]),
        SITE_DESCRIPTION,
        '',
        current && `Currently ${current.role} at ${current.company}.${earlier.length ? ` Before that: ${earlier.map(job => `${job.role} at ${job.company}`).join('; ')}.` : ''}`,
        '',
        '## Projects',
        '',
        ...PROJECTS.map(project => `- [${project.title}](${md(`/work/${project.id}`)}): ${oneLine(project.summary)}`),
        '',
        '## Writing',
        '',
        ...BLOG_POSTS.map(post => `- [${postTitle(post.title)}](${md(`/blog/${post.slug}`)}) (${post.date}): ${oneLine(post.excerpt)}`),
        '',
        '## Contact',
        '',
        `- Email: ${PERSONAL_INFO.email}`,
        `- GitHub: https://github.com/${PERSONAL_INFO.github}`,
        `- LinkedIn: https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`,
      ],
    },
    {
      page: '/cv',
      title: `CV: ${PERSONAL_INFO.name}`,
      markdown: [
        ...header(`CV: ${PERSONAL_INFO.name}`, '/cv', [
          `- Role: ${PERSONAL_INFO.role}`,
          CV_UPDATED && `- Updated: ${CV_UPDATED}`,
          PERSONAL_INFO.resumeUrl && `- PDF: ${new URL(PERSONAL_INFO.resumeUrl, `${SITE_URL}/`).href}`,
        ]),
        '## Profile',
        '',
        PERSONAL_INFO.summary,
        '',
        `- Email: ${PERSONAL_INFO.email}`,
        `- GitHub: https://github.com/${PERSONAL_INFO.github}`,
        `- LinkedIn: https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`,
        '',
        '## Experience',
        '',
        ...EXPERIENCES.flatMap(job => [
          `### ${job.role}, ${job.company}`,
          '',
          `${job.period}, ${job.location}`,
          '',
          ...job.highlights.map(item => `- ${item}`),
          ...(job.highlights.length ? [''] : []),
        ]),
        ...CV_SECTIONS.flatMap(section => [
          `## ${section.title}`,
          '',
          ...section.entries.map(entry => `- ${[entry.name, entry.sub, entry.detail, entry.place].filter(Boolean).join(', ')}`),
          '',
        ]),
        ...(SKILL_GROUPS.length ? ['## Stack', '', ...SKILL_GROUPS.map(group => `- ${group.category}: ${group.skills.join(', ')}`), ''] : []),
        '## Projects',
        '',
        ...PROJECTS.map(project => `- [${project.title}](${md(`/work/${project.id}`)}): ${project.summary}${project.outcome ? ` ${project.outcome}` : ''}`),
      ],
    },
    {
      page: '/writing',
      title: 'Writing',
      markdown: [
        ...header('Writing', '/writing', []),
        ...BLOG_POSTS.map(post => `- [${postTitle(post.title)}](${md(`/blog/${post.slug}`)}) (${post.date}, ${post.category}): ${oneLine(post.excerpt)}`),
      ],
    },
    {
      page: '/stack',
      title: 'Stack',
      markdown: [...header('Stack', '/stack', []), ...SKILL_GROUPS.map(group => `- ${group.category}: ${group.skills.join(', ')}`)],
    },
    {
      page: '/activity',
      title: 'Activity',
      markdown: [
        ...header('Activity', '/activity', [activity?.checkedAt && `- Checked: ${activity.checkedAt.slice(0, 10)}`]),
        `A year of ${PERSONAL_INFO.name}'s public GitHub contributions, as counted by GitHub for https://github.com/${PERSONAL_INFO.github}. Public work only.`,
        '',
        ...(stats && activity
          ? [
              `- Contributions in the past year: ${stats.total}`,
              `- Active days: ${stats.activeDays} of ${activity.days.length}`,
              stats.busiest ? `- Busiest day: ${stats.busiest.date}, ${stats.busiest.count} contributions` : '',
              `- Longest run: ${stats.longestStreak} days in a row`,
            ]
          : ['The contribution calendar could not be read when the site was built.']),
      ],
    },
    ...PROJECTS.map(project => ({
      page: `/work/${project.id}`,
      title: project.title,
      markdown: [
        ...header(project.title, `/work/${project.id}`, [
          project.date && `- Date: ${project.date}`,
          project.link && `- Source: ${project.link}`,
          project.demoUrl && `- Live: ${project.demoUrl}`,
          project.tech.length > 0 && `- Built with: ${project.tech.join(', ')}`,
          ...project.facts.map(fact => `- ${fact.label}: ${fact.value}`),
        ]),
        oneLine(project.summary),
        '',
        ...(project.outcome ? [project.outcome, ''] : []),
        bodyOf(PROJECT_FILES[`/content/projects/${project.id}.md`]),
        ...(project.notes.length ? ['', '## Sources', '', ...project.notes.map((note, i) => `${i + 1}. ${note.text}: ${note.url}`)] : []),
      ],
    })),
    ...BLOG_POSTS.map(post => ({
      page: `/blog/${post.slug}`,
      title: postTitle(post.title),
      markdown: [
        ...header(postTitle(post.title), `/blog/${post.slug}`, [`- Published: ${post.date}`, post.category && `- Topic: ${post.category}`]),
        `> ${oneLine(post.excerpt)}`,
        '',
        (post.content ?? '').trim(),
      ],
    })),
  ];
  return pages.map(({ page, title, markdown }) => ({
    path: markdownPath(page),
    page,
    title,
    markdown: `${markdown.filter((line): line is string => typeof line === 'string').join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`,
  }));
}

/** /sitemap.md: every page's Markdown copy, grouped as the site groups them */
export function sitemapMd(): string {
  const pages = markdownPages();
  const entry = (p: (typeof pages)[number]) => `- [${p.title}](${SITE_URL}${p.path}): the page at ${SITE_URL}${p.page}`;
  const group = (prefix: string) => pages.filter(p => p.page.startsWith(prefix)).map(entry);
  return [
    `# ${PERSONAL_INFO.name}: every page in Markdown`,
    '',
    `Each page on ${SITE_URL} has a plain Markdown copy at the same address with .md on the end. They carry the same words as the pages; the HTML page is the canonical one.`,
    '',
    '## About',
    '',
    ...pages.filter(p => !p.page.startsWith('/work/') && !p.page.startsWith('/blog/')).map(entry),
    '',
    '## Projects',
    '',
    ...group('/work/'),
    '',
    '## Writing',
    '',
    ...group('/blog/'),
    '',
  ].join('\n');
}

/** /llms.txt: a plain map of the site for language models, built from the same content as the pages */
export function llmsTxt(): string {
  const line = (title: string, path: string, note: string) =>
    `- [${title}](${SITE_URL}${path}): ${oneLine(note)} ([Markdown](${md(path)}))`;
  return [
    `# ${PERSONAL_INFO.name}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `Every page listed here also has a plain Markdown copy at the same address with .md on the end, linked after each entry. The full list of those copies is at ${SITE_URL}/sitemap.md.`,
    '',
    '## Pages',
    '',
    line('Home', '/', 'introduction, projects, writing, and how to get in touch'),
    line('CV', '/cv', `${PERSONAL_INFO.role}: experience, stack, projects and education`),
    line('Writing', '/writing', 'every post, by category'),
    line('Stack', '/stack', 'the tools I work with, by group'),
    line('Activity', '/activity', 'a year of public GitHub contributions, one square a day'),
    '',
    '## Projects',
    '',
    ...PROJECTS.map(project => line(project.title, `/work/${project.id}`, project.summary)),
    '',
    '## Writing',
    '',
    ...BLOG_POSTS.map(post => line(post.title.replace(/\n/g, ' '), `/blog/${post.slug}`, post.excerpt)),
    '',
    '## Elsewhere',
    '',
    `- [GitHub](https://github.com/${PERSONAL_INFO.github})`,
    `- [LinkedIn](https://www.linkedin.com/in/${PERSONAL_INFO.linkedin})`,
    `- [RSS feed](${SITE_URL}/feed.xml)`,
    '',
  ].join('\n');
}
