# Step 3 Swarm Worker Task Contracts (Prepared for Post-Gate 2 Execution)

- **Status**: **`READY`** (Gate 2 Interface Freeze declared `[VERIFIED]` by `@verifier` `gemini-4-carbon-high` on board `#8`, `2026-12-06`).
- **Parallelism Limit**: Max 4 concurrent implementation workers (`ORCHESTRATION.md` Section 10).
- **Isolation Mode**: All Step 3 implementation workers run in isolated `swarm(workspace="share")` working copies and merge serially via `@integrator` (`T3-INT`).
- **Share Workspace Bootstrap (`S-03`)**: Each `workspace: "share"` worker MUST run `pnpm install --frozen-lockfile --offline` first inside its working copy (~1.3s from `/tmp/zissoai-pnpm-store/v11`, zero network needed) before running `pnpm check` / `pnpm build`.

---

## Contract 1: `T2-01` (`@design-system`)
```text
TASK ID: T2-01
ROLE: @design-system (Design System Engineer)
MODEL: gemini-4-neon-high
REASONING LEVEL: High
OBJECTIVE: Complete shared ZissoAI design tokens and pure Astro UI primitives (SiteHeader, MobileNavDrawer, SiteFooter, ArticleCard, ProjectCard, Breadcrumbs, Pagination, CrossSiteBanner) strictly adhering to frozen tokens & Props.
CONTEXT: Phase 1 Foundation is verified; packages/ui and packages/design-tokens are zero-build workspace packages.
REFERENCE DOCUMENTS: MASTER_SPEC.md (Sec 13, 17), docs/architecture/design-system.md, docs/orchestration/interface-contracts.md, docs/orchestration/file-ownership.md
DEPENDENCIES: T1-04 (Gate 2 Interface Freeze)
ALLOWED PATHS: packages/design-tokens/**, packages/ui/**
FORBIDDEN PATHS: apps/**, packages/{content-schema,site-config,shared-utils}/**, package.json, pnpm-lock.yaml
DELIVERABLES: Refined CSS tokens (light/dark AA verified, prefers-reduced-motion), shared pure Astro UI components exported from packages/ui/package.json (non-breaking additions to frozen exports).
ACCEPTANCE CRITERIA:
- Zero React runtime added to packages/ui
- All new/updated components have strict TypeScript Props and accessible semantics (SkipLink, keyboard focus rings, aria labels)
- pnpm check, pnpm lint, pnpm format:check, pnpm build pass
VERIFICATION COMMANDS: pnpm check && pnpm lint && pnpm format:check && pnpm build
STOP CONDITIONS: Escalate via [INTERFACE_CHANGE_REQUEST] if any frozen prop or token name must change; escalate via [BLOCKED] after 2 failed attempts on the same error.
REPORT FORMAT: Swarm Completion Protocol ([READY_FOR_REVIEW] with Task ID, Commit ID, Changed Files, Commands/Results, Evidence).
```

---

## Contract 2: `T5-01` (`@content-architecture`)
```text
TASK ID: T5-01
ROLE: @content-architecture (Content Architect)
MODEL: gemini-4-neon-high
REASONING LEVEL: High
OBJECTIVE: Implement authoring templates, full public-only Content Manifest generator (.cache/content-manifest.json), content/staleness validator, initial draft articles & priority handbook docs, and the isolated verification fixture overlay (tests/fixtures/verification-seed).
CONTEXT: All initial editorial articles remain status: draft; unapproved handbook docs remain draft/publicApproved: false; QA builds use CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed (strictly forbidden in prod).
REFERENCE DOCUMENTS: MASTER_SPEC.md (Sec 5-12, 25), docs/architecture/information-architecture.md, docs/decisions/ADR-0004, ADR-0006, docs/orchestration/interface-contracts.md
DEPENDENCIES: T1-04 (Gate 2 Interface Freeze)
ALLOWED PATHS: templates/**, scripts/generate-content-manifest.ts, scripts/validate-content.ts, apps/media/src/content/**, apps/handbook/src/content/docs/** (EXCLUDING apps/handbook/src/content/docs/index.mdx), tests/fixtures/verification-seed/**
FORBIDDEN PATHS: apps/handbook/src/content/docs/index.mdx, apps/media/src/{pages,layouts,components,styles,lib}/**, apps/handbook/src/{components,styles}/**, packages/**, package.json, pnpm-lock.yaml
DELIVERABLES:
- templates/{article,case-study,handbook-doc,project,adr}.md (Case Study has all 23 standard sections)
- Full scripts/generate-content-manifest.ts outputting .cache/content-manifest.json (supporting ZISSO_TEST_OVERLAY=1 + CONTENT_FIXTURE_OVERLAY_DIR)
- Full scripts/validate-content.ts validating schemas, draft/publicApproved sync, bidirectional ref integrity, and reviewedAt staleness
- Initial taxonomy JSONs (20 topics, 10 fields, editorial author), 5 project entries (verified honest statuses, no Shinagawa Marines logo assets), initial draft articles (including workout-timer Case Study draft with measured/unmeasured clarity), and priority Handbook docs (honest status/publicApproved)
- tests/fixtures/verification-seed/ covering all 10 required Japanese Pagefind keywords + bidirectional Media<->Handbook links + long-title/table/code stress cases
ACCEPTANCE CRITERIA:
- pnpm validate:content passes with 0 errors
- Standard production build emits 0 unapproved drafts; overlay build emits synthetic published entries cleanly
- Zero fabricated citations, metrics, social links, or Shinagawa Marines logos
VERIFICATION COMMANDS: pnpm validate:content && pnpm check && pnpm lint && pnpm build
STOP CONDITIONS: Escalate via [INTERFACE_CHANGE_REQUEST] if schema changes are needed; stop after 2 failed retries.
REPORT FORMAT: Swarm Completion Protocol ([READY_FOR_REVIEW]).
```

