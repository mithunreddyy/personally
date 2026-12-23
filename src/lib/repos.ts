// When each public repo was last pushed, read from GitHub's own repositories page (worker/index.ts).
// Plain TypeScript with no imports, so Node can run it directly

export const reposUrl = (user: string) => `https://github.com/${encodeURIComponent(user)}?tab=repositories&type=source`;

/** Lower-case repo name to push time, for the 30 most recently pushed repos the page lists */
export function parseRepos(html: string): Record<string, string> {
  const pushed: Record<string, string> = {};
  for (const row of html.split(/<li\b/).slice(1)) {
    const name = row.match(/<a href="\/[^"/]+\/([^"/?#]+)"\s+itemprop="name codeRepository"/)?.[1];
    const at = row.match(/<relative-time\b[^>]*\bdatetime="([^"]+)"/)?.[1];
    if (name && at && !Number.isNaN(Date.parse(at))) pushed[name.toLowerCase()] = at;
  }
  return pushed;
}
