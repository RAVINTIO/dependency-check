---
title: "Discovery - 0000087-parallel-registry-reads"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000087-parallel-registry-reads

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000086-registry-cache-2026-12-18` |
| Git pre-flight | `the branch starts at origin/main (PR #77) plus the record and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.66.0`.
- Constraining ADRs: ADR-0002 (zero runtime dependencies), ADR-0082 (registry read cache).
- Baseline: clean-clone `npm test`, 1573 passed, 0 failed.
- Backlog: none open. This row comes from goal item 3.
- Repo instructions: none.

### Read order today

- Each check's `prepare` step reads in parallel with its own `mapLimit` cap, from 4 to 8. `prepareChecks` awaits each check's `prepare` in turn.
- `scanRepo` scores one package at a time. Each check's `run` step can read the network, so those reads run one at a time.
- No cap spans checks. Two checks that read one host each keep their own cap.
