# ADR-0005: Antigravity Harness Design — Skills Replacing Deprecated Legacy Workflows

- **Status**: Proposed
- **Date**: 2026-12-06
- **Deciders**: Chief Architect (pending Human Product Owner approval)

## Context
`MASTER_SPEC.md` Section 20 specifies creating `AGENTS.md`, `.agents/rules/*` (11 rules), `.agents/skills/*` (13 skills), and `.agents/workflows/*` (11 workflows), while explicitly instructing: *"ワークフローファイルの配置および呼び出し方法は、インストール済みのAntigravityの仕様に従ってください。"*

Verification against installed Antigravity documentation (`agy-customizations/SKILL.md`, `agy-customizations/docs/rules.md`, `agy-customizations/docs/skills.md`, `migrate-workflows/SKILL.md`) AND official live documentation (`https://antigravity.google/docs/rules.md`) on `2026-12-06` revealed:
1. Legacy `.agents/workflows/*.md` is **deprecated** in Antigravity and replaced by modern Skills (`.agents/skills/<name>/SKILL.md`), which provide first-class `/<name>` slash command support, semantic progressive discovery, and helper `scripts/` / `references/`.
2. Root `AGENTS.md` is plain Markdown (no frontmatter, always active). Modular `.agents/rules/*.md` files **must** start with YAML frontmatter defining `trigger: always_on | glob | model_decision | manual` (with `globs` for `glob` and `description` for `model_decision`). Each rule file has a hard **24 KB (24,000 bytes)** cap, and always-on rules share an aggregate **20,000-token** budget (`defaultRulesBudget`). Therefore, `.agents/rules/*.md` will use `glob` or `model_decision` triggers rather than loading all 11 rules unconditionally.

## Options Considered
1. **Modern Skills-First Architecture (Selected)**: Implement all 13 skills (`MASTER_SPEC 20.3`) AND all 11 operational workflows (`MASTER_SPEC 20.4`) as **16 deduplicated, canonical Skills** under `.agents/skills/<name>/SKILL.md` (with `references/` and `scripts/`), plus concise `AGENTS.md` (< 10 KB) and 11 scoped `.agents/rules/*.md` (< 4 KB each, using `glob`/`model_decision` frontmatter). Do NOT create deprecated `.agents/workflows/*.md`.
2. **Legacy `.agents/workflows/*.md` Parallel Creation**: Create both `.agents/skills/` and deprecated `.agents/workflows/` files.

## Decision
Adopt **Option 1: Modern Skills-First Architecture** with the following complete **16-Skill Canonical Mapping Table (`F-05`)**:

| # | Canonical Skill Directory (`.agents/skills/<name>/SKILL.md`) | Covers `MASTER_SPEC 20.3` Skill | Covers `MASTER_SPEC 20.4` Workflow |
| :--- | :--- | :--- | :--- |
| 1 | `create-article` | `create-article` | 記事制作 |
| 2 | `create-case-study` | `create-case-study` | 実装事例制作 |
| 3 | `update-handbook` | `update-handbook` | ハンドブック更新 |
| 4 | `research-topic` | `research-topic` | — |
| 5 | `fact-check` | `fact-check` | ファクトチェック |
| 6 | `translate-content` | `translate-content` | 日英翻訳 |
| 7 | `review-content` | `review-content` | — |
| 8 | `create-project-page` | `create-project-page` | — |
| 9 | `create-adr` | `create-adr` | — |
| 10 | `security-audit` | `security-audit` | セキュリティ監査 |
| 11 | `accessibility-audit` | `accessibility-audit` | — |
| 12 | `seo-audit` | `seo-audit` | SEO監査 |
| 13 | `release-check` | `release-check` | リリース前検証 |
| 14 | `update-dependencies` | — | 依存関係更新 |
| 15 | `audit-stale-docs` | — | 古い文書の棚卸し |
| 16 | `update-internal-links` | — | 内部リンク更新 |

## Rationale
- Directly aligns with verified installed Antigravity platform behavior (`migrate-workflows/SKILL.md`).
- Avoids duplicate maintenance and deprecation warnings while giving human operators `/<skill-name>` slash commands out of the box.
- Keeps always-on context overhead small by respecting the 24 KB/file and 20,000-token aggregate rule budgets.

## Drawbacks / Trade-offs
- Differs slightly in folder layout from the provisional tree in `MASTER_SPEC.md` Section 2.2 (`.agents/workflows/` omitted). This reconciliation is explicitly recorded here per the Execution Preamble.

## Review Triggers
- Revisit if a future Antigravity release introduces a distinct non-deprecated declarative workflow manifest format separate from Skills and `run_workflow`.
