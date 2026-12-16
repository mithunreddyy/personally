import { Fragment, ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { Numbering } from '../../shared/Numbering';

import { PERSONAL_INFO, PROJECTS } from '../../constants';
import { sinceWords, useLastPush } from '../../shared/github';
import { displayUrl } from '../../lib/utils';
import { Project } from '../../types';
import { Chapters } from '../../shared/Chapters';
import { Article, ArticleSection, NextRow } from './Article';
import { SheetCounter } from './SheetCounter';
import { Block } from './CaseProse';
import { TextLink } from '../../shared/List';
import { NotFound } from '../../app/NotFound';
import { ProjectFilm } from './ProjectFilm';
import { ProjectMark } from './ProjectMark';
import { ProjectSpan } from './ProjectSpan';
import { SEO, SITE_URL } from '../../shared/SEO';

/** A URL that may wrap only after a slash, never mid-word ("github.com/mithunreddyy/<wbr>nook") */
const url = (link: string) =>
  displayUrl(link)
    .split('/')
    .map((part, i, all) => (
      <Fragment key={i}>
        {part}
        {i < all.length - 1 && (
          <>
            /<wbr />
          </>
        )}
      </Fragment>
    ));

/**
 * A case study: a band in the project's colour holding the name, what it is, the measured result and the facts;
 * under it what it does, the film, the write-up's chapters, the sources and the next project
 */
export function ProjectView() {
  const { slug } = useParams();
  const position = PROJECTS.findIndex(p => p.id === slug);
  const project = position >= 0 ? PROJECTS[position] : null;

  if (!project) return <NotFound />;

  const next = PROJECTS.length > 1 ? PROJECTS[(position + 1) % PROJECTS.length] : null;

  return (
    <>
      <SEO
        title={project.title}
        description={project.intro || project.summary}
        path={`/work/${project.id}`}
        schema={projectSchema(project)}
      />

      <Article
        // The band in the project's colour, the one its tile wears on the home page
        band={{
          tone: project.tile,
          app: project.title,
          tile: project.id,
          mark: project.mark ? <ProjectMark project={project} className="band-mark" /> : undefined,
        }}
        meta={
          <>
            <p className="band-summary">{project.summary}</p>
            <p className="band-line">
              <ProjectSpan project={project} />
            </p>
            <Spec project={project} />
            <Chapters chapters={project.sections.filter(s => s.id && s.title).map(s => ({ id: s.id, title: s.title }))} />
          </>
        }
      >
        {project.intro && (
          <ArticleSection lead>
            <p>{project.intro}</p>
          </ArticleSection>
        )}

        {project.media && (
          <div className="row row-wide">
            <ProjectFilm project={project} />
          </div>
        )}

        {project.sections.map(section => (
          <ArticleSection key={section.id} id={section.id} title={section.title}>
            {section.blocks.map((block, j) => (
              <Block key={j} block={block} />
            ))}
          </ArticleSection>
        ))}

        {project.notes.length > 0 && (
          <ArticleSection id="sources" title="Sources">
            <ol className="case-sources" aria-label="Sources">
              {project.notes.map((note, i) => (
                <li key={note.url} id={`source-${i + 1}`}>
                  <span className="case-sources-n tabular-nums">{i + 1}</span>
                  <TextLink to={note.url}>{note.text}</TextLink>
                </li>
              ))}
            </ol>
          </ArticleSection>
        )}

        {next && <NextRow to={`/work/${next.id}`} label="Next project" title={next.title} line={next.summary} />}
      </Article>
      <SheetCounter key={project.id} total={project.sections.filter(s => s.id).length + (project.notes.length > 0 ? 1 : 0)} />
    </>
  );
}

/**
 * Structured data for a case study, from the same frontmatter the page shows. A project with public code is
 * SoftwareSourceCode pointing at its repository; one without stays a plain CreativeWork, so nothing claims
 * a repository that isn't there
 */
function projectSchema(project: Project) {
  const url = `${SITE_URL}/work/${project.id}`;
  const repo = project.link?.startsWith('https://github.com/') ? project.link : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': repo ? 'SoftwareSourceCode' : 'CreativeWork',
    '@id': `${url}#work`,
    name: project.title,
    headline: project.title,
    description: project.summary,
    url,
    ...(repo && { codeRepository: repo }),
    ...(project.tech.length > 0 && { keywords: project.tech.join(', ') }),
    ...(project.date && { dateCreated: project.date }),
    image: `${SITE_URL}/og/work/${project.id}.png`,
    author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: PERSONAL_INFO.name, url: SITE_URL },
    inLanguage: 'en',
  };
}

/** What a reader looks up rather than reads, inside the band: the measured result set large, then the facts,
    the stack and the links as ruled lines */
function Spec({ project }: { project: Project }) {
  const lines: { label: string; value: ReactNode }[] = [
    ...project.facts,
    project.tech.length > 0 && { label: 'Built with', value: project.tech.join(', ') },
    project.demoUrl && { label: 'Live', value: <TextLink to={project.demoUrl}>{url(project.demoUrl)}</TextLink> },
    project.link && { label: 'Source', value: <Source link={project.link} /> },
  ].filter(Boolean) as { label: string; value: ReactNode }[];

  return (
    <div className="spec" data-result={project.outcome ? true : undefined}>
      {project.outcome && (
        <div className="spec-result">
          {project.figure && <p className="spec-figure"><Numbering value={project.figure} /></p>}
          <p className="spec-outcome">{project.outcome}</p>
        </div>
      )}
      <dl className="spec-lines">
        {lines.map(line => (
          <div key={line.label}>
            <dt>{line.label}</dt>
            <dd>{line.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The repository's address, with when it last changed once GitHub answers. Without an answer (offline, or a
    host without the worker's /api/github) it is the address alone */
function Source({ link }: { link: string }) {
  const pushed = useLastPush(link);
  return (
    <>
      <TextLink to={link}>{url(link)}</TextLink>
      {pushed && (
        <span>
          , updated <time dateTime={pushed.toISOString()}>{sinceWords(pushed)}</time>
        </span>
      )}
    </>
  );
}
