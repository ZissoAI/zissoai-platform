# ZissoAI Acceptance Criteria & Quality Gates (Phase 0)

- **Document Status**: Proposed (Awaiting Gate 0 Human Approval)
- **Last Updated**: 2026-12-06

---

## 1. Phase Gate Criteria (Gates 0 – 6)

### Gate 0: Architecture Approved
- [ ] `MASTER_SPEC.md` and `ORCHESTRATION.md` saved at project root.
- [ ] Local environment, official tech specs (Astro, Starlight, Tailwind v4, Cloudflare Workers Static Assets, Pagefind), and Antigravity capabilities/models verified with date (`2026-12-06`).
- [ ] All 6 Phase 0 design docs exist in `docs/architecture/`.
- [ ] Key technical decisions documented as ADRs (`ADR-0001` through `ADR-0006`) in `docs/decisions/`.
- [ ] DAG task graph (`docs/orchestration/task-graph.json`), ownership matrix, risk register, and blockers documented.
- [ ] Independent design review completed by `gemini-4-carbon-high` (`@verifier`) with CRITICAL/HIGH findings resolved.
- [ ] Human Product Owner approves Phase 1 start and resolves runtime prerequisites (Node.js/pnpm).

### Gate 1: Foundation Verified
- [ ] `pnpm install --frozen-lockfile` succeeds cleanly.
- [ ] `pnpm check` (TypeScript strict mode + `astro check`) passes with zero errors across all packages and both apps.
- [ ] `pnpm build:media` and `pnpm build:handbook` succeed **independently**.
- [ ] Root command set defined in `package.json` matches `MASTER_SPEC.md` Section 23.3.

### Gate 2: Interface Freeze
- [ ] `docs/orchestration/interface-contracts.md` freezes: shared component Props, Content Collection schemas, Design Token names (`--zisso-*`), package exports, IDs/URL rules, and publication status enums.
- [ ] `@verifier` (`gemini-4-carbon-high`) confirms contract completeness and zero circular dependencies.
- [ ] Worker Task Contracts prepared for Step 3 Swarm.

### Gate 3: Core Applications Verified
- [ ] Owned Media implements all 9 homepage sections, `/articles/`, `/articles/[slug]/`, hub views, `/topics/`, `/fields/`, `/projects/`, `/authors/`, `/about/`, `/404`, and policy pages (with `/search/` finalized in Gate 4 by `@seo-search`).
- [ ] Handbook implements Starlight landing page (`index.mdx`), non-empty sidebar hierarchy, custom frontmatter badge (`proposed`/`active`/etc.), last-updated vs `reviewedAt` display, and contributing guide.
- [ ] Shared brand identity and light/dark themes work consistently across both sites.
- [ ] Bidirectional Media ↔ Handbook linking works via build-time public Content Manifest (`.cache/content-manifest.json`), verified using the isolated verification fixture overlay (`CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed`) while standard production builds continue to emit zero unapproved drafts (`F-01`).
- [ ] Zero horizontal overflow across `390px`, `768px`, `1024px`, `1440px`, `1920px` (tables/code use internal scroll containers).
- [ ] Browser screenshots and console/network error checks verified by `@verifier`.

### Gate 4: Operational Infrastructure Verified
- [ ] SEO metadata (`title`, `description`, `canonical`, OGP, Twitter Card, JSON-LD, `sitemap.xml`, `robots.txt`, RSS, `llms.txt`, public `/content-manifest.json`) verified with zero fabricated fields and consistent trailing-slash URLs (`F-09`).
- [ ] Pagefind search tested on **static builds with the isolated verification fixture overlay** of both sites for all 10 required Japanese queries (`F-01`):
  `人工知能`, `AI実装`, `ローカルAI`, `エージェント`, `セキュリティ`, `ワークアウト`, `PWA`, `Astro`, `ハンドブック`, `品川マリンズ`.
- [ ] Draft sentinel leakage test (`pnpm validate:publication`) passes with **0 occurrences** across HTML, JS, JSON, XML, Pagefind query results, public Manifest, `llms.txt`, and source maps (plus verifies production builds never enable `CONTENT_FIXTURE_OVERLAY_DIR`).
- [ ] Automated build-time CSP SHA-256 inline-script hashing (`scripts/generate-csp-headers.ts`) produces zero CSP console errors in Playwright (`F-06`).
- [ ] Antigravity harness (`AGENTS.md`, `.agents/rules/*` with verified `trigger` frontmatter, all 16 canonical `.agents/skills/*/SKILL.md`) conforms to verified Antigravity limits (`<= 24 KB/rule`, no deprecated `.agents/workflows/`) (`F-05`).
- [ ] GitHub Actions CI workflows and Cloudflare `wrangler.jsonc` / `_headers` / `_redirects` validated.
- [ ] Unit tests (Vitest), E2E tests (Playwright), and automated accessibility checks (`axe-core`) pass.

### Gate 5: Independent Audit Passed
- [ ] `@verifier` (`gemini-4-carbon-high`) independently runs verification commands, inspects Git diffs, reviews browser screenshots, audits security/a11y/SEO/content boundaries, and checks `MASTER_SPEC.md` Sections 28–29.
- [ ] Zero unresolved `CRITICAL` or `HIGH` issues.

### Gate 6: Release Candidate
- [ ] Complete handoff report delivered: implemented features, deferred/unimplemented items, verified test evidence, screenshots, Lighthouse lab metrics (clearly distinguished from CrUX field data), security audit, deployment & rollback guide, and explicit list of human actions required for production launch.
- [ ] No unauthorized production deploy or DNS change performed.

---

## 2. Quantitative & Functional Acceptance Matrix

| Category | Requirement | Verification Method |
| :--- | :--- | :--- |
| **Build & Types** | Both apps build independently; zero TS/Astro/ESLint/Prettier errors | `pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm build` |
| **Responsive Layout** | No unintended horizontal overflow on `390px`, `768px`, `1024px`, `1440px`, `1920px`; stress-tested with long Japanese titles, long English words, wide tables, code blocks, images, ToC | Playwright viewport suite + visual screenshots |
| **Core Features** | Nav, mobile drawer, dark mode, pagination, topic/field hubs, full-text search, code copy, ToC, related articles/handbook, 404, RSS, Sitemap, canonical URLs | Playwright E2E + unit tests |
| **Draft Leakage** | Sentinel string in draft article & draft handbook doc absent from all production artifacts and Pagefind results | `pnpm validate:publication` |
| **Accessibility** | Target WCAG 2.2 AA: zero `axe-core` critical/serious violations + keyboard-only navigation, visible focus ring, Skip Link, light/dark contrast, `prefers-reduced-motion` | Playwright + `@axe-core/playwright` + manual keyboard audit (never claim 100% WCAG compliance from automated checks alone) |
| **Performance (Lab Targets)** | Lighthouse Performance >= 95, Accessibility = 100 target, Best Practices >= 95, SEO = 100 target; LCP <= 2.5s, CLS <= 0.1; minimal JS on article pages | Lighthouse CLI on local static server (clearly labeled as lab metrics; CWV pass requires 75th-percentile field data) |
| **Scalability** | Non-production fixture generator benchmarks 1,000 articles + 5,000 docs (build time, memory, Pagefind index size) | `scripts/generate-scale-fixtures.ts` isolated run |
| **Honesty & Governance** | Zero fabricated stats, zero fake forms, zero unverified social links, zero invented citations or author records | Independent Carbon audit |
