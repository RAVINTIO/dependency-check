---
title: "Discovery - 0000105-mutation-reports-config"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000105-mutation-reports-config

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000104-coverage-test-selection-2026-12-21` |
| Git pre-flight | `feat/0000105-mutation-reports-config starts at origin/main (PR #97) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.80.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0092 (mutation runner), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2074 passed, 0 failed.
- Backlog: open entries 0000095, 0000102, 0000110. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Runner gaps

- The CLI takes one module and prints text or JSON. No config file, threshold, or disable comment exists.
- The tokeniser drops comments, so it needs a way to hand them to a directive reader.
- Node 22 ships `fs.promises.glob`, so module globs need no dependency.
