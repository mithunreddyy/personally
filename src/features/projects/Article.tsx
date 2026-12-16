import { ReactNode } from 'react';

import { TileTone } from '../../types';
import { Band } from '../home/Band';
import { appear, TransitionLink } from '../../shared/List';

/**
 * Reading page frame (case studies and posts): one band in the page's colour holding everything a reader looks
 * up, then rows on the plain ground, each section's name in the margin beside its text
 */
export function Article({
  band,
  meta,
  children,
}: {
  band: { tone: TileTone; app: string; tile?: string; heading?: ReactNode; quiet?: boolean; back?: { to: string; label: string }; mark?: ReactNode };
  meta: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <Band {...band} compose>
        {meta}
      </Band>
      {/* data-reading marks the body that the blog's ReadingProgress measures progress against */}
      <div data-reading className="appear reading" style={appear(80)}>
        {children}
      </div>
    </>
  );
}

/** One row of an article: its name (or nothing) in the margin, the text in the reading column. The name stays in
    view while its section is read */
export function ArticleSection({ id, title, lead, children }: { id?: string; title?: ReactNode; lead?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`row${lead ? ' row-lead' : ''}`}>
      {title && <h2 className="row-head">{title}</h2>}
      <div className="row-body prose-flow flex flex-col gap-4 text-body">{children}</div>
    </section>
  );
}

/** The one way onward at the end of an article: the next project or post, as a single line that grows into its band */
export function NextRow({ to, label, title, line }: { to: string; label: string; title: string; line: string }) {
  return (
    <TransitionLink to={to} data-band="next" className="row next print:hidden">
      <span className="row-head">{label}</span>
      <span className="row-body">
        <span className="next-title">{title}</span>
        <span className="next-line">{line}</span>
      </span>
    </TransitionLink>
  );
}
