import { formatPostDate } from './utils';
import { CV_SECTIONS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO, PROJECTS, SKILL_GROUPS } from '../constants';

/** The side projects the one-page PDF has room for; the CV page and home still list them all */
const PDF_PROJECTS = ['sieve', 'stepboard', 'nook'];

/** What the CV PDF is drawn from (build/scripts/cv-pdf.mjs): the same data the CV page shows, so the two cannot differ */
export function cvSheet() {
  return {
    name: PERSONAL_INFO.name,
    role: PERSONAL_INFO.role,
    headline: PERSONAL_INFO.headline,
    intro: PERSONAL_INFO.intro,
    email: PERSONAL_INFO.email,
    site: 'mithun.fyi',
    github: `github.com/${PERSONAL_INFO.github}`,
    linkedin: `linkedin.com/in/${PERSONAL_INFO.linkedin}`,
    updated: CV_UPDATED && formatPostDate(CV_UPDATED, 'long'),
    jobs: EXPERIENCES.map(job => ({ company: job.company, role: job.role, period: job.period.replace(/ to present$/, ' to now'), location: job.location, points: job.highlights })),
    skills: SKILL_GROUPS.map(group => ({ category: group.category, skills: group.skills })),
    projects: PROJECTS.filter(project => PDF_PROJECTS.includes(project.id)).map(project => ({ title: project.title, summary: project.summary, tech: project.tech, link: project.link, figure: project.figure, figureNote: project.figureNote })),
    sections: CV_SECTIONS.map(section => ({ title: section.title, entries: section.entries })),
  };
}
