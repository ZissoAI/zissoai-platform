import { existsSync } from 'node:fs';
import { chromium, defineConfig, devices } from '@playwright/test';

const MACOS_CHROME_EXECUTABLE = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MEDIA_BASE_URL = `http://127.0.0.1:${process.env.E2E_MEDIA_PORT ?? 4331}`;

/**
 * Resolves the Chromium executable path:
 * - In CI (e.g. GitHub Actions), always use Playwright's managed Chromium binary.
 * - Locally, prefer Playwright's bundled Chromium when installed, falling back cleanly
 *   to macOS Google Chrome when Playwright browsers have not been downloaded.
 */
function resolveLocalChromiumExecutable(): string | undefined {
  if (process.env.CI) {
    return undefined;
  }

  try {
    const bundledExecutable = chromium.executablePath();
    if (bundledExecutable && existsSync(bundledExecutable)) {
      return undefined;
    }
  } catch {
    // Playwright bundled binary path could not be resolved; inspect system fallback below.
  }

  if (process.platform === 'darwin' && existsSync(MACOS_CHROME_EXECUTABLE)) {
    return MACOS_CHROME_EXECUTABLE;
  }

  return undefined;
}

const localChromiumExecutable = resolveLocalChromiumExecutable();

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: process.env.CI ? 2 : 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  globalSetup: './tests/e2e/global-setup.ts',
  use: {
    baseURL: MEDIA_BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    locale: 'ja-JP',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(localChromiumExecutable
          ? {
              launchOptions: {
                executablePath: localChromiumExecutable,
              },
            }
          : {}),
      },
    },
  ],
});
