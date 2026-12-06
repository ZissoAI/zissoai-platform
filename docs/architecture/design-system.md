# ZissoAI Design System Specification (Phase 0)

- **Document Status**: Proposed (Awaiting Gate 0 Human Approval)
- **Last Updated**: 2026-12-06

---

## 1. Visual Direction & Anti-Patterns

### Brand Aesthetic Principles
- **Editorial Precision (Vercel / Stripe inspired)**: Crisp typographic hierarchy, generous whitespace, tabular numerals for metrics, restrained surface contrast.
- **Research-Grade Trust (Anthropic inspired)**: Calm reading rhythm, clear evidence callouts, transparent metadata, zero hype.
- **Living Knowledge Ergonomics (GitLab Handbook / Starlight inspired)**: Scannable headings, persistent desktop ToC, effortless light/dark parity, zero visual fatigue during 30-minute reading sessions.

### Explicit Anti-Patterns (Prohibited)
- Excessive neon gradients, glowing orbs, or cyberpunk/sci-fi visual tropes.
- Generic AI robot stock illustrations.
- Heavy glassmorphism that compromises WCAG contrast.
- Decorative scroll-hijacking or gratuitous particle/3D backgrounds.
- Dense badge walls or fabricated vanity metric counters.

---

## 2. Token Architecture (`packages/design-tokens`)

All visual properties are defined as CSS Custom Properties under `--zisso-*` and bridged into both Tailwind CSS v4 (`@theme`) and Starlight (`--sl-*`), ensuring brand colors remain easily replaceable without editing component markup.

### 2.1 Provisional Color Tokens
| Token | Light Mode (Provisional) | Dark Mode (Provisional) | Semantic Role |
| :--- | :--- | :--- | :--- |
| `--zisso-color-canvas` | `#F8FAFC` | `#0B1120` | Page background |
| `--zisso-color-surface` | `#FFFFFF` | `#111827` | Elevated cards / header |
| `--zisso-color-surface-subtle` | `#F1F5F9` | `#1E293B` | Callouts, code headers, subtle fills |
| `--zisso-color-ink` | `#111827` | `#F8FAFC` | Primary text |
| `--zisso-color-ink-secondary` | `#334155` | `#CBD5E1` | Secondary body / lead text |
| `--zisso-color-muted` | `#475569` (adjusted from `#64748B` where needed for ≥4.5:1 AA contrast) | `#94A3B8` | Metadata, captions |
| `--zisso-color-border` | `#E2E8F0` | `#1E293B` | Hairline dividers |
| `--zisso-color-primary` | `#2563EB` (text-safe link `#1D4ED8`) | `#60A5FA` | Primary interactive accent |
| `--zisso-color-accent` | `#0F766E` (adjusted from `#0D9488` for ≥4.5:1 text contrast on white) | `#2DD4BF` | Secondary semantic accent |
| `--zisso-color-warning` | `#B45309` | `#FBBF24` | Warnings / Proposed banner |
| `--zisso-color-danger` | `#B91C1C` | `#F87171` | Errors / Deprecation |

> **Contrast Note**: Provisional `#64748B` on `#F8FAFC` is ~4.4:1 (borderline for normal text under WCAG AA 4.5:1), and `#0D9488` on `#FFFFFF` is ~3.7:1 (passes large text / UI components, fails small text). Therefore, we preserve the provisional palette hues while defining accessible text-safe foreground tokens (`#475569`, `#0F766E`, `#1D4ED8`) and enforcing automated `axe-core` contrast checks in both light and dark themes.

### 2.2 Typography & Self-Hosting Strategy
- **Latin Sans**: `Inter` (self-hosted WOFF2 via `@fontsource-variable/inter` or local `public/fonts/` subset, SIL OFL 1.1).
- **Japanese Sans**: `Noto Sans JP` — **Performance Caution**: Full Japanese WOFF2 files are large (several MB). Strategy:
  - Phase 1/2 baseline: High-quality system CJK stack (`"Hiragino Kaku Gothic ProN", "Hiragino Sans", "BIZ UDPGothic", "Yu Gothic", "Noto Sans JP", sans-serif`) paired with self-hosted `Inter` + `JetBrains Mono` to guarantee LCP < 2.5s and zero Google Fonts external privacy leakage.
  - Optional enhancement: Unicode-range-split self-hosted `@fontsource-variable/noto-sans-jp` evaluated against Lighthouse LCP/transfer-size budgets before enabling globally.
