---
trigger: glob
globs: "**/*.astro, **/*.css, tests/e2e/**"
---

# Accessibility Rules (WCAG 2.1 AA)

## Semantic HTML & Document Structure

- Use native semantic landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, `<footer>`) with accessible names (`aria-label` / `aria-labelledby`) when multiple landmarks of the same type exist.
- Maintain a single `<h1>` per page and logical heading order (`h1` -> `h2` -> `h3`) without skipping levels for visual styling.
- Provide a functional skip link (`SkipLink.astro`) targeting `<main>` as the first focusable element on Media pages (Starlight provides its own natively on Handbook).

## Keyboard, Focus & Interactive Controls

- Every interactive element (links, buttons, mobile menu drawer, theme toggle, search input, copy-code buttons) MUST be operable via keyboard alone (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`).
- Never remove focus indicators (`outline: none`) without providing a clear, high-contrast `:focus-visible` indicator.
- Avoid positive `tabindex` values; manage focus return cleanly when opening/closing drawers or dialogs.
- Use `<button type="button">` for actions and `<a href="...">` for navigation—never clickable `<div>`/`<span>`.

## Contrast, Media & Motion

- Meet WCAG 2.1 AA contrast ratios in **both** light and dark modes:
  - Normal text: `>= 4.5:1`
  - Large text / UI borders / focus rings: `>= 3:1`
- Provide meaningful `alt` text for informative images and `alt=""` (plus `aria-hidden="true"` on decorative SVGs) for purely decorative graphics.
- Wrap wide tables and code blocks in horizontally scrollable containers with keyboard accessibility; ensure zero unintended horizontal overflow at `390px` viewport width.
- Respect `@media (prefers-reduced-motion: reduce)` across all animations and transitions.
- Verify with automated `@axe-core/playwright` checks via `pnpm test:e2e`.
