---
title: "Discovery - 0000077-packagist-nuget-reputation"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000077-packagist-nuget-reputation

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000076-crates-gems-reputation-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #64) plus the record commit` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.56.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0022 (reputation), ADR-0057 (PHP checks), ADR-0058 (.NET checks), ADR-0070 (registry-data clients).
- Baseline: clean-clone `npm test`, 1527 passed, 0 failed.
- Backlog: none open. This row comes from goal item 1.

### Registry data sources

- Packagist metadata at `repo.packagist.org/p2/{name}.json` gives the dist URL and commit of each version. `composer.lock` records the same dist URL.
- A `composer.lock` entry from Packagist carries `notification-url` `https://packagist.org/downloads/`. A private repo entry carries another value or none.
- Packagist serves daily downloads at `/packages/{name}/stats/all.json?average=daily`, and the dependent count and creation time at `/packages/{name}.json`.
- The NuGet registration leaf links a catalog entry with the SHA-512 `packageHash`. `packages.lock.json` records the same hash as `contentHash`.
- NuGet serves total downloads only, through a search host, so the reputation rules have no input.
