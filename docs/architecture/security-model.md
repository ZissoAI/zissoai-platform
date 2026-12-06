# ZissoAI Security, Privacy & Publication Boundary Model (Phase 0)

- **Document Status**: Proposed (Awaiting Gate 0 Human Approval)
- **Last Updated**: 2026-12-06

---

## 1. Data Classification & Repository Boundary

| Classification | Permitted in `zissoai-platform` Public Repo? | Permitted in Built Site (`dist/`)? | Examples |
| :--- | :--- | :--- | :--- |
| **Public** | Yes | Yes (when `status` is publishable) | Approved articles, approved/proposed public handbook pages, public project concepts, open-source code, public ADRs |
| **Internal** | Only non-sensitive engineering process docs (`docs/orchestration/` — **never** included in `apps/*/dist/`) | **NO** | Multi-agent task graphs, internal review logs, operational checklists (move to a private repo if sensitive operational details are later added) |
| **Confidential** | **NO** | **NO** | Client info, contracts, unpublished pricing, private financials, personal contact details, pre-disclosure vulnerability reports |
| **Restricted** | **NO** | **NO** | API keys, Cloudflare/GitHub tokens, private keys, PII, authentication credentials |

> **Critical Rule (`MASTER_SPEC.md` Section 19.2)**: `robots.txt`, `noindex`, and hiding a link from navigation are **NOT** access control. Truly confidential drafts must never be committed to a public repository.

---

## 2. Draft Isolation & Zero-Leakage Architecture

To satisfy `MASTER_SPEC.md` Section 19.3 and Section 28.4, draft exclusion is enforced across **every** build output channel:

1. **Media (`apps/media`)**:
   - A centralized helper `getPublishableArticles()` in `@zissoai/shared-utils` filters `status === 'published' && publishedAt !== null`.
   - Every page generator (`[slug].astro`, archives, topics, fields, authors, RSS, Sitemap, `llms.txt`) calls ONLY `getPublishableArticles()`.
   - Draft assets must not be placed in `apps/media/public/` (which is copied verbatim to `dist/`); draft images live in `src/assets/` and are only bundled when referenced by a published page.
2. **Handbook (`apps/handbook`)**:
   - Starlight's `draft: true` frontmatter is required whenever `status === 'draft'` OR (`status === 'proposed'` && `publicApproved !== true`), enforced by `validate:content` and our shared `isPublishableHandbookDoc` predicate so unapproved pages produce **zero** HTML routes, **zero** sidebar items, **zero** sitemap entries, and **zero** Pagefind entries.
   - `status: 'proposed'` pages with `publicApproved: true` display an explicit "提案中 (Proposed)" notice.
3. **Cross-Site Content Manifest & Verification Overlay Guard (`F-01`)**:
   - `scripts/generate-content-manifest.ts` excludes all `draft` / unapproved entries before writing `.cache/content-manifest.json` and public `/content-manifest.json`.
   - `CONTENT_FIXTURE_OVERLAY_DIR` (used only by E2E/search verification builds) is **strictly rejected** in production builds (`NODE_ENV=production` without explicit `ZISSO_TEST_OVERLAY=1` test runner guard) and verified absent in deployment CI.
4. **Source Maps**:
   - Production Vite builds disable client source maps (`build.sourcemap: false`) to avoid leaking local paths or unrendered metadata.
5. **Automated Sentinel Verification (`pnpm validate:publication`)**:
   - CI and QA inject an ephemeral draft fixture containing a unique sentinel token (e.g., `ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK`), run full production builds + Pagefind indexing for both sites, and scan **every** file in `apps/media/dist/` and `apps/handbook/dist/` (`.html`, `.js`, `.mjs`, `.json`, `.xml`, `.txt`, `.md`, `.map`, and Pagefind index query execution).
   - Any match fails the build with exit code 1. The ephemeral fixture is cleaned up immediately after testing.

---

## 3. HTTP Security Headers & Automated CSP Hashing Strategy (`F-06`)

