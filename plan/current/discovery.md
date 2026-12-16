---
title: "Discovery - 0000080-maven-central-checksums"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000080-maven-central-checksums

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000079-depsdev-reputation-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #68) plus the roadmap and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.59.0`.
- Constraining ADRs: ADR-0065 (resolved tree hashes), ADR-0070 (registry-data clients), ADR-0042 (sbt lockfile), ADR-0074 (roadmap split).
- Baseline: clean-clone `npm test`, 1536 passed, 0 failed.
- Backlog: none open. This row comes from goal item 1.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Maven Central checksum source

- `repo1.maven.org` is on the scan network allowlist.
- `https://repo1.maven.org/maven2/{group path}/{artifact}/{version}/{artifact}-{version}.jar.sha1` answers 200 with 40 hex characters. A live read of `junit:junit@4.13.2` gave `8ac9e16d933b6fb43bc7f576336b8f4d7eb5ba12`.
- ADR-0065 rejected this source over rate limits. The registry-identity check already reads one URL per package for crates, RubyGems, Packagist, NuGet, pub, and Hex, so the same cost now holds for Maven.
- Maven and sbt-classpath records carry only `sha256-` hashes. `build.sbt.lock` records carry `sha1-` hashes.
