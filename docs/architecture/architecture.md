# ZissoAI Platform Architecture Specification (Phase 0)

- **Document Status**: Proposed (Awaiting Gate 0 Human Approval)
- **Verification Date**: 2026-12-06
- **Project Root**: `/Users/naoki/.gemini/antigravity/scratch/zissoai-platform`
- **Source of Truth**: `MASTER_SPEC.md`, `ORCHESTRATION.md`

---

## 1. Environment & Official Specification Verification Log (2026-12-06)

### 1.1 Local Execution Environment Findings
| Item | Observed State (2026-12-06) | Impact / Action Required |
| :--- | :--- | :--- |
| Active IDE Workspace | None set | Created `/Users/naoki/.gemini/antigravity/scratch/zissoai-platform`; recommend user set it as active workspace. |
| Git | `git version 2.54.0 (Apple Git-157)` (Available) | Initialized local `main` branch. |
| Node.js | **Not found** in sandbox `$PATH` (`node: command not found`) | **Phase 1 Blocker**: Node.js LTS (`v22.23.4+` or current even LTS compatible with Astro) required before `pnpm install` / builds. |
| pnpm / npm / yarn / bun | **Not found** in sandbox `$PATH` | **Phase 1 Blocker**: `pnpm` (via Corepack or standalone install) required for Monorepo execution. |
| Homebrew | `/opt/homebrew/bin/brew` installed (formulas: `ffmpeg`, `python@3.12`, `sqlite`, `openssl@3/4`, etc. — no `node`/`pnpm`) | User can install `node` / `pnpm` outside sandbox or grant PATH access if managed elsewhere. |
| Python / uv | `/usr/bin/python3`, `~/.local/bin/uv` installed | Available for helper scripts if needed. |
| Existing Local Repo (`workout-timer`) | Found at `/Users/naoki/.gemini/antigravity/scratch/workout-timer` (`README.md`, zero-dependency HTML/CSS/JS PWA, `sw.js`, `_headers`, Playwright E2E, `github.com/ZissoAI/shinagawa-marines-workout`) | Verified real candidate for Case Study 1 (`badminton-workout-timer`). Live deployment metrics, token cost, and live URL availability remain **unverified** and must not be fabricated. |
| Existing WordPress / Domain Ownership | **Unverified** (not observed locally; DNS/live check not performed) | Domain URLs (`zissoai.com`, `handbook.zissoai.com`) remain provisional and configurable via `packages/site-config`. |

### 1.2 Official Technology Specifications Verified (2026-12-06)
| Technology | Verified Official Guidance | Reference / Notes |
| :--- | :--- | :--- |
| **Astro** | Stable v6/v7 line requires even-numbered LTS Node.js (`v22.23.4+` for v7.x). Content Layer API uses `src/content.config.ts` with `astro/loaders` (`glob`, `file`) and `astro/zod`. Legacy `src/content/config.ts` without loaders is dropped. | `astro.build` official docs (verified 2026-12-06). Exact locked versions will be resolved at Phase 1 `pnpm install` against npm registry. |
| **Astro Starlight** | `@astrojs/starlight` ~`v0.43.x` (Astro 6+ compatible). Uses `docsLoader()` from `@astrojs/starlight/loaders` and `docsSchema({ extend })` from `@astrojs/starlight/schema` in `src/content.config.ts`. Supports Tailwind CSS v4 via `@tailwindcss/vite` + `@astrojs/starlight-tailwind` with `@layer base, starlight, theme, components, utilities;`. `0.43.x` respects standard `scopedStyleStrategy: 'attribute'` (check specificity when styling). | `starlight.astro.build` / `@astrojs/starlight` release notes (verified 2026-12-06). |
| **Tailwind CSS v4** | CSS-first configuration via `@tailwindcss/vite` Vite plugin and `@theme` blocks; legacy `@astrojs/tailwind` and `tailwind.config.mjs` are deprecated/unused. | Starlight + Tailwind v4 docs (verified 2026-12-06). |
| **Cloudflare Hosting** | Official Cloudflare recommendation for new static/hybrid Astro sites is **Cloudflare Workers with Static Assets** (`wrangler.jsonc` `assets.directory: "./dist"`, `not_found_handling: "404-page"`, `html_handling: "force-trailing-slash"` aligned with Astro `trailingSlash: 'always'` + `build.format: 'directory'`), supporting `_headers` and `_redirects` natively. Cloudflare Pages remains supported for legacy setups or external DNS requirements. | Cloudflare Workers Static Assets docs (verified 2026-12-06). See `ADR-0003`. |
| **Pagefind** | Extended build supports Japanese segmentation automatically based on `<html lang="ja">` using internal `\u200B` tokenization (no stemming for CJK; word-boundary based, not arbitrary substring). Runs post-build (`astro build && pagefind --site dist`). Starlight bundles Pagefind natively. | `pagefind.app` & Starlight docs (verified 2026-12-06). Must verify all 10 required Japanese test terms on production static builds. |
| **Google Antigravity** | Customizations discovered in `AGENTS.md` (plain Markdown, no frontmatter, always active), `.agents/rules/*.md` (YAML frontmatter `trigger: always_on | glob | model_decision | manual`, `globs`, `description`; 24 KB per-file cap; 20,000-token aggregate always-on rules budget), and `.agents/skills/<name>/SKILL.md` (progressive disclosure + `/<name>` slash command). **Legacy `.agents/workflows/*.md` is deprecated** in favor of Skills (verified via built-in `migrate-workflows`, `agy-customizations`, and live `antigravity.google/docs/rules.md`). Native `swarm` tool supports `models`, `status`, `add`, `model`, `kill`, `title`, and `workspace: "inherit" | "share" | "branch"`. | Local Antigravity built-in docs + live `antigravity.google/docs/rules.md` & `swarm(action="models")` (verified 2026-12-06). See `ADR-0005`. |

