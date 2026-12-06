# ZissoAI Information Architecture (Phase 0)

- **Document Status**: Proposed (Awaiting Gate 0 Human Approval)
- **Last Updated**: 2026-12-06

---

## 1. Dual-Site Conceptual Separation

| Dimension | ZissoAI Owned Media (`zissoai.com` — provisional) | ZissoAI Handbook (`handbook.zissoai.com` — provisional) |
| :--- | :--- | :--- |
| **Core Question** | *What was built, what changed, and why does it matter?* | *By what principles, standards, and procedures do we reproduce and govern it?* |
| **Primary Engine** | Astro (custom editorial layouts + Islands) | Astro Starlight (living documentation) |
| **Content Lifecycle** | `draft → review → published → archived` | `draft → proposed → active → deprecated → archived` |
| **Update Pattern** | Timestamped editorial pieces with `publishedAt`, `updatedAt`, and `correctionHistory` | Continuously revised living docs with Git-derived `lastUpdated` + explicit `reviewedAt` |
| **Duplication Rule** | Never duplicate operational standards; link to Handbook via `handbookRefs`. | Never duplicate narrative case studies; surface linked published articles via Content Manifest. |

---

## 2. Owned Media Information Architecture

### 2.1 Global Navigation
1. **Insights** (`/insights/`) — Technical essays & analysis (`insight`, `opinion`)
2. **Implementation** (`/implementation/`) — AI implementation case studies & tutorials (`case-study`, `tutorial`)
3. **Research** (`/research/`) — Papers, benchmarks & experiments (`research`, `experiment`)
4. **Projects** (`/projects/`) — ZissoAI product & R&D portfolio
5. **Interviews** (`/interviews/`) — Conversations with builders (`interview`)
6. **Handbook** (external link via `site-config` to `handbook.zissoai.com`) — Open Handbook
7. **About** (`/about/`) — Brand mission, 3-stage framework, governance links

Utility controls: Search button (`/search/`), Light/Dark theme toggle, Language selector (disabled/tooltipped gracefully when no `/en/` translation exists).

### 2.2 Homepage 9-Section Architecture (`/`)
1. **Hero**: Editorial typography-first statement of provisional brand message ("AIを知る時代から、AIを実装する時代へ。"), primary CTAs to Implementation, Handbook, and Projects. Zero decorative AI-slop graphics.
2. **Featured Stories**: 3–5 featured published articles (title, content type, summary, cover/fallback visual, `publishedAt`, auto-calculated reading time).
3. **AI Implementation**: Highlighted real-world AI builds emphasizing *problem solved* alongside technical stack.
4. **Latest Articles**: Recent published articles with category filter links + link to paginated `/articles/`.
5. **AI Implementation Framework**: Clear 3-tier visual breakdown (`Level 1: AI for Life`, `Level 2: AI for Society`, `Level 3: AI for Humanity`).
6. **ZissoAI Projects**: Project cards showing summary, problem solved, verified development status (`concept`/`prototype`/etc.), related topics, and linked articles.
7. **Open Handbook**: Editorial introduction ("私たちが何を作るかだけでなく、なぜ、どのように作るのかも公開する。") with direct links to top Handbook entry points.
8. **Newsletter / Community**: Honest roadmap/status block (no fake signup form or simulated submission success until a real backend exists).
9. **Footer**: Brand, main categories, projects, handbook, about, contact (provisional/placeholder marked cleanly), privacy, terms, editorial policy, corrections, GitHub/SNS slots (only verified URLs rendered; unconfirmed handles omitted).

### 2.3 Four Orthogonal Taxonomy Axes
To avoid tag sprawl, every article is classified along 4 separate, strongly-typed axes (each entry has `id`, `slug`, `labelJa`, `labelEn`, `descriptionJa`, `descriptionEn`):
1. **Content Type (`type`, single value, 10 types)**: `news`, `insight`, `case-study`, `tutorial`, `research`, `experiment`, `interview`, `opinion`, `review`, `announcement`.
2. **Technical Topics (`topics`, 1..5 values, 20 initial IDs)**: `ai-agents`, `llm`, `local-ai`, `ai-coding`, `agentic-engineering`, `mcp`, `ai-security`, `privacy`, `web-development`, `pwa`, `automation`, `xr-spatial-computing`, `robotics`, `ai-hardware`, `ai-education`, `generative-media`, `sports-ai`, `open-source`, `ai-research`, `ai-infrastructure`.
3. **Implementation Fields (`fields`, 1..3 values, 10 initial IDs)**: `personal`, `business`, `education`, `sports`, `healthcare`, `creative`, `community`, `government`, `science`, `society`.
4. **Implementation Level (`implementationLevel`, single value)**: `life` (`AI for Life`), `society` (`AI for Society`), `humanity` (`AI for Humanity`).

