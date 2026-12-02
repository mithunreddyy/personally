import { PROJECTS, SKILL_GROUPS } from '../constants';
import { TileTone } from '../types';

// Skill name in content/skills.md -> logo file in public/stack/
const STACK_ICONS: Record<string, string> = {
  TypeScript: 'typescript',
  'JavaScript (ES6+)': 'javascript',
  Python: 'python',
  HTML5: 'html5',
  CSS3: 'css',
  LangChain: 'langchain',
  LangGraph: 'langgraph',
  HuggingFace: 'huggingface',
  PyTorch: 'pytorch',
  TensorFlow: 'tensorflow',
  PySpark: 'apachespark',
  Databricks: 'databricks',
  PostgreSQL: 'postgresql',
  MongoDB: 'mongodb',
  Redis: 'redis',
  Cassandra: 'apachecassandra',
  AWS: 'aws',
  GCP: 'googlecloud',
  Azure: 'azure',
  Docker: 'docker',
  TerraForm: 'terraform',
  'GitHub Actions': 'githubactions',
};

/** The url() of a skill's logo for a CSS mask, or undefined when public/stack/ has none */
export const stackLogo = (skill: string) =>
  STACK_ICONS[skill] ? `url(${import.meta.env.BASE_URL}stack/${STACK_ICONS[skill]}.svg)` : undefined;

/** The projects whose frontmatter `tech` names this skill exactly */
export const usedIn = (skill: string) => PROJECTS.filter(p => p.tech.some(t => t.toLowerCase() === skill.toLowerCase()));

// One slot per group, in content/skills.md order, on the Stack page and its jump tiles
const TONES: TileTone[] = ['navy', 'mint', 'indigo', 'salmon', 'pane', 'ink'];

export const STACK_GROUPS = SKILL_GROUPS.map((group, i) => ({
  ...group,
  slug: group.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  tone: TONES[i % TONES.length],
}));

export const SKILL_COUNT = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);
