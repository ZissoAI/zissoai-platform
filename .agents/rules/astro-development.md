---
trigger: glob
globs: "apps/media/**, packages/ui/**"
---

# Astro Development Rules (Owned Media & Shared UI)

## Astro 7 & Content Layer API

- Use Astro 7 Content Layer API in `apps/media/src/content.config.ts` with `astro/loaders` and schemas from `@zissoai/content-schema`. Never revert to legacy `src/content/config.ts`.
- Keep `apps/media` strictly static (`output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`).
- All canonical internal links MUST use trailing slashes (e.g., `/articles/[slug]/`, `/projects/[slug]/`) and URL helpers from `@zissoai/site-config` / `@zissoai/shared-utils`.

## Near-Zero JS & Pure Astro UI

- Components in `packages/ui` MUST be pure `.astro` components with zero mandatory React/Vue/Svelte runtime.
- Define an explicit `export interface Props` for every `.astro` component, importing shared contracts from `@zissoai/ui` (`packages/ui/src/types.ts`) where defined.
- Keep client-side JavaScript strictly minimal (theme toggle, mobile nav drawer, lazy Pagefind search). Never ship site-wide client frameworks.
- Any inline `<script>` must remain deterministic and CSP-compatible so `pnpm generate:csp` can hash it cleanly into `dist/_headers` (never rely on `'unsafe-inline'`).

## Publication Filtering & Assets

- Every route, archive, RSS feed, Sitemap, `llms.txt`, and search surface MUST filter articles strictly via `isPublishableArticle` (`status === 'published' && publishedAt !== null`).
- Never place draft or unapproved images under `apps/media/public/` (which copies verbatim to `dist/`); keep draft images in `src/assets/` so they are bundled only when referenced by published pages.
- Use Astro `<Image />` optimization for content photography/diagrams and explicit `width`/`height`/`alt` to prevent CLS.

## MDX & SEO Safety

- Only trusted, PR-reviewed `.mdx` files may be committed; never render untrusted external or unreviewed AI input as executable MDX.
- Editorial MDX components (`apps/media/src/components/mdx/`) must support light/dark themes, mobile `390px` without horizontal overflow, and `MetricCard` must require explicit `measured | estimated | unmeasured` labeling.
- Validate all Media changes with `pnpm check`, `pnpm lint`, and `pnpm build:media`.
