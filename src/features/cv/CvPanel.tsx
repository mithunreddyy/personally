import { ReactNode } from 'react';

import { TileTone } from '../../types';

/** One part of the CV: a panel in its own colour that holds cells (index.css › CV) */
export function CvPanel({ id, title, tone, note, children }: { id: string; title: string; tone: TileTone; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`panel cv-panel tone-${tone}`}>
      <header className="panel-head">
        <h2 id={`${id}-title`} className="panel-title">
          {title}
        </h2>
        {note && <p className="panel-k">{note}</p>}
      </header>
      {children}
    </section>
  );
}
