---
title: "Discovery - 0000073-actions-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000073-actions-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000072-private-registry-hosts-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #60) plus the record commit` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.52.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0051 (action tags), ADR-0053 (release-data clients), ADR-0060 (Swift checks), ADR-0064 (goal split).
- Baseline: clean-clone `npm test`, 1515 passed, 0 failed.
- Backlog: none open. This row comes from goal item 4.

### Action data sources

- Each action record carries an `owner/repo` name in lowercase.
- GitHub Actions has no registry. The action repo is the package source.
- deps.dev serves a project record for a GitHub repo, with its licence and Scorecard. The Swift client reads the same record (ADR-0060).
- The maintenance check reads the Scorecard of a release-data homepage.
