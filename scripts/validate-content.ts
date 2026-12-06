import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { readContentManifest } from '@zissoai/shared-utils';

// Phase 1 baseline validator (expanded in T5-01 by @content-architecture)
const root = resolve(import.meta.dirname, '..');
const manifest = readContentManifest(root);
if (!existsSync(resolve(root, 'apps/media/src/content.config.ts'))) {
  throw new Error('Missing apps/media/src/content.config.ts');
}
if (!existsSync(resolve(root, 'apps/handbook/src/content.config.ts'))) {
  throw new Error('Missing apps/handbook/src/content.config.ts');
}
console.log(
  `[validate:content] Phase 1 baseline OK (articles=${manifest.articles.length}, handbookDocs=${manifest.handbookDocs.length}, projects=${manifest.projects.length})`,
);
