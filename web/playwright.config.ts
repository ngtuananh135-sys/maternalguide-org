import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4329';

export default defineConfig({
  testDir: './tests',
  outputDir: './.astro/test-results',
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  use: {
    ...devices['Pixel 5'],
    headless: true,
    reducedMotion: 'reduce',
    viewport: { width: 375, height: 812 },
    baseURL,
  },
  webServer: {
    command: 'node ./node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port 4329 --ignore-lock',
    url: baseURL,
  },
});
