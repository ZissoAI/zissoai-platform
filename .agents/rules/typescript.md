---
trigger: glob
globs: "**/*.ts, **/*.mts, **/*.astro"
---

# TypeScript Coding Rules

## Compiler Strictness (`tsconfig.base.json`)

- Respect all repository strict compiler flags: `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `noFallthroughCasesInSwitch: true`, `verbatimModuleSyntax: true`, `isolatedModules: true`.
- Use explicit `import type { ... }` / `export type { ... }` for type-only imports and exports (`verbatimModuleSyntax: true`).
- Never suppress type errors with `@ts-ignore`, `@ts-nocheck`, or unsafe `as any` casts. If a narrowing assertion is truly unavoidable, use a runtime guard (e.g., Zod `.parse()` / type predicate).

## Validation & Shared Contracts

- Treat all external data (frontmatter, JSON files, `.cache/content-manifest.json`, CLI inputs, environment variables) as `unknown` until validated via `@zissoai/content-schema` Zod schemas.
- Import shared enums, regexes (`ID_REGEX`, `DOC_ID_REGEX`), and types from `@zissoai/content-schema`, `@zissoai/site-config`, `@zissoai/shared-utils`, and `@zissoai/ui` rather than redefining them locally.
- Handle indexed array/record access safely under `noUncheckedIndexedAccess` (check `!== undefined` instead of non-null `!`).

## Style & Lint Hygiene

- Follow `.prettierrc` (`semi: true`, `singleQuote: true`, `trailingComma: 'all'`, `printWidth: 100`, `tabWidth: 2`).
- Prefix intentionally unused function parameters with `_` (matches ESLint `@typescript-eslint/no-unused-vars`).
- Use Node built-in `node:` protocol specifiers (`node:fs`, `node:path`, `node:crypto`, `node:process`) in scripts and build tooling.
- Prefer pure, deterministic helper functions in `packages/shared-utils` and `scripts/` so unit tests in `tests/unit/` can test them without side effects.
- Verify with `pnpm check`, `pnpm lint`, and `pnpm format:check`.
