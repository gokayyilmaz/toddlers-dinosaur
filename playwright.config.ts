import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173/toddlers-dinosaur/',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/toddlers-dinosaur/',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [
    {
      name: 'iphone-se-320-portrait',
      use: {
        ...devices['iPhone SE'],
        browserName: 'webkit',
        viewport: { width: 320, height: 568 },
      },
    },
    {
      name: 'iphone-se-320-landscape',
      use: {
        ...devices['iPhone SE'],
        browserName: 'webkit',
        viewport: { width: 568, height: 320 },
      },
    },
    {
      name: 'iphone-se-portrait',
      use: {
        ...devices['iPhone SE'],
        browserName: 'webkit',
      },
    },
    {
      name: 'iphone-se-landscape',
      use: {
        ...devices['iPhone SE'],
        browserName: 'webkit',
        viewport: { width: 667, height: 375 },
      },
    },
    {
      name: 'iphone-15-portrait',
      use: {
        ...devices['iPhone 15'],
        browserName: 'webkit',
      },
    },
    {
      name: 'iphone-15-landscape',
      use: {
        ...devices['iPhone 15'],
        browserName: 'webkit',
        viewport: { width: 844, height: 390 },
      },
    },
    {
      name: 'pixel-7-portrait',
      use: {
        ...devices['Pixel 7'],
        browserName: 'chromium',
      },
    },
    {
      name: 'pixel-7-landscape',
      use: {
        ...devices['Pixel 7'],
        browserName: 'chromium',
        viewport: { width: 915, height: 412 },
      },
    },
    {
      name: 'ipad-portrait',
      use: {
        ...devices['iPad (gen 7)'],
        browserName: 'webkit',
      },
    },
    {
      name: 'ipad-landscape',
      use: {
        ...devices['iPad (gen 7)'],
        browserName: 'webkit',
        viewport: { width: 1080, height: 810 },
      },
    },
  ],
});