---

## 2. Architecture Candidate Comparison

### 2.1 Repository Topology
| Option | Description | Pros | Cons | Decision |
| :--- | :--- | :--- | :--- | :--- |
| **Option A (Selected): pnpm Workspaces Monorepo** | Single repo `zissoai-platform` with `apps/media`, `apps/handbook`, and shared `packages/*`. | Atomic schema/token updates, zero-latency local cross-site manifest generation, shared lint/test/CI governance, independent app builds. | Requires Cloudflare/CI path filtering so unrelated changes don't trigger unnecessary builds. | **Adopted (`ADR-0001`)** |
| Option B: Multi-repo (2 repos + npm packages) | Separate repos for media, handbook, and shared packages. | Strictest deploy isolation. | High overhead for versioning design tokens/schemas; brittle cross-site content linking; poor fit for early multi-agent development. | Rejected |
| Option C: Single Astro app combining Media + Starlight | Starlight mounted inside the same Astro app as Media. | One build and one Pagefind index. | Starlight route/middleware/CSS coupling conflicts with custom editorial pages and independent domain deployment (`zissoai.com` vs `handbook.zissoai.com`). | Rejected |

### 2.2 Static Hosting Target
- **Selected**: **Cloudflare Workers with Static Assets** (2 independent Worker projects: `zissoai-media` and `zissoai-handbook`) using `wrangler.jsonc`, `_headers`, and `_redirects`.
- **Fallback**: Cloudflare Pages remains fully viable with the exact same `dist/` + `_headers` + `_redirects` artifacts if DNS must remain outside Cloudflare (see `ADR-0003`).

### 2.3 Cross-Site Linking Architecture
- **Selected**: **Build-Time Public Content Manifest (`.cache/content-manifest.json` + optional public `/content-manifest.json` emission)**.
  - A deterministic script (`scripts/generate-content-manifest.ts`, stubbed in Phase 1 `T1-02`/`T1-03` with empty-safe output so parallel Step 3 workers can always run `pnpm build:*`) scans ONLY **publishable** content from `apps/media/src/content/` and `apps/handbook/src/content/docs/` (strictly excluding `status: draft` and unapproved/non-Public items), validates bidirectional references (`handbookRefs`, `relatedArticles`, `projectIds`), and writes `.cache/content-manifest.json` (gitignored root cache path, read via `@zissoai/shared-utils`).
  - Neither site depends on the other site's live production HTTP response during build.

---

## 3. Monorepo Directory Structure

