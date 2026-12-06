import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { contentManifestSchema } from '@zissoai/content-schema';

/**
 * Phase 1 deterministic empty-safe Content Manifest generator stub (ADR-0004 / F-02).
 * Step 3 (@content-architecture T5-01) expands this to scan publishable Media & Handbook content.
 * Output strictly targets root gitignored `.cache/content-manifest.json`.
 */
const workspaceRoot = resolve(import.meta.dirname, '..');
const outputPath = resolve(workspaceRoot, '.cache/content-manifest.json');

const manifest = contentManifestSchema.parse({
  schemaVersion: '1.0.0',
  generatedAt: new Date().toISOString(),
  articles: [],
  handbookDocs: [],
  projects: [],
});

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8');
console.log(`[manifest] wrote public-only manifest stub to ${outputPath}`);
