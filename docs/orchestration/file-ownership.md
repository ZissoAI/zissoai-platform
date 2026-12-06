# ZissoAI Exclusive File Ownership Matrix

- **Last Updated**: 2026-12-06 (Updated per Carbon Verifier findings `F-02`, `F-03`, `F-04`)
- **Rule**: No two concurrent workers may write to the same file path. Parallel writers use `swarm(workspace="share")` (isolated working copy) and merge serially via `@integrator` (`T3-INT`, `T4-INT1`, `T4-INT2`). `@verifier` is strictly read-only; Coordinator persists board verdicts to `docs/orchestration/verification-report.md`.

## 1. Strictly Serialized Shared Resources (Coordinator / `@foundation` / `@integrator` Only)
- `MASTER_SPEC.md`, `ORCHESTRATION.md` (immutable without Product Owner approval)
- `docs/orchestration/*` (Coordinator only; workers report via Swarm board)
- `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.base.json`
- `eslint.config.mjs`, `.prettierrc`, `.gitignore`
- `packages/content-schema/*` (frozen at Gate 2; edits require `[INTERFACE_CHANGE_REQUEST]`)
- `packages/site-config/*` (frozen at Gate 2; edits require `[INTERFACE_CHANGE_REQUEST]`)
- `packages/shared-utils/*` (frozen at Gate 2; edits require `[INTERFACE_CHANGE_REQUEST]`)
- `apps/media/package.json`, `apps/handbook/package.json` (Pagefind & sitemap wired in `T1-03`)
- `apps/media/astro.config.mjs` (trailing-slash + sitemap wired in `T1-03`)
- `apps/media/src/content.config.ts`, `apps/handbook/src/content.config.ts`

## 2. Step 3 Parallel Ownership (Post-Gate 2)
| Worker / Task | Allowed Write Paths | Strictly Forbidden Paths |
| :--- | :--- | :--- |
| `@design-system` (`T2-01`) | `packages/design-tokens/**`, `packages/ui/**` | `apps/**`, `packages/{content-schema,site-config,shared-utils}/**`, root configs |
| `@content-architecture` (`T5-01`) | `templates/**`, `scripts/generate-content-manifest.ts` (writes runtime output to `.cache/content-manifest.json`), `scripts/validate-content.ts`, `apps/media/src/content/**`, `apps/handbook/src/content/docs/**` (excluding `index.mdx`), `tests/fixtures/verification-seed/**` | `apps/handbook/src/content/docs/index.mdx`, `apps/media/src/{pages,layouts,components,styles,lib}/**`, `apps/handbook/src/{components,styles}/**`, `packages/**`, root configs |
| `@media` (`T3-01a`) | `apps/media/src/{pages,layouts,components/layout,styles}/**`, `apps/media/src/lib/content.ts`, `apps/media/src/assets/**` (excluding `pages/search/**`, `pages/rss.xml.ts`, `pages/llms.txt.ts`) | `apps/media/src/{pages/search/**,pages/rss.xml.ts,pages/llms.txt.ts,lib/seo.ts,components/seo/**,components/mdx/**,content/**}`, `apps/handbook/**`, `packages/**`, root configs |
| `@media` (`T3-01b`) | `apps/media/src/components/mdx/**` | `apps/media/src/{pages,layouts,content}/**`, `apps/handbook/**`, `packages/**`, root configs |
| `@handbook` (`T4-01`) | `apps/handbook/astro.config.mjs`, `apps/handbook/src/content/docs/index.mdx`, `apps/handbook/src/{components,styles,assets}/**` (excluding `components/CrossSiteSearchLink.astro`) | `apps/handbook/src/components/CrossSiteSearchLink.astro`, `apps/handbook/src/content/docs/*/**`, `apps/media/**`, `packages/**`, root configs |
| `@integrator` (`T3-INT`) | Serial merge of verified Step 3 branches onto integration branch | `MASTER_SPEC.md`, `ORCHESTRATION.md` |
| `@verifier` (`T3-02`) | **None (Read-Only Audit)** — posts verdict to Swarm board | All files |

## 3. Step 4 Parallel Ownership (Post-Gate 3)
| Worker / Task | Allowed Write Paths | Strictly Forbidden Paths |
| :--- | :--- | :--- |
| `@seo-search` (`T7-01`) | `apps/media/src/lib/seo.ts`, `apps/media/src/components/seo/**`, `apps/media/src/pages/{rss.xml.ts,llms.txt.ts,search/**}`, `apps/{media,handbook}/public/robots.txt`, `apps/handbook/src/components/CrossSiteSearchLink.astro`, `scripts/validate-links.ts` | `.github/**`, `.agents/**`, `apps/*/public/{_headers,_redirects}`, `docs/operations/**` |
| `@agent-infrastructure` (`T6-01`) | `AGENTS.md`, `.agents/rules/**`, `.agents/skills/**` | `apps/**`, `packages/**`, `.github/**` |
| `@devops` (`T7-02`) | `.github/**`, `apps/{media,handbook}/{wrangler.jsonc,public/_headers,public/_redirects}`, `scripts/{generate-csp-headers.ts,validate-publication.ts,audit-security.ts}` | `.agents/**`, `apps/*/src/**`, `apps/*/public/robots.txt`, `docs/operations/**` |
| `@integrator` (`T4-INT1`) | Serial merge of verified Wave 1 (`T6-01`, `T7-01`, `T7-02`) | `MASTER_SPEC.md`, `ORCHESTRATION.md` |
| `@qa` (`T8-01`) | `tests/unit/**`, `tests/e2e/**`, `scripts/generate-scale-fixtures.ts` | `tests/fixtures/verification-seed/**`, `apps/**`, `packages/**`, `.github/**` |
| `@documentation` (`T9-01`) | `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `docs/operations/**` | `apps/**`, `packages/**`, `tests/**`, `.github/**` |
| `@integrator` (`T4-INT2`) | Serial merge of verified Wave 2 (`T8-01`, `T9-01`) + full root suite | `MASTER_SPEC.md`, `ORCHESTRATION.md` |
| `@verifier` (`T9-02`) | **None (Read-Only Audit)** — posts Gate 5–6 audit to Swarm board | All files |

## 4. Runtime Port & Cache Isolation
- `apps/media` dev/preview port: `4321` (E2E preview: `4331`)
- `apps/handbook` dev/preview port: `4322` (E2E preview: `4332`)
- Generated manifest cache: `.cache/content-manifest.json` (gitignored root cache)
- Scale fixture scratch directory: `.tmp-scale-fixtures/` (strictly gitignored; deleted after benchmark)