```text
zissoai-platform/
├── apps/
│   ├── media/                          # ZissoAI Owned Media (Astro)
│   │   ├── public/                     # Static assets, _headers, _redirects, robots.txt
│   │   ├── src/
│   │   │   ├── assets/                 # Optimized images (Astro <Image />)
│   │   │   ├── components/             # Media-specific & MDX components
│   │   │   ├── content/                # articles, projects, authors, topics, fields, announcements
│   │   │   ├── layouts/                # BaseLayout, ArticleLayout, PageLayout
│   │   │   ├── lib/                    # Content queries, manifest lookup, SEO/JSON-LD helpers
│   │   │   ├── pages/                  # Astro file-based routes + RSS/llms.txt endpoints
│   │   │   ├── styles/                 # Tailwind v4 entry importing @zissoai/design-tokens
│   │   │   └── content.config.ts       # Astro Content Layer API loaders & schemas
│   │   ├── astro.config.mjs
│   │   ├── wrangler.jsonc
│   │   ├── tsconfig.json
│   │   └── package.json
│   └── handbook/                       # ZissoAI Handbook (Astro Starlight)
│       ├── public/                     # Static assets, _headers, _redirects, robots.txt
│       ├── src/
│       │   ├── assets/
│       │   ├── components/             # Minimal Starlight overrides (Header, PageFrame/Footer, MetaBadge, RelatedMedia)
│       │   ├── content/
│       │   │   └── docs/               # Starlight docs hierarchy (00..17, only authored pages exposed)
│       │   ├── styles/                 # Starlight + Tailwind v4 cascade-layered CSS
│       │   └── content.config.ts       # docsLoader() + docsSchema({ extend })
│       ├── astro.config.mjs
│       ├── wrangler.jsonc
│       ├── tsconfig.json
│       └── package.json
├── packages/
│   ├── site-config/                    # Provisional domains, brand messages, nav, social placeholders, URL resolvers
│   ├── design-tokens/                  # CSS Custom Properties (light/dark), Tailwind v4 @theme bridge, font stacks
│   ├── ui/                             # Shared pure Astro UI primitives (Header, Footer, Card, Badge, Button, SkipLink, ThemeToggle)
│   ├── content-schema/                 # Shared Zod schemas, enums (ContentType, Topic, Field, ImplLevel, PubStatus), ID/URL contracts
│   └── shared-utils/                   # Reading time (ja/en), slug/URL builders, date formatters, publication filters, manifest reader
├── scripts/
│   ├── generate-content-manifest.ts    # Builds public-only cross-site manifest + validates refs
│   ├── validate-content.ts             # Schema, taxonomy, slug, and metadata checks
│   ├── validate-links.ts               # Internal & cross-site link validation on built dist/
│   ├── validate-publication.ts         # Draft leakage scanner across HTML/JS/JSON/XML/Pagefind/maps
│   └── generate-scale-fixtures.ts      # Ephemeral 1,000-article / 5,000-doc benchmark generator (gitignored output)
├── tests/
│   ├── unit/                           # Vitest unit tests for packages/* and scripts/*
│   ├── e2e/                            # Playwright tests (viewports, dark mode, search, a11y via axe-core)
│   └── fixtures/                       # Isolated draft-leakage sentinel fixture (never committed to prod content)
├── templates/                          # Authoring templates (article, case-study, handbook-doc, project, adr)
├── docs/
│   ├── architecture/                   # Phase 0 design specifications
│   ├── decisions/                      # Architecture Decision Records (ADR-0001+)
│   ├── operations/                     # Human operational manuals, deploy/rollback, editorial runbooks
│   └── orchestration/                  # Multi-agent DAG, ownership, verification evidence (INTERNAL ONLY - excluded from site builds)
├── .agents/
│   ├── rules/                          # Scoped Antigravity rules (under 24 KB each, budget-conscious)
│   └── skills/                         # Modern Antigravity Skills (replaces deprecated .agents/workflows/)
├── .github/
│   ├── workflows/                      # CI, scheduled external link check, security audit
│   └── ISSUE_TEMPLATE/
├── AGENTS.md                           # Concise root agent harness (< 10 KB, links to rules/skills/docs)
├── MASTER_SPEC.md
├── ORCHESTRATION.md
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── package.json
```

---

## 4. Package Dependency Graph

```mermaid
flowchart BT
    SC["@zissoai/site-config"]
    DT["@zissoai/design-tokens"]
    CS["@zissoai/content-schema"]
    SU["@zissoai/shared-utils"]
    UI["@zissoai/ui"]
    MEDIA["apps/media (Astro)"]
    HANDBOOK["apps/handbook (Starlight)"]

    SU --> SC
    SU --> CS
    UI --> DT
    UI --> SC
    MEDIA --> UI
    MEDIA --> DT
    MEDIA --> SC
    MEDIA --> CS
    MEDIA --> SU
    HANDBOOK --> UI
    HANDBOOK --> DT
    HANDBOOK --> SC
    HANDBOOK --> CS
    HANDBOOK --> SU
```

