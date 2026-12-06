---
trigger: glob
globs: "apps/*/src/content/**, scripts/generate-content-manifest.ts, scripts/validate-content.ts"
---

# Content Governance & Publication Boundary Rules (`ADR-0006`)

## Data Classification & Public Repository Rule

- Only **Public** content (`dataClassification: public`) may be stored in `apps/media/src/content/` and `apps/handbook/src/content/docs/`.
- Never commit `Confidential` or `Restricted` information (PII, credentials, contracts, client data, private business decisions) even as `status: draft`.
- `robots.txt`, `noindex`, and hiding navigation links are **NOT** access control.

## Publishability Contracts (`@zissoai/shared-utils`)

- **Media Articles**: Publishable ONLY when `status === 'published' && publishedAt !== null`. Both `draft` and `review` MUST be excluded from HTML, RSS, Sitemap, Pagefind, `llms.txt`, and `.cache/content-manifest.json`.
- **Handbook Docs**: Publishable ONLY when `draft !== true` AND (`status` is `active | deprecated | archived` OR (`status === 'proposed' && publicApproved === true`)).
  - Hard invariant: Whenever `!isPublishableHandbookDoc(doc)`, Starlight's `draft: true` MUST be set in frontmatter (`pnpm validate:content` fails otherwise).
- **Projects**: Publishable ONLY when `visibility === 'published'`. Keep honest `lifecycleStatus` (`concept` through `archived`); never misrepresent unbuilt concepts as production.

## Identifiers, Registries & Cross-References

- IDs/slugs must satisfy `ID_REGEX` (`^[a-z0-9-]+$`) and Handbook `docId` must satisfy `DOC_ID_REGEX` (`^[a-z0-9/-]+$`).
- Every `topics`, `fields`, `authors`, and `projectIds` entry must exist in its corresponding collection registry.
- Publishable content must have zero broken `handbookRefs`, `relatedArticles`, or `relatedDocuments` references.
- Bilingual content pairs MUST share `translationKey`. Never publish empty or untranslated stub pages.

## Verification Overlay Guard & Validation

- `CONTENT_FIXTURE_OVERLAY_DIR` is strictly forbidden unless `ZISSO_TEST_OVERLAY=1` is set for isolated QA/E2E tests. Production builds must never include overlay fixtures.
- After any content or script edit, run `pnpm generate:manifest`, `pnpm validate:content`, and `pnpm validate:publication`.
