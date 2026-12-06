# ZissoAI Release Candidate Checklist (Gates 0 – 6)

- [x] **Gate 0: Architecture Approved** (Phase 0 docs + 6 ADRs + DAG + Carbon `@verifier` audit `[VERIFIED]` + Human approval `2026-12-06`)
- [x] **Gate 1: Foundation Verified** (Monorepo, `pnpm install --frozen-lockfile --offline`, `pnpm check`, independent `build:media` & `build:handbook`, Carbon `@verifier` `[VERIFIED]` board `#8`)
- [x] **Gate 2: Interface Freeze** (`interface-contracts.md` `FROZEN`, Step 3 Worker Task Contracts signed off by Carbon `@verifier` board `#8`)
- [x] **Gate 3: Core Applications Verified** (Media + Handbook + Design System + Content Manifest + bidirectional linking + 6 browser screenshots audited, Carbon `@verifier` `[VERIFIED]` board `#26`)
- [ ] **Gate 4: Operational Infrastructure Verified** (SEO, Pagefind 10 JA terms, Draft Sentinel 0-leakage, Antigravity Harness, CI/CD, E2E + axe-core)
- [ ] **Gate 5: Independent Audit Passed** (Carbon `@verifier` full audit, 0 CRITICAL / 0 HIGH unresolved)
- [ ] **Gate 6: Release Candidate Handoff** (Full evidence package, unimplemented/deferred list, deploy & rollback runbook, human sign-off before any production deploy)
