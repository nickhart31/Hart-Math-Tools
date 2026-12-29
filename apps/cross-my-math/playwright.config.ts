import {defineConfig} from '@playwright/test';

const PORT = 5199;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  timeout: 15_000,
  // GitHub's machines are slower, and some tests depend on timing
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: `http://localhost:${PORT}`,
    // the installed Chrome, so there is no browser to download
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    launchOptions: {executablePath: process.env.CHROME_PATH},
  },
  webServer: {
    // a built copy, since Vite allows only one dev server per project and one may already be running
    command: `npx vite build --outDir test-results/site && npx vite preview --outDir test-results/site --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
  },
});
