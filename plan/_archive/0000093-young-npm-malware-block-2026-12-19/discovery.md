---
title: "Discovery - 0000093-young-npm-malware-block"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000093-young-npm-malware-block

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000092-pypi-registry-identity-2026-12-19` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl starts at origin/main (PR #83) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.70.0`.
- Constraining ADRs: ADR-0015 (registry identity rules), ADR-0085 (malicious corpus audit), ADR-0087 (PyPI registry identity).
- Baseline: clean-clone `npm test`, 1599 passed, 0 failed.
- Backlog: 0000091 serves this row, so the brief takes it in.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Corpus misses

- The live audit at 0000092 gave `warn` for 4 npm corpus packages:
  - `@ntzckofficial/baileys`, `@itsliam/cielle`, and `@jetavie404/baileys`
  - `stonebrook-amber`
- npm has since replaced `ungbails` with a security placeholder, so it now blocks.
- All 4 have 1 maintainer, and each first publish is under 30 days old. The 3 scoped packages run a `preinstall` script. `stonebrook-amber` runs none.
- The npm packument from `src/scanner/lib/registry.mjs` already holds `maintainers`, `time`, and an `installScripts` digest per version.

### False-positive study

- Method: npm search over 66 terms with ranking weights that favour recent publishes. The agent read each packument and queried OSV for `MAL-` records.
- 1549 packages read. 69 had a package under 30 days old and a version under 7 days old.
- Young package, young version, and 1 maintainer: 56 matches, 1 with a `MAL-` record.
- The same plus an install script: 5 matches, 1 with a `MAL-` record. The other 4 are `baileys` clones with a `preinstall` script.
