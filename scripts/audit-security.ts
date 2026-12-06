import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Phase 1 baseline security check (expanded with secret/header checks in T7-02 by @devops)
const root = resolve(import.meta.dirname, '..');
if (existsSync(resolve(root, '.env'))) {
  console.error('[audit:security] ERROR: Unignored .env file detected in repository root.');
  process.exit(1);
}
console.log('[audit:security] Phase 1 baseline check passed.');
