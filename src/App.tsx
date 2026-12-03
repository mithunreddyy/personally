import { MotionConfig } from 'motion/react';
import { ReactNode, Suspense, lazy, useEffect } from 'react';
import { Route, BrowserRouter as Router, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Games } from './components/games/Games';
import { Hero } from './components/Hero';
import { SEO } from './components/SEO';
import { Shell } from './components/Shell';
import { usePortfolioData } from './hooks/usePortfolioData';
import { loadActivity, loadBlogPost, loadCv, loadProject, loadStack, loadWriting } from './lib/routes';
import { scrollToSection } from './lib/utils';

// Reading pages load on demand; links warm the same chunks on hover (lib/routes.ts)
const BlogPostView = lazy(() => loadBlogPost().then(module => ({ default: module.BlogPostView })));
const ProjectView = lazy(() => loadProject().then(module => ({ default: module.ProjectView })));
const CvView = lazy(() => loadCv().then(module => ({ default: module.CvView })));
const ActivityView = lazy(() => loadActivity().then(module => ({ default: module.ActivityView })));
const WritingView = lazy(() => loadWriting().then(module => ({ default: module.WritingView })));
const StackView = lazy(() => loadStack().then(module => ({ default: module.StackView })));
const NotFound = lazy(() => import('./components/NotFound').then(module => ({ default: module.NotFound })));

function Portfolio() {
  const { personalInfo } = usePortfolioData();
  const location = useLocation();
  const navigate = useNavigate();

  // Writing was a section of this page; its old address leads to the page it became
  useEffect(() => {
    if (location.hash === '#blog') navigate('/writing', { replace: true });
  }, [location.hash, navigate]);

  // The command menu can send people here from another page with a section to land on
  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (target) requestAnimationFrame(() => scrollToSection(target));
  }, [location.state]);

  return (
    <>
      {/* The full name and role: what someone looking him up types, and what the result should say */}
      <SEO title={`${personalInfo.name}, data engineer who builds AI tools`} />
      {/* The start screen: the name, then every place on the site as a tile (Hero.tsx, Tiles.tsx) */}
      <Hero personalInfo={personalInfo} />
      {/* Play opens here as a tile the width of the grid; its small tile above scrolls down to it */}
      <div className="home-panels">
        <Games />
      </div>
    </>
  );
}

/** Everything inside the router. The browser wraps it in BrowserRouter (App below); the build's
    prerender (src/entry-server.tsx) wraps the same tree in a StaticRouter, so both render identical markup */
export function Site({ router }: { router: (children: ReactNode) => ReactNode }) {
  return (
    // "user" honors the OS reduced-motion setting for every Motion animation
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        {router(
          <div className="min-h-screen bg-bg text-ink relative selection:bg-accent/20 selection:text-ink">
            <Shell>
              {/* data-route-loading tells a page change (lib/viewTransition.ts) the new page isn't in yet */}
              <Suspense fallback={<p className="text-muted" role="status" data-route-loading>Loading the page</p>}>
                <Routes>
                  <Route path="/" element={<Portfolio />} />
                  <Route path="/cv" element={<CvView />} />
                  <Route path="/activity" element={<ActivityView />} />
                  <Route path="/writing" element={<WritingView />} />
                  <Route path="/stack" element={<StackView />} />
                  <Route path="/work/:slug" element={<ProjectView />} />
                  <Route path="/blog/:slug" element={<BlogPostView />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </Shell>
          </div>,
        )}
      </ErrorBoundary>
    </MotionConfig>
  );
}

export default function App() {
  return <Site router={children => <Router basename={import.meta.env.BASE_URL}>{children}</Router>} />;
}
