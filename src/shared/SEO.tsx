import { Helmet } from 'react-helmet-async';

import { PERSONAL_INFO } from '../constants';

export const SITE_URL = 'https://mithun.fyi';
const SITE_NAME = 'Mithun Reddy';

// The home page describes itself in the hero's own words (content/profile.md), so search results and
// link previews say what the page says
const firstName = PERSONAL_INFO.name.split(' ')[0];
export const SITE_DESCRIPTION = `I'm ${firstName}, ${PERSONAL_INFO.summary.trim()} I build BigQuery and dbt pipelines at work and local tools for AI coding agents in my own time.`;

interface SEOProps {
  title?: string;
  description?: string;
  /** Path relative to the site root, e.g. "/blog/my-post" */
  path?: string;
  type?: string;
  image?: string;
  schema?: object;
  /** For pages that should stay out of search results, such as the 404 */
  noindex?: boolean;
}

const sameAs = [`https://github.com/${PERSONAL_INFO.github}`, `https://www.linkedin.com/in/${PERSONAL_INFO.linkedin}`];

// Search results show about 160 characters of a description. Whole sentences are added until there are at
// least DESCRIPTION_MIN characters, so a long intro becomes its first sentence or two instead of a
// paragraph cut off mid-word, and a short first sentence still gets the one after it
const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 165;
export function metaDescription(text: string): string {
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? [text];
  const kept: string[] = [];
  for (const sentence of sentences) {
    const length = kept.join(' ').length;
    if (length >= DESCRIPTION_MIN || (length >= 70 && length + sentence.length > DESCRIPTION_MAX)) break;
    kept.push(sentence.trim());
  }
  return kept.join(' ');
}

/** Each indexable page's plain Markdown copy (build/scripts/prerender.mjs writes them): /cv.md, /work/sieve.md */
export const markdownPath = (path: string) => (path === '/' ? '/index.md' : `${path}.md`);

/** Who the site is about, and the site itself: structured data for the home page, which is his profile */
function homeSchemas() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profile`,
      url: SITE_URL,
      name: `${PERSONAL_INFO.name}, ${PERSONAL_INFO.role}`,
      mainEntity: { '@id': `${SITE_URL}/#person` },
      inLanguage: 'en',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: PERSONAL_INFO.name,
      alternateName: SITE_NAME,
      url: SITE_URL,
      jobTitle: PERSONAL_INFO.role,
      description: SITE_DESCRIPTION,
      sameAs,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: 'en',
      author: { '@id': `${SITE_URL}/#person` },
    },
  ];
}

export function SEO({
  title = SITE_NAME,
  description = SITE_DESCRIPTION,
  path = '/',
  type = 'website',
  image,
  schema,
  noindex = false,
}: SEOProps) {
  const siteTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  // Every post and project has its own card, drawn at build time (build/scripts/og-cards.mjs); the rest share the home card
  const ownCard = /^\/(cv|writing|stack|activity|(blog|work)\/[\w-]+)$/.test(path) && !noindex;
  image ??= ownCard ? `${SITE_URL}/og${path}.png` : `${SITE_URL}/og-image.png`;
  const canonical = `${SITE_URL}${path}`;
  description = metaDescription(description);

  const schemas: object[] = [];
  if (path === '/' && !noindex) schemas.push(...homeSchemas());
  if (schema) schemas.push(schema);

  return (
    <Helmet>
      <title>{siteTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'} />
      {!noindex && <link rel="canonical" href={canonical} />}
      {!noindex && <link rel="alternate" type="text/markdown" href={`${SITE_URL}${markdownPath(path)}`} />}

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={siteTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={ownCard ? title : SITE_NAME} />
      {!noindex && <meta property="og:url" content={canonical} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={siteTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  );
}
