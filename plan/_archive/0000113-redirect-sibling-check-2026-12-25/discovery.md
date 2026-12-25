---
title: "Discovery - 0000113-redirect-sibling-check"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000113-redirect-sibling-check

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000112-shared-baseline-red-marker-2026-12-25` |
| Git pre-flight | `feat/0000113-redirect-sibling-check starts at origin/main (PR #104) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.86.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0100 (backlog close roadmap), ADR-0099 (young redirect block), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2245 passed, 0 failed.
- Backlog: none open.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Sibling gaps

- The npm search for the maintainer of `stonebrook-amber` returns 44 packages on 2026-12-25, not 36.
- A live probe read each latest tarball in memory. All 44 have 1 maintainer and no install script.
- Each entry file, `index.js` or `podia.js`, holds a redirect to an outside URL.
- Today the version age gate passes 8 of the 44. The other 36 are 7 or more days old.
- The repo holds no script that studies one account's packages.
