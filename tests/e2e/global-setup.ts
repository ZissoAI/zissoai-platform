import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { startDualStaticServers } from './static-server';

const OVERLAY_DIR = 'tests/fixtures/verification-seed';

function runBuild(workspaceRoot: string, env: NodeJS.ProcessEnv, label: string): void {
  const result = spawnSync('pnpm', ['build'], {
    cwd: workspaceRoot,
    env,
    stdio: 'inherit',
  });

  if (result.error) {
    throw new Error(`[e2e:${label}] Failed to execute pnpm build: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`[e2e:${label}] pnpm build exited with code ${result.status ?? 'unknown'}`);
  }
}

function createCleanStandardEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.ZISSO_TEST_OVERLAY;
  delete env.CONTENT_FIXTURE_OVERLAY_DIR;
  return env;
}

/**
 * Playwright globalSetup:
 * 1. Builds Media and Handbook with the isolated verification seed overlay
 *    (`ZISSO_TEST_OVERLAY=1 CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed`)
 *    unless `SKIP_E2E_BUILD=1` is set.
 * 2. Launches the dual CSP-enforcing static HTTP servers (`127.0.0.1:4331` & `127.0.0.1:4332`)
 *    applying each app's generated `dist/_headers` verbatim.
 * 3. Returns a teardown function (invoked automatically by Playwright after all tests finish)
 *    that closes both servers and restores a clean standard `pnpm build` so no overlay
 *    artifacts ever linger in `apps/media/dist`, `apps/handbook/dist`, or `.cache/`.
 */
export default async function globalSetup(): Promise<() => Promise<void>> {
  const workspaceRoot = resolve(import.meta.dirname, '../..');
  const skipBuild = process.env.SKIP_E2E_BUILD === '1';

  if (!skipBuild) {
    console.log(
      `[e2e:setup] Building Media & Handbook with verification overlay (${OVERLAY_DIR})...`,
    );
    runBuild(
      workspaceRoot,
      {
        ...createCleanStandardEnv(),
        ZISSO_TEST_OVERLAY: '1',
        CONTENT_FIXTURE_OVERLAY_DIR: OVERLAY_DIR,
      },
      'setup-overlay-build',
    );
  }

  const servers = await startDualStaticServers(workspaceRoot);
  console.log(
    `[e2e:setup] Static CSP servers ready: Media=${servers.mediaUrl}, Handbook=${servers.handbookUrl}`,
  );

  return async () => {
    try {
      await servers.close();
      console.log('[e2e:teardown] Static CSP servers stopped.');
    } finally {
      if (!skipBuild) {
        console.log(
          '[e2e:teardown] Restoring clean standard production build (no verification overlay)...',
        );
        runBuild(workspaceRoot, createCleanStandardEnv(), 'teardown-standard-build');
      }
    }
  };
}
