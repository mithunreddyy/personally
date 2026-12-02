import { CSSProperties } from 'react';

import { Project } from '../types';

/** A project's logo, drawn from its own file as a mask in the tile's ink, with the same silhouette cast behind
    it as darker shadows that swing as if a light moved. Projects without a `mark` render nothing */
export function ProjectMark({ project, className = '' }: { project: Project; className?: string }) {
  if (!project.mark) return null;
  const shape = { '--shape': `url(${import.meta.env.BASE_URL}${project.mark})` } as CSSProperties;
  return (
    <span className={`mark mark-${project.id} ${className}`} style={shape} aria-hidden="true">
      {[3, 2, 1].map(depth => (
        <i key={depth} style={{ '--k': depth } as CSSProperties} />
      ))}
      <b />
    </span>
  );
}
