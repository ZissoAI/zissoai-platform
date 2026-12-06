---
trigger: glob
globs: "apps/handbook/**"
---

# Astro Starlight Development Rules (ZissoAI Handbook)

## Starlight-First & Minimal Overrides (`ADR-0002`)

- Leverage Starlight's native features first: sidebar navigation, breadcrumbs, right-hand ToC, built-in Pagefind search, pagination, dark/light theme, `lastUpdated`, and `editLink`.
- Keep Starlight component overrides under `apps/handbook/src/components/starlight/` minimal and accessible. Never fork or duplicate Starlight core behavior unnecessarily.
- Preserve `docsLoader()` and `docsSchema({ extend })` in `apps/handbook/src/content.config.ts` using `handbookExtensionSchema` from `@zissoai/content-schema` without colliding with standard Starlight frontmatter fields.

## Tailwind CSS v4 Cascade Layer Ordering

- `apps/handbook/src/styles/custom.css` MUST preserve the explicit cascade layer order:
  ```css
  @layer base, starlight, theme, components, utilities;
  ```
- Import `@astrojs/starlight-tailwind`, `tailwindcss/theme.css` (`layer(theme)`), `tailwindcss/utilities.css` (`layer(utilities)`), and `@zissoai/design-tokens/starlight-bridge.css`.
- Because `@astrojs/starlight` `0.43.x` uses `scopedStyleStrategy: 'attribute'`, prefer `--sl-*` / `--zisso-*` custom properties and layered rules over fragile deep CSS selectors.

## Handbook IA, Sidebar & Publication Boundary

- Follow the canonical 18-section IA (`getting-started` through `changelog`) in `apps/handbook/astro.config.mjs`.
- **No empty or unauthored sections**: Only expose sections and locales (`en/`) that contain at least one publishable document.
- Enforce `isPublishableHandbookDoc` + Starlight `draft: true` synchronization:
  - `status: draft` -> MUST set `draft: true`, `publicApproved: false`.
  - `status: proposed` with `publicApproved: false` -> MUST set `draft: true`.
  - `status: proposed` with `publicApproved: true` -> render visible "提案中 / Proposed" notice.
  - `status: active` -> reserved strictly for formally approved policies/guides.
  - `status: deprecated` / `archived` -> display clear notice linking to replacements.
- Never hide drafts solely via sidebar exclusion—unpublishable docs must produce zero HTML, zero sitemap entries, and zero Pagefind entries.
- Validate Handbook changes with `pnpm check`, `pnpm validate:content`, and `pnpm build:handbook`.
