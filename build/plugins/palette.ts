import fs from 'fs';
import path from 'path';
import { Plugin, transformWithEsbuild } from 'vite';

import { stylesheet } from '../../src/lib/palette';

const SOURCE = path.resolve(__dirname, '../../src/lib/palette.ts');

/** Writes the tile colours into <head> at <!-- palette -->: the built-in values and tone classes as CSS, and the
    generator as a plain script that runs before the first paint, so a new palette never flashes in */
export function palette(): Plugin {
  return {
    name: 'palette',
    async transformIndexHtml(html) {
      const { code } = await transformWithEsbuild(fs.readFileSync(SOURCE, 'utf8'), SOURCE, {
        format: 'iife',
        globalName: 'Palette',
        target: 'es2018',
        minify: true,
        sourcemap: false,
      });
      return html.replace('<!-- palette -->', () => `<style>${stylesheet()}</style>\n    <script>(function(){try{${code.trim()}Palette.paint()}catch(e){}})()</script>`);
    },
    handleHotUpdate({ file, server }) {
      if (file === SOURCE) server.restart();
    },
  };
}
