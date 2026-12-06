---
trigger: glob
globs: "tests/**, scripts/validate-*.ts"
---

# Testing & Independent Verification Rules

## Evidence Before Completion (`MASTER_SPEC 20.5` / `ORCHESTRATION 12`)

- Never declare a task complete based on code inspection alone—execute the real verification commands and report exact outputs.
- **Strictly prohibited**: deleting tests, relaxing assertions, disabling lint/type rules, or mocking away real failures to make a check pass.

## Real Verification Suite (`package.json`)

- **Static & Type Safety**: `pnpm check`, `pnpm lint`, `pnpm format:check`
- **Unit Tests**: `pnpm test` (`vitest run` covering `packages/*` and pure script helpers)
- **Content & Publication**: `pnpm validate:content`, `pnpm validate:links`, `pnpm validate:publication`
- **Security**: `pnpm audit:security`
- **Browser, Search & Accessibility E2E**: `pnpm test:e2e` (`playwright test` + `@axe-core/playwright`)

## Isolated Verification Fixture Overlay (`ADR-0006`)

- Because repository editorial drafts start as `status: draft`, E2E, bidirectional-link, and 10-keyword Japanese Pagefind search tests run against `CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed` ONLY when `ZISSO_TEST_OVERLAY=1` is set.
- Never commit synthetic test fixtures into production content directories (`apps/media/src/content/` or `apps/handbook/src/content/docs/`).
- Always confirm standard builds (without overlay env vars) remain clean and emit zero draft sentinels (`ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK`).

## Browser & Responsive Coverage

- Verify both Media and Handbook across viewports `390px`, `768px`, `1024px`, `1440px`, and `1920px` in both light and dark modes.
- Assert zero console errors, zero uncaught page errors, zero CSP violations, and zero horizontal overflow.
- Classify audit findings strictly as `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, or `SUGGESTION`; resolve all `CRITICAL` and `HIGH` items before release and re-verify independently.
