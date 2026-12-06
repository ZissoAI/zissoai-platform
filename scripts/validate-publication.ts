import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

// Phase 1 baseline publication boundary check (expanded with sentinel scan in T7-02 by @devops)
const root = resolve(import.meta.dirname, '..');
if (process.env.CONTENT_FIXTURE_OVERLAY_DIR && process.env.ZISSO_TEST_OVERLAY !== '1') {
  console.error(
    '[validate:publication] ERROR: CONTENT_FIXTURE_OVERLAY_DIR is forbidden outside test runs.',
  );
  process.exit(1);
}
for (const app of ['media', 'handbook']) {
  const distDir = resolve(root, `apps/${app}/dist`);
  if (!existsSync(distDir)) continue;
  const files = readdirSync(distDir, { recursive: true }).map(String);
  const sourceMaps = files.filter((f) => f.endsWith('.map'));
  if (sourceMaps.length > 0) {
    console.error(
      `[validate:publication] ERROR: Source maps found in apps/${app}/dist:`,
      sourceMaps,
    );
    process.exit(1);
  }
}
console.log(
  '[validate:publication] Phase 1 baseline checks passed (0 source maps, overlay guard active).',
);
