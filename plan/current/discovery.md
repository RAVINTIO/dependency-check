---
title: "Discovery - 0000109-young-npm-no-install-script"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000109-young-npm-no-install-script

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000108-registry-client-mutation-2026-12-21` |
| Git pre-flight | `feat/0000109-young-npm-no-install-script starts at origin/main (PR #100) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.83.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0088 (young npm malware block), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2217 passed, 0 failed.
- Backlog: open entries 0000095, 0000111. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Malware gap

- `stonebrook-amber` (MAL-2026-21992) has no install script, so the ADR-0088 block misses it.
- Its only file, `index.js`, sends phone-sized browser visitors to an outside scam page with `location.assign` or `location.replace`.
- A study on 2026-12-21 read 396 young single-maintainer npm tarballs. An entry file that navigates the page and holds an outside URL matched 0 of them.
- Node-side signals missed it or matched 1 to 33 benign packages.