### 2.4 Canonical URL Rules & Empty-Page Prevention
- **Single Canonical Article URL**: Every article lives strictly at `/articles/[slug]/` (never duplicated under `/insights/[slug]/`).
- **Collection Boundary (`F-07`)**:
  - `articles` is the sole editorial long-form collection and accepts all 10 `ContentType` values (`news`, `insight`, `case-study`, `tutorial`, `research`, `experiment`, `interview`, `opinion`, `review`, `announcement`).
  - `announcements` collection is reserved strictly for short site-wide/operational banner notices (never duplicating full editorial articles).
  - Content types `news`, `review`, `opinion`, and `announcement` are surfaced under `/articles/` with content-type filters (while primary editorial hubs map to `/insights/`, `/implementation/`, `/research/`, `/interviews/`, `/tutorials/`, `/experiments/`).
- **Hub / Archive URLs**: `/articles/`, `/insights/`, `/implementation/`, `/research/`, `/interviews/`, `/tutorials/`, `/experiments/`, `/topics/`, `/topics/[slug]/`, `/fields/`, `/fields/[slug]/` (parent `/fields/` index ensures valid breadcrumb chains), `/projects/`, `/projects/[slug]/`, `/authors/[slug]/`.
- **Static / Policy URLs**: `/about/`, `/search/`, `/contact/`, `/privacy/`, `/terms/`, `/editorial-policy/`, `/corrections/`, `/404`.
- **Empty Category Guard**: Topic/field detail pages (`/topics/[slug]/`, `/fields/[slug]/`) are generated **only when at least 1 published article references them**; `/topics/` and `/fields/` list active taxonomies with counts so no thin/empty archive pages are published.
- **Multilingual Structure (`ja` default, `/en/` ready)**: Japanese is served at root `/`. English routes under `/en/...` are generated **only** for entries with `language: 'en'` and `status: 'published'`. `hreflang` and the language switcher link strictly to verified matching `translationKey` entries.

### 2.5 Initial Projects & Case Study Evidence Boundary
| Project ID | Name | Verified Status | Evidence Notes |
| :--- | :--- | :--- | :--- |
| `sports-ai` | Sports AI | `prototype` (or `concept` pending owner confirmation) | Local repo `/Users/naoki/.gemini/antigravity/scratch/workout-timer` verified (`github.com/ZissoAI/shinagawa-marines-workout`, pure HTML/CSS/JS PWA, 4 modes, `sw.js`, `_headers`, Playwright E2E; live prod hosted on **Cloudflare Pages** at `workout-timer.shinagawamarines.com`). Live deployment telemetry & dev costs remain **unmeasured/unverified**. **Brand/License Constraint (`F-10`)**: `workout-timer/NOTICE` separates Shinagawa Marines logo/brand trademark rights (`icons/marines-logo.png`) from MIT source code; Case Study 1 must **not** bundle Shinagawa Marines logos or trademarks without explicit owner authorization (`MASTER_SPEC.md` Section 25). |
| `aibou` | AIbou | `concept` | Concept only; no verified public repo or release. |
| `long2short` | Long2short | `concept` | Concept only; no verified public repo or release. |
| `orbit` | ORBIT - XR UI Database - | `concept` | Concept only; no verified public repo or release. |
| `community-academy` | ZissoAI Community / Academy | `concept` | Concept only; no active registration system. |

---

## 3. ZissoAI Handbook Information Architecture

### 3.1 Full 18-Section Directory Map (`apps/handbook/src/content/docs/`)
| # | Directory Slug | Section Title | Initial Priority Docs (Phase 5) |
| :--- | :--- | :--- | :--- |
| 00 | `getting-started/` | Getting Started | `welcome`, `handbook-first`, `contributing` |
| 01 | `company/` | Company | `mission`, `vision`, `values` |
| 02 | `ai-implementation/` | AI Implementation | `principles` (notes ZissoAI original framework, not an external standard) |
| 03 | `agentic-engineering/` | Agentic Engineering | `principles`, `human-ai-collaboration`, `agents-md`, `agent-skills` |
| 04 | `engineering/` | Engineering | `principles`, `technology-selection`, `web-development/pwa` |
| 05 | `product/` | Product | Deferred until authored (hidden from public sidebar) |
| 06 | `design/` | Design | Deferred until authored (hidden from public sidebar) |
| 07 | `research/` | Research | Deferred until authored (hidden from public sidebar) |
| 08 | `editorial/` | Editorial | `editorial-policy`, `case-study-guidelines`, `fact-checking` |
| 09 | `security-privacy/` | Security & Privacy | `security-principles`, `data-classification`, `privacy-by-design` |
| 10 | `operations/` | Operations | Deferred until authored (hidden from public sidebar) |
| 11 | `business/` | Business | Deferred until authored (hidden from public sidebar) |
| 12 | `community/` | Community | Deferred until authored (hidden from public sidebar) |
| 13 | `education/` | Education | Deferred until authored (hidden from public sidebar) |
| 14 | `social-implementation/` | Social Implementation | Deferred until authored (hidden from public sidebar) |
| 15 | `governance/` | Governance | Deferred until authored (hidden from public sidebar) |
| 16 | `decisions/` | Decisions | `index` (ADR index & template guide) |
| 17 | `changelog/` | Changelog | `index` (initial handbook changelog) |

