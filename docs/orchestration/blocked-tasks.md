# ZissoAI Blocked Tasks Log

- **Last Updated**: 2026-12-06

| Task ID | Status | Blocking Cause | Required Resolution | Owner |
| :--- | :--- | :--- | :--- | :--- |
| `T1-01` (and downstream Phase 1–9 tasks) | `BLOCKED` | 1. **Gate 0 Human Approval** not yet granted (Phase 0 is strictly design-only per `STEP 1`).<br>2. **Node.js LTS (`>= 22.23.4`) and `pnpm` not found** in sandbox shell `$PATH`. | 1. Human Product Owner reviews Phase 0 deliverables & approves Phase 1.<br>2. Human installs Node.js LTS + `pnpm` (or confirms path/environment for execution). | Human Product Owner |
| Production Deploy / DNS Cutover (Post-Gate 6) | `BLOCKED` | Domain ownership (`zissoai.com`, `handbook.zissoai.com`), Cloudflare credentials, and explicit human production approval not provided. | Human confirms domain/DNS strategy and executes or authorizes production deployment after Gate 6. | Human Product Owner |
