import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';

const SITE = 'https://mithun.fyi';
const BLOG_DIR = path.resolve(__dirname, '../../content/blog');
const PROJECTS_DIR = path.resolve(__dirname, '../../content/projects');

function slugOf(file: string) {
  return file.replace(/\.md$/, '').replace(/^\d+-/, '');
}

const frontmatter = (file: string) => fs.readFileSync(file, 'utf8').split(/^---\s*$/m)[1] ?? '';
// Matches the site itself (src/lib/content.ts): drafts and unpublished posts have no page
const hidden = (file: string) => /^(draft:\s*true|published:\s*false)\s*$/m.test(frontmatter(file));
/** A frontmatter date (date: or updated:), as YYYY-MM-DD, or nothing */
const dateIn = (file: string, key = 'date') => frontmatter(file).match(new RegExp(`^${key}:\\s*"?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];

function pagesFrom(dir: string, prefix: string): { route: string; lastmod?: string }[] {
  try {
    return fs
      .readdirSync(dir)
      .filter(f => f.endsWith('.md') && !hidden(path.join(dir, f)))
      .map(f => ({ route: `${prefix}${slugOf(f)}`, lastmod: dateIn(path.join(dir, f)) }));
  } catch {
    return [];
  }
}

function readSafe<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch {
    return undefined;
  }
}

/**
 * Each lastmod is the date that page's content last changed, never the build date: a post's or project's
 * own date, the CV's "updated" date, the activity snapshot's check date, and for the home page the newest of
 * the posts and projects it lists. A page with no known date leaves lastmod out rather than guess
 */
function buildSitemap(): string {
  const projects = pagesFrom(PROJECTS_DIR, '/work/');
  const posts = pagesFrom(BLOG_DIR, '/blog/');
  const newest = [...projects, ...posts].map(p => p.lastmod).filter(Boolean).sort().at(-1);
  const cvUpdated = readSafe(() => dateIn(path.resolve(__dirname, '../../content/cv.md'), 'updated'));
  const activityChecked = readSafe(
    () => (JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../content/activity.json'), 'utf8')).checkedAt as string).slice(0, 10),
  );
  const pages = [
    { route: '/', lastmod: newest },
    { route: '/cv', lastmod: cvUpdated },
    { route: '/brief', lastmod: cvUpdated },
    { route: '/activity', lastmod: activityChecked },
    // With nothing published the page is noindex (WritingView.tsx), so it is not listed
    ...(posts.length ? [{ route: '/writing', lastmod: posts.map(p => p.lastmod).filter(Boolean).sort().at(-1) }] : []),
    { route: '/stack', lastmod: undefined },
    ...projects,
    ...posts,
  ];

  const urls = pages
    .map(({ route, lastmod }) => ['  <url>', `    <loc>${SITE}${route}</loc>`, lastmod && `    <lastmod>${lastmod}</lastmod>`, '  </url>'].filter(Boolean).join('\n'))
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Every page here also has a plain Markdown copy, listed at ${SITE}/sitemap.md -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

/** Serves /sitemap.xml in dev and writes it into the production build */
export function sitemap(): Plugin {
  return {
    name: 'portfolio-sitemap',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.endsWith('/sitemap.xml')) return next();
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.end(buildSitemap());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap() });
    },
  };
}
