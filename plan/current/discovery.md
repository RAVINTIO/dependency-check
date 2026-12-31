---
title: "Discovery - 0000120-runtime-redirect"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000120-runtime-redirect

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000119-js-analyser-core-2026-12-31` |
| Git pre-flight | `feat/0000120-runtime-redirect starts at origin/main` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.91.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0103 (behaviour-based malware roadmap), ADR-0099 (young redirect block), ADR-0088 (young single-maintainer gate), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2252 passed, 0 failed.
- Backlog: none open.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Gaps

- `redirectsPage` misses `location.replace(parts.join(''))`.
- `redirectsPage` misses `location.assign(atob('..'))`.
- The benchmark redirect recall floor is 0.5.
