import fs from 'fs';
import os from 'os';
import path from 'path';
import type { Plugin } from 'vite';

/** Dev only: serves the CV PDF the build writes (build/scripts/cv-pdf.mjs), drawn on request from the current content,
    so the CV's Download PDF link works under `npm run dev` too. A production build writes the file itself */
export function cvPdf(): Plugin {
  return {
    name: 'cv-pdf-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== '/mithun-reddy-cv.pdf') return next();
        try {
          const { cvSheet } = await server.ssrLoadModule('/src/lib/cvSheet.ts');
          const { writeCv } = await import('../scripts/cv-pdf.mjs');
          const file = path.join(os.tmpdir(), `mithun-cv-${process.pid}.pdf`);
          const done = new Promise<void>(resolve => writeCv(cvSheet(), file, resolve));
          await done;
          res.setHeader('Content-Type', 'application/pdf');
          res.end(fs.readFileSync(file));
        } catch (error) {
          server.config.logger.error(`cv pdf: ${(error as Error).message}`);
          res.statusCode = 500;
          res.end('The CV PDF could not be drawn. See the dev server log.');
        }
      });
    },
  };
}
