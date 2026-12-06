# ADR-0002: Astro Content Layer API, Starlight, and Tailwind CSS v4 Cascade Layering

- **Status**: Proposed
- **Date**: 2026-12-06
- **Deciders**: Chief Architect (pending Human Product Owner approval)

## Context
Both sites must achieve near-zero client JavaScript on static reading pages, type-safe content collections, strong Japanese typography, and unified light/dark visual tokens without Starlight CSS colliding with Tailwind Preflight.

## Options Considered
1. **Astro (Content Layer API) + Astro Starlight + Tailwind CSS v4 (`@tailwindcss/vite` + `@astrojs/starlight-tailwind`)**.
2. **Legacy Tailwind CSS v3 + `@astrojs/tailwind`** with JS config files.
3. **Plain CSS Modules / Vanilla CSS without Tailwind** across both sites.

## Decision
Adopt **Option 1**:
- Use Astro's official Content Layer API (`src/content.config.ts` with `astro/loaders` and `astro/zod` in Media; `docsLoader()` and `docsSchema({ extend })` in Starlight).
- Use Tailwind CSS v4 via `@tailwindcss/vite` with CSS-first `@theme` tokens from `@zissoai/design-tokens`.
- In `apps/handbook`, use `@astrojs/starlight-tailwind` with explicit `@layer base, starlight, theme, components, utilities;` cascade ordering.
- Keep `packages/ui` as pure Astro components (no site-wide React).

## Rationale
- Verified against official Astro and Starlight documentation on `2026-12-06`: legacy `src/content/config.ts` and `@astrojs/tailwind` are deprecated/dropped in modern Astro/Starlight releases.
- `@astrojs/starlight-tailwind` resolves Tailwind Preflight conflicts and maps `dark:` variants to Starlight's native theme toggle automatically.
- Pure Astro components keep article JS minimal and protect Core Web Vitals targets.

## Drawbacks / Trade-offs
- Starlight `0.43.x` changed default `scopedStyleStrategy` from `:where()` to `attribute`; custom styles must rely on CSS custom properties (`--sl-*`, `--zisso-*`) and `@layer` rather than brittle selector overrides.
- Requires Node.js LTS (`>= 22.23.4` for Astro v7.x line), which must be provisioned before Phase 1.

## Review Triggers
- Revisit if Phase 1 npm version resolution reveals any peer-dependency incompatibility between the latest Astro major release and `@astrojs/starlight` / `@astrojs/starlight-tailwind` (in which case pin to the latest mutually compatible stable pair and update this ADR).

## Phase 1 Locked Version Snapshot (Verified 2026-12-06 via `pnpm-lock.yaml`)
- **Runtime**: Node.js `v26.14.0` (Active LTS; `engines.node >= 22.23.4`), `pnpm@12.26.0` (`allowBuilds: { esbuild: true }`)
- **Core Frameworks**: `astro@7.4.14`, `@astrojs/starlight@0.43.2`, `@astrojs/starlight-tailwind@5.0.0`, `@astrojs/mdx@8.1.6`, `@astrojs/sitemap@3.7.7`, `@astrojs/rss@4.0.20`
- **Styling & Search**: `tailwindcss@4.3.5`, `@tailwindcss/vite@4.3.5`, `pagefind@1.6.0` (Extended, Japanese verified)
- **Validation & Tooling**: `zod@4.6.7`, `typescript@6.0.3` (pinned to `^6.0.0` for peer compatibility with `@astrojs/check@0.9.12` and `typescript-eslint@8.74.0`, avoiding `typescript@7.0.2` mismatch), `vitest@5.1.2`, `tsx@4.23.15`, `eslint@10.16.0`, `eslint-plugin-astro@3.2.3`, `prettier@3.10.2`, `prettier-plugin-astro@1.1.2`
