# ADR-0004: Build-Time Public Content Manifest for Bidirectional Media–Handbook Linking

- **Status**: Proposed
- **Date**: 2026-12-06
- **Deciders**: Chief Architect (pending Human Product Owner approval)

## Context
Owned Media articles (especially Case Studies) must reference Handbook documents (`handbookRefs`), and Handbook documents must automatically surface linked published Case Studies and articles, while ensuring:
1. Neither site's build depends on live HTTP responses from the other production site.
2. No `draft` or non-public content leaks across sites.
3. Broken cross-site references fail CI before deployment.

## Options Considered
1. **Build-Time Public Content Manifest (`scripts/generate-content-manifest.ts` → `.cache/content-manifest.json`)**: Deterministic generator (stubbed in Phase 1 `T1-02`/`T1-03` with empty-safe output so Step 3 workers build cleanly) scans both apps' content folders in the Monorepo, filters strictly to publishable entries, validates cross-references, and writes `.cache/content-manifest.json` (gitignored root cache path read via `@zissoai/shared-utils`, plus copied to public `/content-manifest.json` in `apps/media/dist/`).
2. **Live HTTP Fetch at Build Time**: Each site fetches the other site's deployed JSON index during build.
3. **Manual Hardcoded External Markdown Links**: Editors paste raw URLs manually with no structured graph.

## Decision
Adopt **Option 1: Build-Time Public Content Manifest**.

## Rationale
- Completely eliminates circular deployment/runtime dependencies between `zissoai.com` and `handbook.zissoai.com`.
- Supports automatic bidirectional resolution (article → handbook AND handbook ← article) from a single source of truth.
- Allows `pnpm validate:content` and `pnpm validate:publication` to statically guarantee zero broken references and zero draft leakage.
- Also provides a clean foundation for generating optional public JSON indexes and `llms.txt`.

## Drawbacks / Trade-offs
- Requires running the manifest generation step before building either app (`pnpm generate:manifest` wired automatically into `build:media` and `build:handbook`).
- Assumes both apps reside in the same Monorepo checkout during build (already true under `ADR-0001`).

## Review Triggers
- Revisit if Media and Handbook are ever split into separate repositories (at which point a versioned artifact or CI-published public manifest would replace local scanning).
