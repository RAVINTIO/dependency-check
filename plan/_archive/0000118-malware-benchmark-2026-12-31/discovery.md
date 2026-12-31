---
title: "Discovery - 0000118-malware-benchmark"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000118-malware-benchmark

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000117-redirect-literal-url-2026-12-27` |
| Git pre-flight | `feat/0000118-malware-benchmark starts at origin/main (PR #109) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.89.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0103 (behaviour-based malware roadmap), ADR-0099 (young redirect block), ADR-0088 (young single-maintainer gate), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2252 passed, 0 failed.
- Backlog: none open.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Gaps

- The young tarball study measures false positives only.
- npm removes most malicious tarballs, so recall needs saved or hand-built samples.
- No test scores the rules as a set.
