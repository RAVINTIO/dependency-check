---
title: "Discovery - 0000125-campaign-fingerprints"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000125-campaign-fingerprints

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000124-rubygems-content-2026-12-31` beside code in `src/scanner/` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl` (the host allows one push branch) matches `main` after the batch 3 merge |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.96.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0099 (young redirect block), ADR-0103 (behaviour-based malware roadmap), ADR-0104 (obfuscated install block).
- Baseline: clean-clone `npm test`, 2340 passed, 0 failed.
- Backlog: 0000127 open, left for a later row.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Gaps

- The npm account behind `stonebrook-amber` still holds 50 live packages. Each one ships one small redirect file.
- Each sibling uses a different redirect host, so a host blocklist does not carry over.
- A sha256 of the token shape, with strings and numbers masked, matches 4 of 5 sampled siblings. The fifth uses a second shape with arrow functions.
- The young redirect block (ADR-0099) needs 1 maintainer, no install script, and the hit in the entry file. A campaign copy can move the file or add a maintainer.
