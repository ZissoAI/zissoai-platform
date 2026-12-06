---
trigger: glob
globs: "apps/media/src/content/**, templates/**"
---

# Editorial Policy Rules (ZissoAI Owned Media)

## Brand Voice & Value Standard

- Embody ZissoAI's purpose: **"AI実装で人と社会を前進させる"**. Write clearly, concretely, and calmly with high engineering and editorial rigor.
- Prioritize unique, evidence-backed value over content volume. Avoid hype, clickbait, exaggerated claims, or unfounded ROI promises.
- Separate **fact**, **interpretation/opinion**, and **unverified/unknown items** clearly.

## Zero Fabrication & Evidence Discipline

- **NEVER fabricate**: primary sources, URLs, author names, publication dates, paper titles, benchmark figures, token costs, time savings, customer logos, or unimplemented features.
- For all quantitative metrics (implementation time, AI token usage, time reduction, costs), explicitly label each figure as:
  - **実測値 (Measured)** — with measurement conditions
  - **推定値 (Estimated)** — with stated assumptions
  - **未計測 (Unmeasured)** — explicitly left unmeasured when logs/data do not exist
- Mark anything not directly verified in repositories, running apps, or primary sources as **未確認 (Unverified)**.
- Never use third-party trademarks, team names' logos, or copyrighted media without verified license/permission.

## Structure, Disclosures & Metadata

- Start from the canonical templates in `templates/` (`article.md`, `case-study.md` 23-section format, `project.json`).
- Every article MUST include:
  - Valid Frontmatter matching `articleFrontmatterSchema` (`id`, `slug`, `type`, `topics` 1–5, `fields` 1–3, `implementationLevel`, `authors`, `translationKey`, `aiAssistance`, `dataClassification: public`).
  - Honest `aiAssistance` disclosure explaining AI's role and human verification.
  - Explicit `Limitations` / constraints section and `References` with verified primary sources only.
- Use `zissoai-editorial` as default organizational author; never invent personal author names.
- All AI-authored articles and case studies MUST begin with `status: draft`, `publishedAt: null`, `reviewStatus: unreviewed`.
- Link reusable principles/procedures to ZissoAI Handbook (`handbookRefs`) instead of duplicating Handbook text.