**Empty Section Policy**: Sections 05–07 and 10–15 are reserved in the architecture map and directory conventions, but **not shown in the public Starlight sidebar** until they contain at least one non-draft page (`MASTER_SPEC.md` Section 10).

### 3.2 Handbook Frontmatter Extension (`docsSchema({ extend })`)
```ts
// Extends Starlight's standard docsSchema without colliding with Starlight fields
// Note: Starlight already provides `title`, `description`, `lastUpdated`, `draft`, `sidebar`, `pagefind`, etc.
const handbookExtension = z.object({
  docId: z.string().regex(/^[a-z0-9/-]+$/).optional(), // defaults to entry id
  status: z.enum(['draft', 'proposed', 'active', 'deprecated', 'archived']).default('draft'),
  publicApproved: z.boolean().default(false), // Required true for `proposed` to publish (MASTER_SPEC 11.3)
  owner: z.string().min(1),
  documentType: z.enum(['overview', 'principle', 'guideline', 'process', 'reference', 'decision', 'changelog']),
  reviewIntervalDays: z.number().int().positive().default(180),
  reviewedAt: z.coerce.date().nullable().default(null),
  relatedArticles: z.array(z.string()).default([]),
  relatedDocuments: z.array(z.string()).default([]),
  relatedProjects: z.array(z.string()).default([]),
  translationKey: z.string().optional(),
  dataClassification: z.literal('public').default('public'),
});
```
**Collision Avoidance & Stale-Doc Detection (`F-01`, `F-08`)**:
- Whenever `status === 'draft'` OR (`status === 'proposed'` && `publicApproved === false`), Starlight's `draft: true` MUST be set (enforced by `scripts/validate-content.ts`) so unapproved documents never enter production builds or sidebars.
- `scripts/validate-content.ts` (and the `audit-stale-docs` skill) evaluates `reviewedAt` + `reviewIntervalDays` against the current date and reports overdue documents for human review.

---

## 4. Bidirectional Content Manifest Design & Public Export Scope (`F-02`, `F-08`)

`scripts/generate-content-manifest.ts` outputs `.cache/content-manifest.json` (gitignored root cache path, regenerated deterministically before build and read via `@zissoai/shared-utils` — avoiding write conflicts inside `packages/`):

```json
{
  "generatedAt": "2026-12-06T00:00:00.000Z",
  "articles": [
    {
      "id": "case-workout-timer",
      "slug": "badminton-workout-timer",
      "url": "/articles/badminton-workout-timer/",
      "title": "...",
      "description": "...",
      "type": "case-study",
      "topics": ["ai-coding", "web-development", "pwa", "sports-ai"],
      "fields": ["sports", "community"],
      "implementationLevel": "society",
      "language": "ja",
      "publishedAt": "2026-...",
      "projectIds": ["sports-ai"],
      "handbookRefs": ["engineering/web-development/pwa"]
    }
  ],
  "handbookDocs": [
    {
      "id": "engineering/web-development/pwa",
      "url": "/engineering/web-development/pwa/",
      "title": "...",
      "description": "...",
      "status": "proposed",
      "documentType": "guideline",
      "language": "ja",
      "relatedArticles": ["case-workout-timer"],
      "relatedDocuments": []
    }
  ],
  "projects": []
}
```

- **Strict Public-Only Rule**: Any item with `status: 'draft'` (or media `status !== 'published'`, or handbook `status === 'proposed' && !publicApproved`) is **never** written into `.cache/content-manifest.json`.
- **Public Export Scope (`F-08`)**:
  - `apps/media/dist/` emits public `/content-manifest.json` (copied from the public-only `.cache/content-manifest.json`) and `/llms.txt` (generated strictly from publishable entries); both are scanned by `pnpm validate:publication`.
  - Per-page static `.md` mirrors are **deferred** to post-RC unless explicitly requested by the Product Owner (documented in Roadmap).
- **Bidirectional Resolution**: Even if only the article declares `handbookRefs: ['engineering/web-development/pwa']`, the manifest helper resolves backlinks so the Handbook PWA page automatically displays the linked published Case Study.
- **Broken Reference Check**: `validate:content` fails CI if any published content references a non-existent ID (or if a published article references an unpublished draft doc).
