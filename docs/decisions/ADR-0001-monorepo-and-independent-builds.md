# ADR-0001: pnpm Workspaces Monorepo with Independent App Builds

- **Status**: Proposed
- **Date**: 2026-12-06
- **Deciders**: Chief Architect (pending Human Product Owner approval)

## Context
ZissoAI requires two distinct public websites (`zissoai.com` Owned Media and `handbook.zissoai.com` Open Handbook) that share brand configuration, design tokens, UI primitives, content schemas, and bidirectional cross-site references, while building and deploying independently.

## Options Considered
1. **pnpm Workspaces Monorepo (`zissoai-platform`)**: Two Astro apps (`apps/media`, `apps/handbook`) plus shared `packages/*` (`site-config`, `design-tokens`, `ui`, `content-schema`, `shared-utils`).
2. **Multi-Repository Setup**: Separate Git repositories for media, handbook, and shared npm packages.
3. **Single Combined Astro App**: Mount Starlight inside the Owned Media Astro app under a subpath.

## Decision
Adopt **Option 1: pnpm Workspaces Monorepo** with strictly independent build outputs (`apps/media/dist` and `apps/handbook/dist`), zero direct cross-app imports, and **zero-build workspace packages (`S-01`)** where `packages/*` export raw `.ts`/`.astro`/`.css` source files directly for Astro/Vite/Vitest/`tsx` without a separate per-package `tsc` build pipeline or Turborepo layer.

## Rationale
- Enables atomic changes to shared design tokens, content schemas, and bidirectional manifest validation in a single PR.
- Eliminates internal package registry publishing overhead during active development.
- Supports Multi-Agent Swarm parallel work with clear exclusive path ownership (`apps/media`, `apps/handbook`, `packages/*`).
- Preserves independent Cloudflare deployment targets and clean domain separation.

## Drawbacks / Trade-offs
- Shared package updates can trigger rebuilds of both sites; CI and Cloudflare builds must configure watch paths carefully.
- Requires strict separation between public repo content and internal/confidential organizational material (`docs/orchestration/` must never enter `apps/*/dist/`).

## Review Triggers
- Revisit if the public handbook and owned media diverge into separate organizations with different Git access policies, or if monorepo build times exceed CI budgets even at 1,000+ articles / 5,000+ docs.
