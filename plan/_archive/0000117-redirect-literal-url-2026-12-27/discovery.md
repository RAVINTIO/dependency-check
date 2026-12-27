---
title: "Discovery - 0000117-redirect-literal-url"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000117-redirect-literal-url

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000115-redirect-version-gate-2026-12-25` |
| Git pre-flight | `feat/0000117-redirect-literal-url starts at origin/main (PR #107) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.88.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0102 (literal redirect URL roadmap), ADR-0099 (young redirect block), ADR-0088 (young single-maintainer gate), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2252 passed, 0 failed.
- Backlog: open entries 0000116. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Signal gaps

- `redirectsPage` tests a navigation call and any outside URL on their own, anywhere in one file.
- All 44 siblings pass a literal URL to `window.location.assign(` or `window.location.replace(`.
- `@temenosjs/better-auth@1.5.1` matches with a variable target and unrelated URLs.
- `entryCandidates` reads `main` only. The slim registry version keeps no `exports`.
