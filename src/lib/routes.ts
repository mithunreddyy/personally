// The reading pages' chunks. App.tsx lazy-loads them from here, and links warm them up on hover or focus,
// so a page change rarely has to wait on the network
export const loadBlogPost = () => import('../features/writing/BlogPostView');
export const loadProject = () => import('../features/projects/ProjectView');
export const loadCv = () => import('../features/cv/CvView');
export const loadBrief = () => import('../features/brief/BriefView');
export const loadActivity = () => import('../features/activity/ActivityView');
export const loadWriting = () => import('../features/writing/WritingView');
export const loadStack = () => import('../features/stack/StackView');

const PAGES: Record<string, () => Promise<unknown>> = { '/cv': loadCv, '/brief': loadBrief, '/activity': loadActivity, '/writing': loadWriting, '/stack': loadStack };

export function preloadRoute(to: string) {
  const load = to.startsWith('/blog/') ? loadBlogPost : to.startsWith('/work/') ? loadProject : PAGES[to];
  // A failed warm-up is fine: the route's own lazy load retries and shows its error state
  load?.().catch(() => {});
}
