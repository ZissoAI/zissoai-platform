# ZissoAI Agent Registry & Verified Model Routing

- **Verification Source**: Antigravity native `swarm(action="models", all=true)`
- **Verification Date**: 2026-12-06T22:12:55+09:00

## 1. Verified Official Model IDs (Carbon & Neon Policy)
| Prompt Provisional Label | Official Verified Model ID | Display Name | Verified Quota (2026-12-06) | Policy Role |
| :--- | :--- | :--- | :--- | :--- |
| Gemini 4 Carbon High | `gemini-4-carbon-high` | `Gemini 4 Carbon (High)` | 100% | Chief Architect, Coordinator, Independent Verifier, Security/Arch Audit |
| Gemini 4 Carbon Medium | `gemini-4-carbon-medium` | `Gemini 4 Carbon (Medium)` | 100% | Reserved (not planned unless needed) |
| Gemini 4 Neon High | `gemini-4-neon-high` | `Gemini 4 Neon (High)` | 100% | Core implementation (Astro, Starlight, TS, UI, SEO, CI, QA) |
| Gemini 4 Neon Medium | `gemini-4-neon-medium` | `Gemini 4 Neon (Medium)` | 100% | Documentation, runbooks, routine templates/formatting |
| Gemini 4 Neon Extra | `gemini-4-neon-xhigh` | `Gemini 4 Neon (XHigh)` | 100% | Escalation only: hard cross-package type/dependency bugs after 2 Neon High failures |

> **Discrepancy Resolved**: The prompt used provisional label `"Extra"`; the verified official reasoning suffix in Antigravity is `xhigh` (`gemini-4-neon-xhigh`, display name `Gemini 4 Neon (XHigh)`). Pricing and subscription plan tiers are **not exposed** by `swarm(action="models")` and are recorded as unverified from local tooling.
> **Strict Policy**: Do not silently substitute non-Carbon/non-Neon models (e.g., Claude or Hydrogen) without explicit user approval.

## 2. Swarm Roster Plan (On-Demand Activation)
| Roster Name | Official Model ID | Workspace Mode | Active Phases | Exclusive Focus |
| :--- | :--- | :--- | :--- | :--- |
| `coordinator` | `gemini-4-carbon-high` *(currently `gemini-4-neon-high` in Phase 0 session — confirm switch before Step 2)* | `inherit` | All | Orchestration, DAG, Interface Freeze, Integration decisions |
| `verifier` | `gemini-4-carbon-high` | `inherit` (read-only audit) | Gates 0, 2, 3, 4, 5 | Independent code/spec/security/visual verification |
| `foundation` | `gemini-4-neon-high` | `inherit` (serial) | Step 2 (Phase 1) | Monorepo, root configs, shared packages, initial scaffolds |
| `design-system` | `gemini-4-neon-high` | `share` | Step 3 (Phase 2) | `packages/design-tokens/`, `packages/ui/` |
| `media` | `gemini-4-neon-high` | `share` | Step 3 (Phase 3) | `apps/media/src/{pages,layouts,components,styles,lib}/` |
| `handbook` | `gemini-4-neon-high` | `share` | Step 3 (Phase 4) | `apps/handbook/{astro.config.mjs,src/components,src/styles}` |
| `content-architecture` | `gemini-4-neon-high` | `share` | Step 3 (Phase 5) | `templates/`, `apps/*/src/content/`, manifest/content validator |
| `seo-search` | `gemini-4-neon-high` | `share` | Step 4 (Phase 7) | SEO, JSON-LD, RSS, Sitemap, `llms.txt`, Pagefind Japanese |
| `agent-infrastructure` | `gemini-4-neon-high` | `share` | Step 4 (Phase 6) | `AGENTS.md`, `.agents/rules/`, `.agents/skills/` |
| `devops` | `gemini-4-neon-high` | `share` | Step 4 (Phase 7) | `.github/workflows/`, `wrangler.jsonc`, `_headers`, `_redirects`, publication scanner |
| `qa` | `gemini-4-neon-high` | `share` | Step 4–5 (Phase 8) | `tests/unit/`, `tests/e2e/`, axe-core, scale fixtures |
| `documentation` | `gemini-4-neon-medium` | `share` | Step 4–5 (Phase 9) | `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `docs/operations/` |
| `integrator` | `gemini-4-neon-high` | `inherit` (serial) | End of Steps 3 & 4 | Serial merge of verified worker branches + full root test suite |