**Design Invariants**:
1. Zero circular dependencies across `packages/*`.
2. **Zero-Build Workspace Packages (`S-01`)**: `packages/*` export raw `.ts`, `.astro`, and `.css` source files directly via `package.json` `exports` (consumed natively by Astro/Vite, Vitest, and `tsx`) with no separate per-package `tsc` build pipeline or Turborepo overhead, preventing stale compiled artifacts across `share` workspaces.
3. `packages/ui` consists of **pure Astro components** (zero mandatory React runtime) so article pages remain near-zero JavaScript.
4. Neither `apps/media` nor `apps/handbook` imports directly from the other app's `src/`. All cross-site sharing happens via `packages/*` and `.cache/content-manifest.json`.
5. **Canonical Trailing-Slash Alignment (`F-09`)**: Both `apps/media/astro.config.mjs` and `apps/handbook/astro.config.mjs` enforce `trailingSlash: 'always'` and `build: { format: 'directory' }`, paired with `wrangler.jsonc` `assets.html_handling: "force-trailing-slash"`.

---

## 5. Core Data Model & Cross-Referencing

### 5.1 Publication Status Contracts & Verification Fixture Overlay (`F-01`)
- **Media (`articles`, `announcements`)**: `draft | review | published | archived`
  - **Production Build Filter**: Strictly `status === 'published'` (and `publishedAt !== null`). `draft` and `review` entries are filtered out before page generation, RSS, Sitemap, Pagefind, and Public Manifest emission.
- **Handbook (`docs`)**: `draft | proposed | active | deprecated | archived` + `publicApproved: boolean` (default `false`)
  - **Production Build Filter**: Strictly `status === 'active' || status === 'deprecated' || status === 'archived' || (status === 'proposed' && publicApproved === true)`. Any `draft` document or `proposed` document with `publicApproved: false` is excluded from production builds (`MASTER_SPEC.md` Section 11.3).
  - Approved `proposed` documents render a visible "提案中 / Proposed" status banner.
  - `active` is reserved for formally approved policies/guides.
  - `deprecated` / `archived` render clear notices with pointers to replacements.
- **Projects (`projects`)**: `lifecycleStatus: 'concept' | 'research' | 'prototype' | 'alpha' | 'beta' | 'production' | 'archived'` + `visibility: 'draft' | 'published'`.
- **Verification Fixture Overlay (`CONTENT_FIXTURE_OVERLAY_DIR`)**: Because all repository editorial drafts start as `status: draft` (and unapproved handbook docs as `publicApproved: false`) so unapproved copy never leaks to production, QA/E2E/Search verification runs (`pnpm test:e2e`, `pnpm test:search`, Gate 3–5 visual QA) build against a strictly isolated, zero-fabrication synthetic fixture overlay (`CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed`) that supplies synthetic publishable articles + handbook docs covering all 10 Japanese Pagefind test terms, bidirectional Media↔Handbook links, and long-title/table/code stress tests. Production builds and Cloudflare deploys **forbid** setting `CONTENT_FIXTURE_OVERLAY_DIR` (enforced by CI and `validate:publication`).

### 5.2 Shared Identifier Rules
- **Article ID**: `^[a-z0-9-]+$` (stable, language-independent via `translationKey`, e.g., `case-workout-timer`).
- **Article Slug**: English lowercase kebab-case (`badminton-workout-timer`), canonical URL `/articles/[slug]/`.
- **Handbook Doc ID**: Slash-separated path relative to `src/content/docs/` without extension (e.g., `engineering/web-development/pwa`).
- **Project ID**: `^[a-z0-9-]+$` (e.g., `sports-ai`, `aibou`, `long2short`, `orbit`, `community-academy`).
- **Topic / Field / Author IDs**: Defined in validated collection registries (`topics`, `fields`, `authors`) and referenced by ID from `articles` and `projects`.

---

## 6. Scalability & Performance Architecture

To support 1,000+ articles and 5,000+ handbook pages without architectural rewrites:
1. **Static Pagination**: All archive/category/topic/field index routes use Astro's `paginate()` (default 12–20 items/page) rather than hydrating full JSON lists in the browser.
2. **Deferred Search**: Pagefind loads its chunked WASM/index lazily only when the user opens search or visits `/search/`.
3. **Zero Empty Category Explosion**: Category, topic, and field pages are generated only for taxonomies with ≥ 1 published article (or explicitly configured hub pages), preventing thin/empty page bloat.
4. **Scale Benchmark Harness**: `scripts/generate-scale-fixtures.ts` generates temporary fixture data in an isolated scratch directory (outside `src/content/` production commits, strictly gitignored) to benchmark build duration, memory, pagination, and Pagefind index size at 1,000 articles / 5,000 docs.
5. **Minimal JS Policy**: No site-wide React; interactive islands (e.g., search filter UI or theme toggle) use lightweight vanilla JS or strictly scoped Astro islands.
