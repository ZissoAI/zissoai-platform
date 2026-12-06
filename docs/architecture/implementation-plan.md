# ZissoAI Implementation Plan (Phase 0 – Phase 9 / Gates 0 – 6)

- **Document Status**: Proposed (Awaiting Gate 0 Human Approval)
- **Last Updated**: 2026-12-06

---

## 1. Reconciliation of MASTER_SPEC Phases (0–9) & ORCHESTRATION Steps (1–5) / Gates (0–6)

`MASTER_SPEC.md` Section 27 defines 10 technical phases (Phase 0–9), whereas `ORCHESTRATION.md` defines 5 execution steps (Step 1–5) and 7 quality gates (Gate 0–6). To eliminate ambiguity, this project binds them as follows:

| Orchestration Step | Covered Technical Phases | Quality Gate | Execution Mode | Primary Agents & Verified Models |
| :--- | :--- | :--- | :--- | :--- |
| **Step 1: 全体設計** | **Phase 0**: Research & Architecture | **Gate 0**: Architecture Approved | Serial + Independent Carbon Design Review | Coordinator + `@verifier` (`gemini-4-carbon-high`) |
| **Step 2: 共通基盤** | **Phase 1**: Monorepo Foundation & Contracts | **Gate 1**: Foundation Verified<br>**Gate 2**: Interface Freeze | **Strictly Serial** (shared config & lockfiles) | `@foundation` (`gemini-4-neon-high`), `@architect`/`@verifier` (`gemini-4-carbon-high`) |
| **Step 3: メイン開発 Swarm** | **Phase 2**: Design & UI Components<br>**Phase 3**: Owned Media Core<br>**Phase 4**: Starlight Handbook Core<br>**Phase 5**: Content Platform & Manifest | **Gate 3**: Core Applications Verified | **Controlled Parallel** (max 4 impl workers + verifier + coordinator) | `@design-system`, `@media`, `@handbook`, `@content-architecture` (`gemini-4-neon-high`); `@verifier` (`gemini-4-carbon-high`) |
| **Step 4: 運営基盤 Swarm** | **Phase 6**: AI Agent Harness<br>**Phase 7**: SEO, Search, Security & CI/CD | **Gate 4**: Operational Infrastructure Verified | **Controlled Parallel** (independent tracks, serialized root CI/package merges) | `@seo-search`, `@agent-infrastructure`, `@devops`, `@qa` (`gemini-4-neon-high`); `@documentation` (`gemini-4-neon-medium`); `@verifier` (`gemini-4-carbon-high`) |
| **Step 5: 独立監査と引き継ぎ** | **Phase 8**: Full Quality Verification<br>**Phase 9**: Delivery & Operational Handoff | **Gate 5**: Independent Audit Passed<br>**Gate 6**: Release Candidate | Independent Audit & Fix Loop → Human Approval | `@verifier` (`gemini-4-carbon-high`), `@qa` (`gemini-4-neon-high`), `@documentation` (`gemini-4-neon-medium`) |

---

## 2. Scope Boundary: Initial Build vs. Future Extensions

To prevent over-engineering (`MASTER_SPEC.md` Section 30):

### In Scope for Initial Release Candidate (Phases 0–9)
- 2 independent Astro static sites: `apps/media` and `apps/handbook`.
- 5 shared workspace packages (`site-config`, `design-tokens`, `ui`, `content-schema`, `shared-utils`).
- Core editorial & handbook layouts, responsive design (`390px`–`1920px`), light/dark themes, WCAG 2.2 AA baseline.
- Typed Content Collections (Astro Content Layer API) + build-time public Content Manifest + bidirectional linking.
- Draft exclusion enforced at build time and verified by automated sentinel leakage tests.
- Pagefind full-text search on both sites (with verified Japanese 10-keyword test) + cross-site search handoff link.
- Multi-language-ready URL & schema structure (`ja` default, `/en/` ready without generating empty English pages).
- Initial content **as `draft`** (Media) and **`draft` or `proposed` (`publicApproved: false`)** (Handbook) pending human editorial review — zero fabricated facts, zero fake newsletter forms, zero fake social handles. E2E, bidirectional link, visual viewport, and Japanese Pagefind search verification run against an isolated synthetic verification fixture overlay (`CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed`) that is strictly forbidden in production builds (`F-01`).
- Antigravity harness: `AGENTS.md`, `.agents/rules/*`, `.agents/skills/*` (migrated from legacy workflows per `ADR-0005`), authoring templates.
- GitHub Actions CI + Cloudflare Workers Static Assets (`wrangler.jsonc`, `_headers`, `_redirects`) configuration & rollback runbook (no unauthorized production deploy).
- Scale fixture generator script (isolated, non-production) to measure build performance.

### Explicitly Deferred to Future Iterations (Post-RC / Post-Approval)
- Subdomain apps (`lab`, `community`, `academy`, `orbit`, `aibou`, `long2short`, `status`).
- Live third-party newsletter / community backend integrations (UI shows honest "Coming Soon / Roadmap" placeholder, never a fake signup form).
- Unified cross-origin Global Search index merge (architecture documents CORS/index strategy; initial release uses independent Pagefind + cross-link).
- Optional React / GSAP / Three.js / Mermaid visualizations (introduced only where a specific article or feature justifies the bundle cost).
- Analytics script activation (configurable hook point only; disabled until operator selects a privacy-respecting provider and approves consent policy).
- Actual DNS cutover, Cloudflare production deployment, and GitHub branch protection configuration (requires human operator action & credentials).

