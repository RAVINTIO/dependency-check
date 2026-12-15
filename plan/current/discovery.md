---
title: "Discovery - 0000062-maven-github-mode"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000062-maven-github-mode

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000065-action-commit-lookup-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #45) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.38.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0037 (Maven resolver), ADR-0035 (repo archive imports), ADR-0046 (backlog split).
- Baseline: clean-clone `npm test`, 1458 passed, 0 failed.
- Backlog: this row closes entry 0000062.

### Maven in GitHub mode

- A GitHub-mode scan skips each root `pom.xml` with `MAVEN_LOCAL_ONLY`, even with `--maven`.
- `createRepoArchiveClient` fetches a repo tarball with the token, follows one redirect without it, and caps it at 64 MB packed and 256 MB unpacked.
- `walkTar` visits regular files only and strips the top folder. It keeps `..` segments, so a disk write must check each path.
- `createMavenResolver` runs `mvn` with no shell in a folder, with a 600-second limit.
- The `--maven` flag already warns that Maven can run build extensions from the scanned repo.
- The north star sets no limits on running repo code.
