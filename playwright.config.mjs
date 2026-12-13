import { defineConfig } from '@playwright/test';

const external = process.env.PORTFOLIO_TEST_URL;
const local = 'http://127.0.0.1:4180';

export default defineConfig({
  testDir: './build/browser',
  use: { baseURL: external || local },
  webServer: external ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4180 --strictPort',
    url: local,
  },
  reporter: 'list',
});
