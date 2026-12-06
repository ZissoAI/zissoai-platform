# ADR-0003: Cloudflare Workers with Static Assets as Primary Hosting Target

- **Status**: Proposed
- **Date**: 2026-12-06
- **Deciders**: Chief Architect (pending Human Product Owner approval)

## Context
`MASTER_SPEC.md` Section 23.4 requires comparing Cloudflare Workers Static Assets and Cloudflare Pages based on official specifications before defining deployment configuration for the two independent static sites.

## Options Considered
1. **Cloudflare Workers with Static Assets** (`wrangler.jsonc` `assets.directory: "./dist"`, `not_found_handling: "404-page"`, `html_handling: "force-trailing-slash"` aligned with Astro `trailingSlash: 'always'` + `build.format: 'directory'`, `_headers`, `_redirects`) — 2 independent Worker projects (`zissoai-media`, `zissoai-handbook`).
2. **Cloudflare Pages** — 2 independent Pages projects serving `dist/`, `_headers`, `_redirects`.

## Decision
Adopt **Option 1: Cloudflare Workers with Static Assets** as the primary deployment architecture, while maintaining full artifact portability (`dist/`, `_headers`, `_redirects`) so Cloudflare Pages remains a zero-rewrite fallback.

## Rationale
- Verified on `2026-12-06`: Cloudflare officially recommends Workers with Static Assets for all new greenfield static and Astro projects, concentrating ongoing platform investments (observability, Workers Builds, future API/edge capabilities) there.
- Purely static Astro builds (`output: 'static'`) require no `@astrojs/cloudflare` SSR adapter—only `wrangler.jsonc` pointing to `./dist`.
- Native `_headers`, `_redirects`, and `not_found_handling: "404-page"` support satisfies SEO, custom 404, redirect, and CSP header requirements cleanly.

## Drawbacks / Trade-offs
- Custom domains on Workers generally expect the DNS zone (`zissoai.com`) to be hosted on Cloudflare. If the human operator keeps DNS at an external registrar, Cloudflare Pages is the recommended fallback.
- If a custom Worker entrypoint (`main`) is later added, `_headers` rules will no longer automatically apply to Worker-intercepted responses and must be explicitly attached in Worker code.

## Review Triggers
- Revisit during pre-production operator confirmation if `zissoai.com` DNS cannot be managed on Cloudflare, or if preview branch protection via Cloudflare Access requires Pages-specific workflows.
