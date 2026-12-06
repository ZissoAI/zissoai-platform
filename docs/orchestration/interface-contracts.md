# ZissoAI Shared Interface Contracts

- **Contract Status**: **`FROZEN`** (Gate 1 & Gate 2 independently verified `[VERIFIED]` by `@verifier` `gemini-4-carbon-high` on board `#8`, commit `5fe2b53`, `2026-12-06`)
- **Last Updated**: 2026-12-06T23:02:00+09:00

---

## 1. Shared Zero-Build Package Exports (`packages/*`)
All workspace packages export raw `.ts` / `.astro` / `.css` source files directly (verified by `tsc -p tsconfig.packages.json --noEmit`, `astro check`, and `vitest run`):

### `@zissoai/site-config` (`packages/site-config/src/index.ts`)
- Types: `NavItem`, `BrandValueItem`, `ImplementationStage`, `SiteConfig`
- Constants: `SITE_CONFIG`
- Functions: `getMediaOrigin()`, `getHandbookOrigin()`, `ensureTrailingSlashPath(path)`, `resolveMediaUrl(path)`, `resolveHandbookUrl(path)`

### `@zissoai/design-tokens` (`packages/design-tokens/`)
- Entrypoints:
  - `.` → `ZISSO_TOKEN_NAMES`
  - `./tokens.css` → Canonical `--zisso-*` CSS Custom Properties (light & dark themes, WCAG AA foregrounds, spacing, radii, typography, motion, z-index)
  - `./tailwind-theme.css` → Tailwind v4 `@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *, .dark, .dark *));` + `@theme` semantic color & font mappings
  - `./starlight-bridge.css` → Starlight `--sl-*` custom property mappings
- **Theme Persistence & Attribute Contract (`G2-02`)**:
  - `apps/media`: sets `data-theme="light" | "dark"` on `<html>` and persists user choice in `localStorage['zisso-theme']` (falling back to `prefers-color-scheme`). Both `--zisso-*` tokens and Tailwind `dark:*` utilities react to `data-theme="dark"`.
  - `apps/handbook`: uses Starlight's native `data-theme="light" | "dark"` and `localStorage['starlight-theme']` synced with `@astrojs/starlight-tailwind`.

### `@zissoai/content-schema` (`packages/content-schema/src/index.ts`)
- Regexes: `ID_REGEX` (`^[a-z0-9-]+$`), `DOC_ID_REGEX` (`^[a-z0-9/-]+$`)
- Enums / Constants: `CONTENT_TYPES` (10), `TECHNICAL_TOPIC_IDS` (20), `IMPLEMENTATION_FIELD_IDS` (10), `IMPLEMENTATION_LEVELS` (3), `MEDIA_PUBLICATION_STATUSES` (4), `HANDBOOK_STATUSES` (5), `HANDBOOK_DOC_TYPES` (7), `PROJECT_LIFECYCLE_STATUSES` (7), `SUPPORTED_LANGUAGES` (`ja`, `en`)
- Zod Schemas: `sourceReferenceSchema`, `correctionEntrySchema`, `aiAssistanceSchema`, `articleFrontmatterSchema`, `projectSchema`, `authorSchema`, `taxonomyItemSchema`, `announcementSchema`, `handbookExtensionSchema` (includes `publicApproved: boolean`), `manifestArticleSchema`, `manifestHandbookDocSchema`, `manifestProjectSchema`, `contentManifestSchema`
- Exported Types: `ContentType`, `TechnicalTopicId`, `ImplementationFieldId`, `ImplementationLevel`, `MediaPublicationStatus`, `HandbookStatus`, `HandbookDocType`, `ProjectLifecycleStatus`, `SupportedLanguage`, `ArticleFrontmatter`, `ProjectEntry`, `AuthorEntry`, `TaxonomyItem`, `AnnouncementEntry`, `HandbookExtension`, `ManifestArticle`, `ManifestHandbookDoc`, `ManifestProject`, `ContentManifest`

### `@zissoai/shared-utils` (`packages/shared-utils/src/index.ts`)
- Publishability Predicates: `isPublishableArticle`, `isPublishableHandbookDoc`, `isPublishableProject`
- Helpers: `calculateReadingTime`, `formatJapaneseDate`, `formatIsoDate`, `ensureTrailingSlashPath`, `isHandbookDocStale`
- Manifest API: `EMPTY_CONTENT_MANIFEST`, `readContentManifest(workspaceRoot?)` (reads `.cache/content-manifest.json`), `getRelatedHandbookDocs`, `getRelatedArticlesForDoc`

