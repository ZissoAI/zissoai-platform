# ZissoAI Release Candidate Checklist (Gates 0 – 6)

- [x] **Gate 0: Architecture Approved** (Phase 0 docs + 6 ADRs + DAG + Carbon `@verifier` audit `[VERIFIED]` + Human approval `2026-12-06`)
- [x] **Gate 1: Foundation Verified** (Monorepo, `pnpm install --frozen-lockfile --offline`, `pnpm check`, independent `build:media` & `build:handbook`, Carbon `@verifier` `[VERIFIED]` board `#8`)
- [x] **Gate 2: Interface Freeze** (`interface-contracts.md` `FROZEN`, Step 3 Worker Task Contracts signed off by Carbon `@verifier` board `#8`)
- [x] **Gate 3: Core Applications Verified** (Media + Handbook + Design System + Content Manifest + bidirectional linking + 6 browser screenshots audited, Carbon `@verifier` `[VERIFIED]` board `#26`)
- [x] **Gate 4: Operational Infrastructure Verified** (Antigravity Harness 11 rules/16 skills, SEO/JSON-LD/RSS/llms.txt/sitemap, Pagefind 10 JA terms, auto SHA-256 CSP, Draft Sentinel 0-leakage across decompressed Pagefind fragments, CI 16 checks, 30/30 Vitest, 30/30 Playwright E2E + `axe-core` WCAG 2.2 AA, 1,000/5,000 scale benchmark, operational runbooks; Carbon `@verifier` `[VERIFIED]` board `#43`)
- [ ] **Gate 5: Independent Audit Passed** (Carbon `@verifier` full audit, 0 CRITICAL / 0 HIGH unresolved)
- [ ] **Gate 6: Release Candidate Handoff** (Full evidence package, unimplemented/deferred list, deploy & rollback runbook, human sign-off before any production deploy)
