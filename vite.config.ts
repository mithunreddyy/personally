import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {feed} from './build/plugins/feed';
import {sitemap} from './build/plugins/sitemap';
import {palette} from './build/plugins/palette';
import {cvPdf} from './build/plugins/cvpdf';
import {activityDev} from './build/plugins/activity';

export default defineConfig(({mode, isSsrBuild}) => {
  const env = loadEnv(mode, '.', '');
  return {
    // Cloudflare serves from the domain root; the GitHub Pages backup (GITHUB_PAGES=true in its workflow) serves from /Portfolio/
    base: mode === 'production' && process.env.GITHUB_PAGES ? '/Portfolio/' : '/',
    plugins: [react(), tailwindcss(), palette(), feed(), sitemap(), cvPdf(), activityDev('mithunreddyy')],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      // The footer's © year, fixed at build time so the prerendered page and the browser agree
      __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
    },
    build: {
 // The server build (build/scripts/prerender.mjs) only needs the render code, not a second copy of public/
 copyPublicDir: !isSsrBuild,
 },
 resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
