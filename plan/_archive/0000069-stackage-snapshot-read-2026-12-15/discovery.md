---
title: "Discovery - 0000069-stackage-snapshot-read"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000069-stackage-snapshot-read

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000051-cpp-inventory-2026-12-14` |
| Git pre-flight | `the branch starts at origin/main (PR #40) plus the backlog goal commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.33.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0044 (Hackage adapter), ADR-0046 (backlog split).
- Baseline: clean-clone `npm test`, 1428 passed, 0 failed.
- Backlog: this row closes entry 0000069.

### Stackage snapshots

- `stack.yaml.lock` names its snapshot under `snapshots`, with a `url`, a `sha256`, and a `size`.
- The Stack project's own lockfile names `lts/24/65.yaml` on `raw.githubusercontent.com`. The fetched file matched its SHA-256 and its size of 732,738 bytes.
- The snapshot lists 3,406 packages as `- hackage: NAME-VERSION@sha256:...` lines. A project uses a few of them.
- Recording every snapshot package would flood the report with packages the project never uses.
- `package.yaml` (hpack) names the direct dependencies in `dependencies` fields: top level, `library`, `executables`, `tests`, `benchmarks`, and `when` blocks.
- The Stack project's `package.yaml` holds block scalars, which the YAML subset reader refuses.
- Names such as `base` ship with GHC and sit outside the snapshot's package list.