---

## Contract 3: `T3-01a` (`@media` — Core Pages & Layouts)
```text
TASK ID: T3-01a
ROLE: @media (Media Engineer — Core Pages & Layouts)
MODEL: gemini-4-neon-high
REASONING LEVEL: High
OBJECTIVE: Build ZissoAI Owned Media layouts, navigation, dark-mode toggle script, 9-section homepage, /articles/ paginated archive, /articles/[slug]/ detail page (with ToC, reading time, AI disclosure, related handbook/articles/projects), hubs (/insights/, /implementation/, /research/, /interviews/, /tutorials/, /experiments/), /topics/, /fields/, /projects/, /authors/, /about/, /contact/, /privacy/, /terms/, /editorial-policy/, /corrections/, and /404.
CONTEXT: Uses frozen @zissoai/ui, @zissoai/site-config, @zissoai/shared-utils, and <SeoHead /> slot. Never duplicates articles under category URLs; never generates empty topic/field detail pages; never fakes newsletter/contact forms.
REFERENCE DOCUMENTS: MASTER_SPEC.md (Sec 4-8, 12-13, 17-18), docs/architecture/information-architecture.md, docs/architecture/design-system.md, docs/orchestration/interface-contracts.md
DEPENDENCIES: T1-04, T2-01
ALLOWED PATHS: apps/media/src/{pages,layouts,components/layout,styles}/**, apps/media/src/lib/content.ts, apps/media/src/assets/** (EXCLUDING pages/search/**, pages/rss.xml.ts, pages/llms.txt.ts)
FORBIDDEN PATHS: apps/media/src/{pages/search/**,pages/rss.xml.ts,pages/llms.txt.ts,lib/seo.ts,components/seo/**,components/mdx/**,content/**}, apps/handbook/**, packages/**, package.json
DELIVERABLES: Complete Owned Media routes & layouts supporting both empty-prod state gracefully and populated verification-seed overlay state.
ACCEPTANCE CRITERIA:
- All 9 homepage sections rendered cleanly without AI-slop aesthetics
- Canonical /articles/[slug]/ layout with desktop ToC sidebar and zero horizontal overflow at 390px
- Dark/light theme toggle works cleanly without layout shift
- pnpm check && pnpm lint && pnpm build:media succeed
VERIFICATION COMMANDS: pnpm check && pnpm lint && pnpm build:media
STOP CONDITIONS: Escalate via [INTERFACE_CHANGE_REQUEST] for shared package updates; stop after 2 failed retries.
REPORT FORMAT: Swarm Completion Protocol ([READY_FOR_REVIEW]).
```

---

