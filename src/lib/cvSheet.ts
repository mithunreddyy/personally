import { formatPostDate } from './utils';
import { CV_HEADLINE, CV_PROJECTS, CV_SECTIONS, CV_SKILLS, CV_UPDATED, EXPERIENCES, PERSONAL_INFO } from '../constants';

export function cvSheet() {
  return {
    name: PERSONAL_INFO.name,
    headline: CV_HEADLINE,
    intro: PERSONAL_INFO.intro,
    email: PERSONAL_INFO.email,
    site: 'mithun.fyi',
    github: `github.com/${PERSONAL_INFO.github}`,
    linkedin: `linkedin.com/in/${PERSONAL_INFO.linkedin}`,
    updated: CV_UPDATED && formatPostDate(CV_UPDATED, 'long'),
    jobs: EXPERIENCES,
    skills: CV_SKILLS,
    projects: CV_PROJECTS,
    sections: CV_SECTIONS,
  };
}