- **Monospace**: `JetBrains Mono` (self-hosted WOFF2, SIL OFL 1.1) for code blocks and identifiers.

### 2.3 Scale, Spacing, Radius, Motion, Z-Index
- **Spacing**: 4px base grid (`--zisso-space-1: 0.25rem` through `--zisso-space-24: 6rem`).
- **Layout Widths**:
  - Max site container: `1440px` (`90rem`)
  - Editorial reading column: `760px` (`47.5rem`, within 720–840px target)
  - Handbook reading column: Preserves Starlight defaults (`--sl-content-width: 48rem`)
- **Breakpoints**: Mobile (`390px` baseline), Tablet (`768px`, 8-col), Laptop (`1024px`), Desktop (`1440px`, 12-col), Wide (`1920px`).
- **Motion**: `--zisso-duration-fast: 150ms`, `--zisso-duration-base: 220ms`, `--zisso-ease-standard: cubic-bezier(0.2, 0, 0, 1)`. All transitions wrapped in `@media (prefers-reduced-motion: reduce) { transition: none; animation: none; }`.

---

## 3. Tailwind CSS v4 + Starlight Cascade Layer Strategy

Verified against `@astrojs/starlight` v0.43.x and Tailwind CSS v4 (`@tailwindcss/vite` + `@astrojs/starlight-tailwind`):

1. **`apps/handbook/src/styles/custom.css`**:
   ```css
   @layer base, starlight, theme, components, utilities;

   @import '@astrojs/starlight-tailwind';
   @import 'tailwindcss/theme.css' layer(theme);
   @import 'tailwindcss/utilities.css' layer(utilities);
   @import '@zissoai/design-tokens/starlight-bridge.css';
   ```
   - Prevents Tailwind Preflight from colliding with Starlight's typography, sidebar, and aside styles.
   - Maps `--sl-color-accent-*`, `--sl-color-gray-*`, `--sl-font`, and `--sl-font-mono` to `--zisso-*` tokens.
   - Accounts for Starlight `0.43.x` `scopedStyleStrategy: 'attribute'` specificity behavior by keeping overrides inside `@layer` or CSS custom properties rather than fragile deep selectors.

2. **`apps/media/src/styles/global.css`**:
   ```css
   @import 'tailwindcss';
   @import '@zissoai/design-tokens/tokens.css';
   @import '@zissoai/design-tokens/tailwind-theme.css';
   ```

---

## 4. Component Architecture

### 4.1 Shared Cross-Site Primitives (`packages/ui`)
Pure Astro components shared by Media and Handbook (zero framework lock-in):
- `BrandWordmark.astro`
- `SkipLink.astro`
- `SiteHeader.astro` / `MobileNavDrawer.astro` (used in Media; Handbook retains Starlight's native accessible Popover header with minimal ZissoAI nav links)
- `SiteFooter.astro`
- `StatusBadge.astro` (Publication status / Project lifecycle badges)
- `ButtonLink.astro`
- `ThemeToggle.astro` (Media; Handbook uses Starlight native theme toggle synced to the same color scheme semantics)
- `CrossSiteBanner.astro` / `RelatedContentCard.astro`

### 4.2 Owned Media Editorial & MDX Components (`apps/media/src/components/mdx/`)
All 24 components specified in `MASTER_SPEC.md` Section 6.4 will have explicit TypeScript `Props` interfaces, semantic HTML, light/dark parity, and zero horizontal overflow at `390px`:
- **Callouts & Disclosures**: `KeyTakeaways`, `Callout`, `Note`, `Warning`, `EvidenceBox`, `LimitationBox`, `CorrectionNotice`, `AIUsageDisclosure`
- **Data & Comparison**: `ComparisonTable` (with horizontal scroll container), `MetricCard` (requires `measurementType: 'measured' | 'estimated' | 'unmeasured'`), `StatGrid`, `ExperimentResult`, `BeforeAfter`
- **Process & Technical**: `Timeline`, `ProcessFlow`, `ArchitectureDiagram`, `TechStack`, `CodeExample` (with accessible copy button)
- **Cross-References & Media**: `ProjectCard`, `SourceLink`, `RelatedHandbook`, `RelatedArticle`, `Quote`, `VideoEmbed` (privacy-enhanced / click-to-load facade; no tracking embeds by default)
