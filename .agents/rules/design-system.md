---
trigger: glob
globs: "packages/design-tokens/**, packages/ui/**, **/*.css"
---

# Design System & Styling Rules

## Brand Visual Direction (`docs/architecture/design-system.md`)

- Design for **Editorial Precision** (crisp typography, generous whitespace, tabular numerals), **Research-Grade Trust** (calm reading rhythm, transparent metadata), and **Living Knowledge Ergonomics** (effortless 30-minute reading in both light and dark modes).
- **Prohibited visual anti-patterns**:
  - Excessive neon gradients, glowing orbs, cyberpunk/sci-fi clichés
  - Generic AI robot stock illustrations
  - Heavy glassmorphism that compromises contrast
  - Scroll-hijacking or gratuitous 3D/particle backgrounds
  - Dense badge walls or fabricated vanity metric counters

## Design Tokens & Tailwind CSS v4

- Define and consume all colors, spacing, radii, typography, motion, and z-index values through `--zisso-*` CSS Custom Properties in `packages/design-tokens/tokens.css`.
- Avoid hardcoding raw hex values inside components or pages; use semantic tokens (`--zisso-color-canvas`, `--zisso-color-surface`, `--zisso-color-ink`, `--zisso-color-primary`, etc.) or Tailwind v4 `@theme` utilities bridged in `tailwind-theme.css`.
- Keep `packages/design-tokens/starlight-bridge.css` synchronized so Media and Handbook share cohesive visual identity without breaking Starlight defaults.

## Theme Parity, Typography & Layout

- Support both light and dark themes (`data-theme="light" | "dark"` on `<html>`; Media persists `localStorage['zisso-theme']`, Handbook uses Starlight's `localStorage['starlight-theme']`).
- Preserve text-safe WCAG AA foregrounds (e.g., light muted `#475569`, accent `#0F766E`, link `#1D4ED8`).
- Typography: self-hosted `Inter` + `JetBrains Mono` with high-quality system Japanese sans fallback (`Hiragino Kaku Gothic ProN`, `Hiragino Sans`, `BIZ UDPGothic`, `Yu Gothic`, `Noto Sans JP`, sans-serif). Never link third-party Google Fonts CDNs by default.
- Layout budgets: max site container `1440px`, Media reading column `~760px` (`720–840px`), zero horizontal overflow across `390px`, `768px`, `1024px`, `1440px`, `1920px`.
- Wrap transitions/animations with `@media (prefers-reduced-motion: reduce)` fallbacks (`transition: none; animation: none;`).
