---
title: "Discovery - 0000086-registry-cache"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000086-registry-cache

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000085-vex-output-2026-12-18` |
| Git pre-flight | `the branch starts at origin/main (PR #76) plus the record and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.65.0`.
- Constraining ADRs: ADR-0002 (zero runtime dependencies), ADR-0013 (report writes with mode 0600), ADR-0079 (roadmap split).
- Baseline: clean-clone `npm test`, 1563 passed, 0 failed.
- Backlog: none open. This row comes from goal item 3.
- Repo instructions: none.

### Network reads today

- `runScan` takes `fetch` and `osvFetch`. Every registry, OSV, EPSS, KEV, deps.dev, and tarball read goes through `osvFetch`, which never holds the GitHub token.
- The GitHub fetch, with the token, serves repo reads and the Swift stats client.
- The scan caches no read. A repeat scan of the same repo repeats every read.
- Several checks read a 404 as a fact, such as an archived CRAN package or an unknown name.
