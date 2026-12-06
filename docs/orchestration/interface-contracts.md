# ZissoAI Shared Interface Contracts

- **Contract Status**: `DRAFT (PRE-FREEZE)` — Will transition to `FROZEN` only upon passing **Gate 2** at the end of Phase 1.
- **Last Updated**: 2026-12-06 (Updated per Carbon Verifier findings `F-01`, `F-02`, `F-04`, `F-05`, `F-07`, `F-09`, `S-01`)

---

## 1. Shared Zero-Build Package Exports (`S-01`)
All `packages/*` export raw `.ts`/`.astro`/`.css` source modules directly (no per-package compile step):
- `@zissoai/site-config`: `SITE_CONFIG`, `NAV_ITEMS`, `BRAND_MESSAGES`, `resolveMediaUrl(path)`, `resolveHandbookUrl(path)`
- `@zissoai/design-tokens`: `tokens.css`, `tailwind-theme.css`, `starlight-bridge.css`
- `@zissoai/content-schema`: `articleSchema`, `projectSchema`, `authorSchema`, `topicSchema`, `fieldSchema`, `announcementSchema` (short site-wide notices only), `handbookExtensionSchema` (includes `publicApproved: boolean`), `contentManifestSchema`, plus exported TS union types (`ContentType`, `ImplementationLevel`, `MediaPublicationStatus`, `HandbookStatus`, `ProjectLifecycleStatus`).
- `@zissoai/shared-utils`: `isPublishableArticle`, `isPublishableHandbookDoc`, `calculateReadingTime`, `formatJapaneseDate`, `readContentManifest` (reads `.cache/content-manifest.json`, returns empty-safe object if stubbed), `getRelatedHandbookDocs`, `getRelatedArticlesForDoc`.
- `@zissoai/ui`: `BrandWordmark`, `SkipLink`, `SiteHeader`, `SiteFooter`, `StatusBadge`, `ButtonLink`, `ThemeToggle`, `RelatedContentCard`.

## 2. Layout & Cross-Site Integration Contracts (`F-04`)
- **Media `<SeoHead />` Contract**: `BaseLayout.astro` (`T3-01a`) renders `<SeoHead {...seoProps} />` imported from `apps/media/src/components/seo/SeoHead.astro` (stubbed in `T1-03`, fully implemented with OGP/JSON-LD/`hreflang`/canonical in `T7-01`).
- **Handbook Cross-Site Search Slot**: Starlight custom header override (`T4-01`) mounts `<CrossSiteSearchLink />` from `apps/handbook/src/components/CrossSiteSearchLink.astro` (stubbed in `T1-03`, finalized in `T7-01`).

## 3. Canonical ID & Trailing-Slash URL Contracts (`F-07`, `F-09`)
Both Astro apps enforce `trailingSlash: 'always'` + `build.format: 'directory'` paired with `wrangler.jsonc` `assets.html_handling: "force-trailing-slash"`:

| Entity | ID Pattern | Canonical URL |
| :--- | :--- | :--- |
| Article (all 10 types) | `^[a-z0-9-]+$` | `/articles/[slug]/` (JA) · `/en/articles/[slug]/` (EN, only if translated & published) |
| Handbook Doc | `^[a-z0-9/-]+$` | `/[docId]/` (JA) · `/en/[docId]/` (EN, only if translated & publishable) |
| Project | `^[a-z0-9-]+$` | `/projects/[slug]/` |
| Topic | `^[a-z0-9-]+$` | `/topics/` and `/topics/[slug]/` (detail generated only when >= 1 published article) |
| Field | `^[a-z0-9-]+$` | `/fields/` and `/fields/[slug]/` (detail generated only when >= 1 published article) |
| Author | `^[a-z0-9-]+$` | `/authors/[slug]/` |

## 4. Publication Status & Verification Fixture Overlay Contracts (`F-01`)
- **Media**: `'draft' | 'review' | 'published' | 'archived'` (Production emits strictly `'published'` with `publishedAt !== null`).
- **Handbook**: `'draft' | 'proposed' | 'active' | 'deprecated' | 'archived'` + `publicApproved: boolean` (Production emits strictly `'active' | 'deprecated' | 'archived'` OR `'proposed'` with `publicApproved === true`; all other docs MUST carry `draft: true`).
- **Project**: `lifecycleStatus: 'concept' | 'research' | 'prototype' | 'alpha' | 'beta' | 'production' | 'archived'`; `visibility: 'draft' | 'published'`.
- **Verification Fixture Overlay**: `CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed` (strictly forbidden in production builds; used solely by E2E/search/visual verification).

## 5. Canonical Antigravity Harness Contract (`F-05` / `ADR-0005`)
- `AGENTS.md` (< 10 KB, plain Markdown).
- 11 `.agents/rules/*.md` files with verified YAML `trigger` frontmatter (`glob` / `model_decision`, < 24 KB each).
- 16 canonical `.agents/skills/<name>/SKILL.md` directories (per `ADR-0005` table); zero deprecated `.agents/workflows/` files.

## 6. Change Control After Gate 2
Once Gate 2 is declared `FROZEN`, no worker may modify exported signatures, schemas, or token names without submitting an `[INTERFACE_CHANGE_REQUEST]` on the Swarm board and receiving Coordinator + `@verifier` approval.