---

## 3. Serial vs. Parallel Execution Matrix

### Strictly Serial Tasks
1. Phase 0 architecture approval (Gate 0).
2. Phase 1 Monorepo bootstrap, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `packages/content-schema`, `packages/site-config`, `packages/design-tokens` baseline, and Interface Freeze (Gates 1–2).
3. Any `INTERFACE_CHANGE_REQUEST` modifying shared types, schemas, token names, or root dependencies.
4. Integration merges onto the main integration branch + full root verification suite.
5. Independent Carbon verification gates (Gates 0, 2, 3, 4, 5).

### Parallelizable Tasks (Post-Gate 2)
- **Step 3 Swarm (up to 4 implementation workers in isolated `share` workspaces, followed by serial `@integrator` `T3-INT` before `@verifier` `T3-02`)**:
  - `@design-system` (`T2-01`): `packages/design-tokens/*`, `packages/ui/*` refinements (non-breaking).
  - `@content-architecture` (`T5-01`): `templates/*`, `scripts/generate-content-manifest.ts` (full implementation), `scripts/validate-content.ts`, `apps/*/src/content/*` initial drafts (excluding `apps/handbook/src/content/docs/index.mdx`), and `tests/fixtures/verification-seed/`.
  - `@media` (`T3-01a` core pages/layouts, `T3-01b` 24 typed MDX components): `apps/media/src/{pages,layouts,components,styles,lib}/` (excluding `/search/`, `seo.ts`, `components/seo/` owned by Step 4 `@seo-search`).
  - `@handbook` (`T4-01`): `apps/handbook/astro.config.mjs`, `apps/handbook/src/content/docs/index.mdx` (landing entry), `apps/handbook/src/{components,styles}/`.
- **Step 4 Swarm (Wave 1 → serial `@integrator` `T4-INT1` → Wave 2 → serial `@integrator` `T4-INT2`)**:
  - Wave 1: `@seo-search` (`T7-01`), `@agent-infrastructure` (`T6-01`), `@devops` (`T7-02`).
  - Wave 2: `@qa` (`T8-01`), `@documentation` (`T9-01`, `gemini-4-neon-medium`).

---

## 4. Phase-by-Phase Verification Methods

| Phase / Gate | Automated Verification | Human / Independent Carbon Verification | Required Evidence |
| :--- | :--- | :--- | :--- |
| **Phase 0 / Gate 0** | Markdown/JSON structure sanity check | `@verifier` (`gemini-4-carbon-high`) reviews all Phase 0 docs & ADRs for contradictions/over-engineering; Human approves Phase 1 start | `docs/orchestration/verification-report.md` (Phase 0 section) |
| **Phase 1 / Gates 1–2** | `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm build:media`, `pnpm build:handbook` | `@verifier` audits shared contracts & approves Interface Freeze | Build logs, `docs/orchestration/interface-contracts.md` |
| **Phases 2–5 / Gate 3** | `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm validate:content`, `pnpm validate:links`, `pnpm build`, Playwright basic routes | Browser visual inspection across 5 viewports & light/dark modes; `@verifier` inspects diffs & screenshots | Screenshots in artifact dir, test logs, Carbon review |
| **Phases 6–7 / Gate 4** | `pnpm validate:publication` (draft sentinel test), Pagefind 10-keyword Japanese search test on built `dist/`, `pnpm audit:security`, `pnpm test:e2e` (incl. axe-core) | `@verifier` checks CSP, draft isolation, AI harness compliance (`AGENTS.md`/Rules/Skills), CI workflow validity | Sentinel scan output, Japanese search test log, a11y report |
| **Phases 8–9 / Gates 5–6** | Full root command suite (`check`, `lint`, `format:check`, `test`, `validate:*`, `build`, `test:e2e`), Lighthouse run on local static preview, scale fixture benchmark | Full adversarial audit by `@verifier` (`gemini-4-carbon-high`) against `MASTER_SPEC.md` Section 28 & 29; zero unresolved CRITICAL/HIGH | Complete Verification Report, Screenshots, Release Checklist, Operator Handoff Guide |

---

## 5. Immediate Pre-Phase 1 Prerequisites (Blockers to Resolve with Human)

1. **Runtime Availability**: Node.js LTS (`>= 22.23.4`) and `pnpm` are currently unavailable in the sandbox shell environment. Phase 1 cannot execute package installation or Astro builds until Node.js & pnpm are installed or exposed.
2. **Workspace Setting**: Set `/Users/naoki/.gemini/antigravity/scratch/zissoai-platform` as the active Antigravity workspace.
3. **Coordinator Model Alignment**: The current conversation is running on `Gemini 4 Neon (High)`. Confirm whether to continue coordinating from this session while delegating Chief Architect/Verifier reviews to `gemini-4-carbon-high` Swarm workers, or switch the coordinator model to `gemini-4-carbon-high` (via `swarm(action="model")` or UI model selector) for Step 2+.
4. **Gate 0 Approval**: Confirm approval of the Phase 0 architecture, provisional domains/brand copy, and `ADR-0001` through `ADR-0006`.