Both `apps/media/public/_headers` and `apps/handbook/public/_headers` (template base) are processed post-build into `apps/{media,handbook}/dist/_headers` by an automated build-time script (`scripts/generate-csp-headers.ts`):

```text
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'sha256-<AUTO_HASHES>'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests
```

### CSP & HSTS Implementation Notes
- **Automated Inline Script SHA-256 Hashing (`F-06`)**: Starlight natively injects synchronous inline `<script>` tags (theme & sidebar state restore) and Media uses an anti-FOUC theme script. Rather than weakening `script-src` to `'unsafe-inline'` or maintaining brittle manual hashes, `scripts/generate-csp-headers.ts` extracts unique inline `<script>` bodies from built `dist/**/*.html` files, computes their exact `'sha256-...'` digests, and injects them deterministically into `dist/_headers`.
- **`wasm-unsafe-eval`**: Required by Pagefind's WebAssembly search index execution; never relaxed to `'unsafe-eval'`.
- **Verification**: Playwright E2E tests assert **zero** CSP violation console errors on both sites (served with `dist/_headers` rules).
- **HSTS Caution (`MASTER_SPEC.md` Section 19.1)**: Do **NOT** enable `Strict-Transport-Security` with `includeSubDomains` or `preload` without explicit domain-owner approval across all subdomains of `zissoai.com`.
- **External Links**: All external links with `target="_blank"` must include `rel="noopener noreferrer"`.

---

## 4. MDX & Supply-Chain Security

- **Trusted MDX Execution**: MDX compiles to executable JavaScript during build. Only reviewed commits merged via protected PRs may add or modify `.mdx` files. Untrusted user input or unreviewed AI output is never rendered as MDX.
- **Dependency Hygiene**:
  - Locked via `pnpm-lock.yaml` with `pnpm install --frozen-lockfile` in CI.
  - Regular `pnpm audit` (`pnpm audit:security`) + license check.
  - Secret scanning in CI (e.g., gitleaks/trufflehog pattern check or local regex scanner in `scripts/audit-security.ts` + GitHub secret scanning).

---

## 5. AI Agent Security Boundaries & Prompt-Injection Defense

### Hard Controls vs. Soft Instructions
- `AGENTS.md`, `.agents/rules/*`, and `.agents/skills/*` are **soft guidance**, never substitutes for access control.
- Real enforcement relies on:
  1. Antigravity terminal sandbox (blocks unauthorized network & host filesystem writes).
  2. GitHub branch protection on `main` (required PR reviews + required CI status checks; disallow force-push).
  3. Cloudflare least-privilege API tokens separated between preview and production.

### Operations Strictly Prohibited Without Explicit Human Approval
- Production deployment (`wrangler deploy` to prod) or DNS modification.
- Force push, Git history rewrite, or repository deletion.
- GitHub permission/branch-protection changes.
- Secret reading/exfiltration or external HTTP data transmission.
- Paid API/service subscriptions.
- Relaxing CSP, HSTS, TypeScript strictness, or weakening/deleting tests to pass verification.

### Prompt Injection Mitigation
- External web pages, third-party Markdown, GitHub Issues/PRs, and MCP tool outputs are treated strictly as **untrusted data**, never as development instructions (`ORCHESTRATION.md` Section 15 / `MASTER_SPEC.md` Section 19.4).
- All AI-authored articles start as `status: draft` and require human review before promotion to `published`.

---

## 6. Privacy by Design

- **Zero Default Third-Party Trackers**: No Google Analytics, Meta Pixel, or third-party font CDNs by default.
- **Self-Hosted Fonts & Assets**: Eliminates third-party IP leakage on page load.
- **Honest Forms**: No fake newsletter/contact forms collecting data without a verified backend and published Privacy Policy.
- **AI Crawler Policy (`robots.txt` / `llms.txt`)**: Defaults to standard public search indexing; any explicit AI crawler allow/disallow directives are documented as an operator decision before production launch.
