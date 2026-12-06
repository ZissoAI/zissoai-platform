# ZissoAI Dependency Map & Parallelism Topology

```mermaid
flowchart TD
    T01["T0-01: Env & Spec Verification"] --> T02["T0-02: Architecture Docs & ADRs"]
    T02 --> T03["T0-03: Orchestration & DAG"]
    T02 --> T04["T0-04: Carbon Review (Gate 0)"]
    T03 --> T04

    T04 -->|"Human Approval + Node/pnpm"| T11["T1-01: Monorepo Bootstrap (Serial)"]
    T11 --> T12["T1-02: Shared Packages + Manifest Stub (Serial)"]
    T12 --> T13["T1-03: Astro & Starlight Scaffolds (Serial)"]
    T13 --> T14["T1-04: Carbon Audit + Interface Freeze (Gates 1-2)"]

    T14 --> T21["T2-01: @design-system"]
    T14 --> T51["T5-01: @content-architecture"]
    T21 --> T31A["T3-01a: @media Core Pages"]
    T21 --> T31B["T3-01b: @media 24 MDX Components"]
    T21 --> T41["T4-01: @handbook Starlight"]

    T21 --> T3INT["T3-INT: @integrator Step 3 Merge (Serial)"]
    T51 --> T3INT
    T31A --> T3INT
    T31B --> T3INT
    T41 --> T3INT
    T3INT --> T32["T3-02: Carbon Audit (Gate 3)"]

    T32 --> T61["T6-01: @agent-infrastructure"]
    T32 --> T71["T7-01: @seo-search"]
    T32 --> T72["T7-02: @devops"]
    T61 --> T4INT1["T4-INT1: @integrator Wave 1 Merge (Serial)"]
    T71 --> T4INT1
    T72 --> T4INT1

    T4INT1 --> T81["T8-01: @qa"]
    T4INT1 --> T91["T9-01: @documentation (Neon Medium)"]
    T81 --> T4INT2["T4-INT2: @integrator Wave 2 Merge (Serial)"]
    T91 --> T4INT2
    T4INT2 --> T92["T9-02: Independent Carbon Audit (Gate 5-6)"]
```

## Concurrency Ceiling
- **Phase 0–1 (Steps 1–2)**: Strictly serial (1 executor + 1 Carbon verifier).
- **Step 3**: Wave 1 (`@design-system` + `@content-architecture`, 2 concurrent), Wave 2 (`@media` `T3-01a`, `@media` `T3-01b` sequential or separate worker, `@handbook` `T4-01`; max 4 concurrent impl workers total), then serial `@integrator` (`T3-INT`) → `@verifier` (`T3-02`).
- **Step 4**: Wave 1 (`@agent-infrastructure` + `@seo-search` + `@devops`, 3 concurrent) → serial `@integrator` (`T4-INT1`) → Wave 2 (`@qa` + `@documentation`, 2 concurrent) → serial `@integrator` (`T4-INT2`).
- **Step 5**: Serial independent audit & remediation loop led by `@verifier` (`gemini-4-carbon-high`).
