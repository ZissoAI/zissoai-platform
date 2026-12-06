---
trigger: model_decision
description: Apply when creating branches, committing changes, opening Pull Requests, coordinating git worktrees, or integrating multi-agent work in ZissoAI.
---

# Git Workflow Rules (`MASTER_SPEC 23.1`)

## Branching & Pull Requests

- `main` is a protected branch—never commit directly to `main` for feature/editorial work in normal operation.
- Perform all work on descriptive feature branches (e.g., `feat/...`, `fix/...`, `docs/...`, `content/...`) and merge via Pull Request after CI checks and required reviews pass.
- During parallel multi-agent execution, use isolated Git worktrees and strict file-ownership boundaries to prevent edit conflicts.

## Commit Hygiene

- Follow **Conventional Commits**: `<type>(<scope>): <concise summary>` (e.g., `feat(media): add case study template`, `docs(handbook): update security policy`, `fix(scripts): guard overlay flag`).
- Keep commits atomic, focused, and easy to review and revert.
- Never overwrite existing uncommitted changes made by humans or other workflows without explicit instruction.
- Never commit build outputs (`dist/`), caches (`.cache/`), `.env` files, or secrets.

## Strictly Prohibited Git Operations (Without Human Approval)

- `git push --force` / `git push --force-with-lease` on shared or protected branches
- Rewriting published Git history (`git rebase` on pushed shared branches, `git filter-repo`)
- Deleting remote branches owned by others or deleting repositories
- Bypassing hooks (`--no-verify`) to skip validation

## Pre-Commit & Integration Checklist

- Confirm `git status` and `git diff --stat` contain only files inside your allowed ownership scope.
- Run applicable checks before committing (`pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm validate:content`).
- Record significant architectural or policy changes in `docs/decisions/` (ADR) or `apps/handbook/src/content/docs/changelog/` so knowledge is tracked in Git diffs rather than lost in chat logs.
