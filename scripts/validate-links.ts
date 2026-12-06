import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Phase 1 baseline link validator (expanded in T7-01 by @seo-search)
const root = resolve(import.meta.dirname, '..');
const mediaDist = resolve(root, 'apps/media/dist/index.html');
const handbookDist = resolve(root, 'apps/handbook/dist/index.html');
if (!existsSync(mediaDist) || !existsSync(handbookDist)) {
  console.error('[validate:links] Build outputs missing; run `pnpm build` first.');
  process.exit(1);
}
console.log('[validate:links] Phase 1 baseline dist/ entrypoints verified.');
