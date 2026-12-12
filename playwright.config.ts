import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4361';
const baseURL = origin + (process.env.BASE_PATH || '/linear_cut').replace(/\/?$/, '/');
export default defineConfig({
  testDir: 'tests/browser',
  workers: 2,
  timeout: 40_000,
  expect: { timeout: 8000 },
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --ignore-lock --host 127.0.0.1 --port 4361',
    url: baseURL,
    timeout: 30_000,
    env: { ASTRO_TELEMETRY_DISABLED: '1' },
  },
});
