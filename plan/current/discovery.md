---
title: "Discovery - 0000071-resolved-tree-hashes"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000071-resolved-tree-hashes

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000067-sbt-resolver-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #58) plus the new goal and roadmap` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.50.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0037 (Maven resolver), ADR-0063 (sbt resolver), ADR-0064 (goal split).
- Baseline: clean-clone `npm test`, 1509 passed, 0 failed.
- Backlog: none open. This row comes from goal item 2.

### Hash sources

- Maven Central serves a `.sha1` file beside each jar, but it answered 429 to this session before. A remote read per package adds a rate limit risk.
- The sbt classpath names each jar in the local Coursier cache. The file exists once sbt finishes.
- The Maven `tree` goal reads POM files. A jar sits in `~/.m2/repository/{group path}/{artifact}/{version}/` only when an earlier build fetched it.
- The integrity check accepts SHA-256 SRI strings.
- The resolvers return text. Both parsers reject lines they do not know.
