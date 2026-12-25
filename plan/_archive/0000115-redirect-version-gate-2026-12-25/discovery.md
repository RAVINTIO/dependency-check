---
title: "Discovery - 0000115-redirect-version-gate"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000115-redirect-version-gate

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000113-redirect-sibling-check-2026-12-25` |
| Git pre-flight | `feat/0000115-redirect-version-gate starts at origin/main (PR #105) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.87.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0101 (wider redirect gate roadmap), ADR-0099 (young redirect block), ADR-0088 (young single-maintainer gate), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2250 passed, 0 failed.
- Backlog: open entries 0000114. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Gate gaps

- `youngRedirectFindings` uses the ADR-0088 gate: package under 30 days, version under 7 days, 1 maintainer.
- Row 0000113 found 36 of 44 malicious siblings past the version gate.
- `young-tarball-study.mjs` samples versions under 7 days only, and it uses its own redirect regex.
