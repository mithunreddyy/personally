import { CSSProperties } from 'react';

import { Project } from '../../types';

// The mark files, read at build time and embedded, so a mask never waits on the network or the service worker
const MARKS = import.meta.glob('/src/assets/marks/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** A project's logo, drawn from the file in src/assets/marks/ that its `mark` frontmatter names, as a mask in
    the tile's ink, with the same silhouette cast behind
    it as darker shadows that swing as if a light moved. Projects without a `mark` file render nothing */
export function ProjectMark({ project, className = '' }: { project: Project; className?: string }) {
  const svg = project.mark ? MARKS[`/src/assets/marks/${project.mark}`] : undefined;
  if (!svg) return null;
  const shape = { '--shape': `url("data:image/svg+xml,${encodeURIComponent(svg)}")` } as CSSProperties;
  return (
    <span className={`mark mark-${project.id} ${className}`} style={shape} aria-hidden="true">
      {[3, 2, 1].map(depth => (
        <i key={depth} style={{ '--k': depth } as CSSProperties} />
      ))}
      <b />
    </span>
  );
}
