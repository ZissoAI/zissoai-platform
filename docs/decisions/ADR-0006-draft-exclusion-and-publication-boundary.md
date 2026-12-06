# ADR-0006: Zero-Leakage Draft Exclusion and Public/Internal Boundary

- **Status**: Proposed
- **Date**: 2026-12-06
- **Deciders**: Chief Architect (pending Human Product Owner approval)

## Context
`MASTER_SPEC.md` Sections 19.2, 19.3, and 28.4 require that `draft` content never appears in production HTML, JavaScript, JSON, XML (Sitemap/RSS), Pagefind search results, static Markdown exports, Public Content Manifest, or source maps, and that non-public/internal operational records (`docs/orchestration/`) never leak into public build outputs.

## Options Considered
1. **Defense-in-Depth Multi-Layer Exclusion + Isolated Verification Fixture Overlay + Automated Sentinel Scan (Selected)**:
   - Single shared publishability predicate (`isPublishableArticle`, `isPublishableHandbookDoc`) in `@zissoai/shared-utils`:
     - Media: strictly `status === 'published' && publishedAt !== null`.
     - Handbook: strictly `status === 'active' || status === 'deprecated' || status === 'archived' || (status === 'proposed' && publicApproved === true)`.
   - Starlight `draft: true` synchronization enforced by `validate:content` whenever a Handbook doc is unpublishable (`status === 'draft'` or unapproved `proposed`).
   - Production source maps disabled (`build.sourcemap: false`).
   - Draft media images stored in `src/assets/` (never `public/`).
   - **Verification Fixture Overlay (`F-01`)**: E2E, bidirectional-link, and 10-keyword Japanese Pagefind tests build with `CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed` (strictly forbidden in production builds/CI deploys), resolving the deadlock where all repository editorial drafts start as `draft`.
   - `pnpm validate:publication` automated sentinel test injects a unique token into ephemeral draft fixtures, runs full builds + Pagefind indexing, and scans all outputs (`HTML`, `JS`, `JSON`, `XML`, `txt`, `map`, public `/content-manifest.json`, `/llms.txt`) + executes Pagefind search verification.
2. **Navigation/Sidebar Hiding Only** (e.g., hiding drafts from menus or adding `noindex`).

## Decision
Adopt **Option 1: Defense-in-Depth Multi-Layer Exclusion + Automated Sentinel Scan**.

## Rationale
- Option 2 violates `MASTER_SPEC.md` Section 19.2 ("robots.txt, noindex, ナビゲーションからの非表示はアクセス制御ではありません").
- Automated sentinel scanning provides repeatable, auditable CI evidence for Gate 4 and Gate 5 rather than relying on manual inspection.

## Drawbacks / Trade-offs
- Adds ~10–20 seconds to CI validation runs due to sentinel build/scan verification.
- Still does not make a public Git repository safe for `Confidential`/`Restricted` secrets—those must remain out of the repo completely.

## Review Triggers
- Revisit if ZissoAI later introduces an authenticated preview environment (e.g., Cloudflare Access-protected staging builds where `draft` content is intentionally rendered behind authentication with a separate env flag `ALLOW_DRAFT_PREVIEW=true` strictly forbidden in production CI).
