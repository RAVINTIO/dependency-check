---
title: "Discovery - 0000119-js-analyser-core"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000119-js-analyser-core

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000118-malware-benchmark-2026-12-31` |
| Git pre-flight | `feat/0000119-js-analyser-core starts at origin/main` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.90.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0103 (behaviour-based malware roadmap), ADR-0099 (young redirect block), ADR-0088 (young single-maintainer gate), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2252 passed, 0 failed.
- Backlog: none open.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Gaps

- `redirectsPage` reads raw text with regular expressions.
- The benchmark redirect rule misses a joined URL and a base64 URL.
- No module tokenizes JavaScript.
