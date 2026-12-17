---
title: "Discovery - 0000082-weekly-download-sources"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000082-weekly-download-sources

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000081-go-swift-reputation-2026-12-16` |
| Git pre-flight | `the branch starts at origin/main (PR #70) plus the record and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.61.0`.
- Constraining ADRs: ADR-0022 (reputation), ADR-0070 (registry-data clients), ADR-0073 (deps.dev reputation), ADR-0074 (roadmap split).
- Baseline: clean-clone `npm test`, 1543 passed, 0 failed.
- Backlog: none open. This row comes from goal item 3.
- Repo instructions: none.
- The human added `pypistats.org`, `azuresearch-usnc.nuget.org`, and `cran.r-project.org` to the environment on 2026-12-17.

### Download sources

- `pypistats.org/api/packages/{name}/recent` serves `last_day`, `last_week`, and `last_month`. A missing package answers 404. The API allows 60 calls a minute.
- The NuGet search service serves `totalDownloads` and per-version all-time counts. It serves no recent window.
- RubyGems serves `downloads` and `version_downloads`, both all-time counts. It serves no recent window.
- pub.dev serves `downloadCount30Days` at `/api/packages/{name}/score`. It serves no 7-day count, and every download rule needs one.