## Contract 4: `T3-01b` (`@media` — 24 Typed MDX Editorial Components)
```text
TASK ID: T3-01b
ROLE: @media (Media Engineer — MDX Editorial Components)
MODEL: gemini-4-neon-high
REASONING LEVEL: High
OBJECTIVE: Implement all 24 reusable typed MDX components specified in MASTER_SPEC.md Section 6.4 under apps/media/src/components/mdx/.
CONTEXT: Pure Astro components with strict TypeScript Props, accessible HTML, light/dark parity, and mobile 390px overflow protection (internal scroll for ComparisonTable / CodeExample).
REFERENCE DOCUMENTS: MASTER_SPEC.md (Sec 6.4, 7, 13, 17), docs/architecture/design-system.md, docs/orchestration/interface-contracts.md
DEPENDENCIES: T1-04, T2-01
ALLOWED PATHS: apps/media/src/components/mdx/**
FORBIDDEN PATHS: apps/media/src/{pages,layouts,content}/**, apps/handbook/**, packages/**, package.json
DELIVERABLES: All 24 components (KeyTakeaways, Callout, Note, Warning, EvidenceBox, ComparisonTable, MetricCard, StatGrid, Timeline, ProcessFlow, BeforeAfter, ArchitectureDiagram, TechStack, CodeExample, ProjectCard, SourceLink, RelatedHandbook, RelatedArticle, Quote, ExperimentResult, CorrectionNotice, AIUsageDisclosure, LimitationBox, VideoEmbed) + barrel export index.
ACCEPTANCE CRITERIA:
- MetricCard enforces explicit measurementType ('measured' | 'estimated' | 'unmeasured')
- VideoEmbed uses privacy-preserving click-to-load facade (zero auto-tracking iframe)
- pnpm check && pnpm lint && pnpm format:check pass
VERIFICATION COMMANDS: pnpm check && pnpm lint && pnpm format:check
STOP CONDITIONS: Stop after 2 failed retries and report [BLOCKED].
REPORT FORMAT: Swarm Completion Protocol ([READY_FOR_REVIEW]).
```

---

## Contract 5: `T4-01` (`@handbook`)
```text
TASK ID: T4-01
ROLE: @handbook (Handbook Engineer)
MODEL: gemini-4-neon-high
REASONING LEVEL: High
OBJECTIVE: Build ZissoAI Handbook Starlight configuration, organizational landing page (index.mdx), clean non-empty sidebar navigation, document metadata header (status badge for proposed/active/deprecated/archived, owner, lastUpdated vs reviewedAt), and bidirectional Related Media Articles section driven by .cache/content-manifest.json.
CONTEXT: Preserve Starlight native accessibility, search, dark mode, code copy, and Popover mobile menu. Hide empty sections from public sidebar.
REFERENCE DOCUMENTS: MASTER_SPEC.md (Sec 9-12, 13, 17), docs/architecture/information-architecture.md, docs/architecture/design-system.md, docs/orchestration/interface-contracts.md
DEPENDENCIES: T1-04, T2-01
ALLOWED PATHS: apps/handbook/astro.config.mjs, apps/handbook/src/content/docs/index.mdx, apps/handbook/src/{components,styles,assets}/** (EXCLUDING apps/handbook/src/components/CrossSiteSearchLink.astro)
FORBIDDEN PATHS: apps/handbook/src/components/CrossSiteSearchLink.astro, apps/handbook/src/content/docs/*/**, apps/media/**, packages/**, package.json
DELIVERABLES: Starlight config, landing page components + index.mdx, DocumentMetaBanner, RelatedMediaArticles component, and Starlight+Tailwind v4 custom.css.
ACCEPTANCE CRITERIA:
- Native Starlight features preserved; empty sections absent from public sidebar
- Displays explicit "提案中 (Proposed)" banner for approved proposed docs and distinguishes Git lastUpdated from reviewedAt
- pnpm check && pnpm lint && pnpm build:handbook succeed
VERIFICATION COMMANDS: pnpm check && pnpm lint && pnpm build:handbook
STOP CONDITIONS: Escalate via [INTERFACE_CHANGE_REQUEST] for shared token/contract changes; stop after 2 failed retries.
REPORT FORMAT: Swarm Completion Protocol ([READY_FOR_REVIEW]).
```

---

## Contract 6: `T3-INT` (`@integrator`) & `T3-02` (`@verifier`)
- **`T3-INT` (`@integrator`, `gemini-4-neon-high`, serial)**: Merge verified branches in order (`T2-01` → `T5-01` → `T3-01a` → `T3-01b` → `T4-01`), verify zero ownership violations, and run `pnpm check && pnpm lint && pnpm format:check && pnpm test && pnpm validate:content && pnpm build` (both standard and `ZISSO_TEST_OVERLAY=1 CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed`).
- **`T3-02` (`@verifier`, `gemini-4-carbon-high`, read-only)**: Independently execute commands, inspect Git diffs, verify browser rendering & screenshots across 5 viewports (`390/768/1024/1440/1920`) in light & dark modes, confirm zero draft leakage in standard builds, and issue Gate 3 verdict (`[VERIFIED]` or `[CHANGES_REQUESTED]`).
