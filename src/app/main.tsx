import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.tsx';
// Self-hosted faces (DESIGN.md › Type): Micro 5 for the name only, Bricolage for display, Hanken for text
import '@fontsource/micro-5/latin-400.css';
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '../index.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>
);

// Built pages arrive already rendered (build/scripts/prerender.mjs), so React picks up that markup instead of
// redrawing it; the dev server sends an empty root and renders from scratch
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);

// Offline support and instant repeat visits. Production only, so the dev server never serves stale files
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