### `@zissoai/ui` (`packages/ui/`)
- **Frozen Types (`.`, `packages/ui/src/types.ts`) (`G2-01`)**:
  - Phase 1 implemented: `BrandWordmarkProps`, `SkipLinkProps`, `StatusBadgeTone`, `StatusBadgeProps`, `ButtonLinkProps`, `RelatedContentCardProps`, `ThemeToggleProps`
  - Step 3 (`T2-01`) frozen target contracts: `SiteHeaderProps`, `MobileNavDrawerProps`, `FooterLinkGroup`, `SiteFooterProps`, `ArticleCardProps`, `ProjectCardProps`, `BreadcrumbItem`, `BreadcrumbsProps`, `PaginationProps`, `CrossSiteBannerProps`
- **Pure Astro Component Subpath Exports**:
  - Phase 1 implemented:
    - `@zissoai/ui/BrandWordmark.astro`
    - `@zissoai/ui/SkipLink.astro`
    - `@zissoai/ui/StatusBadge.astro`
    - `@zissoai/ui/ButtonLink.astro`
    - `@zissoai/ui/RelatedContentCard.astro`
    - `@zissoai/ui/ThemeToggle.astro`
  - Step 3 (`T2-01` `@design-system`) reserved subpaths (exact names frozen for `@media` & `@handbook` consumers):
    - `@zissoai/ui/SiteHeader.astro`
    - `@zissoai/ui/MobileNavDrawer.astro`
    - `@zissoai/ui/SiteFooter.astro`
    - `@zissoai/ui/ArticleCard.astro`
    - `@zissoai/ui/ProjectCard.astro`
    - `@zissoai/ui/Breadcrumbs.astro`
    - `@zissoai/ui/Pagination.astro`
    - `@zissoai/ui/CrossSiteBanner.astro`

---

## 2. Cross-App Layout & SEO Slot Contracts
- **Media `<SeoHead />`** (`apps/media/src/components/seo/SeoHead.astro`):
  - Exported interface: `SeoHeadProps { title, description, canonicalPath?, ogType?, noindex? }`
  - Consumed by `apps/media/src/layouts/BaseLayout.astro`; expanded with JSON-LD/OGP/`hreflang` in Step 4 (`T7-01`).
- **Handbook `<CrossSiteSearchLink />`** (`apps/handbook/src/components/CrossSiteSearchLink.astro`):
  - Props: `{ label?: string }`
  - Mounted by Starlight header/search UI in `T4-01`; finalized in `T7-01`.

---

## 3. Canonical ID, URL & Trailing-Slash Rules
- Both Astro configs enforce `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`, `vite.build.sourcemap: false`.
- Media canonical article URL: `/articles/[slug]/` (JA), `/en/articles/[slug]/` (EN, only if published & translated).
- Media hub/archive URLs: `/articles/`, `/insights/`, `/implementation/`, `/research/`, `/interviews/`, `/tutorials/`, `/experiments/`, `/topics/`, `/topics/[slug]/`, `/fields/`, `/fields/[slug]/`, `/projects/`, `/projects/[slug]/`, `/authors/[slug]/`, `/about/`, `/search/`, `/contact/`, `/privacy/`, `/terms/`, `/editorial-policy/`, `/corrections/`, `/404.html`.
- Handbook canonical URL: `/[docId]/` (JA), `/en/[docId]/` (EN, only if publishable & translated).

---

## 4. Publication & Verification Overlay Rules
- **Media**: Production emits strictly `status === 'published' && publishedAt !== null`.
- **Handbook**: Production emits strictly `active | deprecated | archived` OR (`proposed && publicApproved === true`) with `draft !== true`.
- **Verification Fixture Overlay**: `CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed` is permitted ONLY when `ZISSO_TEST_OVERLAY=1` during QA/E2E/search tests and strictly forbidden in production builds (`scripts/validate-publication.ts`).

---

## 5. Change Control Post-Freeze
Once `@verifier` approves `T1-04` (Gate 2), all contracts above are **FROZEN**. Any breaking change requires submitting `[INTERFACE_CHANGE_REQUEST]` on the Swarm board and receiving Coordinator + `@verifier` approval before editing.
