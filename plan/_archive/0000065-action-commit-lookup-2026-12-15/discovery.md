---
title: "Discovery - 0000065-action-commit-lookup"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000065-action-commit-lookup

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000070-vcpkg-baseline-resolution-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #44) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.37.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0040 (GitHub Actions adapter), ADR-0046 (backlog split).
- Baseline: clean-clone `npm test`, 1452 passed, 0 failed.
- Backlog: this row closes entry 0000065.

### Action commit pins

- `parseWorkflowActions` takes a commit pin's version from a tag comment, or else keeps the commit as the version.
- The OSV query for an action sends the name alone. The check then matches each advisory's ranges against the version. A commit version matches no range.
- The backlog entry suggests the GitHub API. That needs one call per action and a token in local mode.
- Git's smart HTTP endpoint, `https://github.com/{owner}/{repo}.git/info/refs?service=git-upload-pack`, lists every ref with no token. For `actions/checkout` it returned 76,605 bytes, with `refs/tags/v4.1.1` at `b4ffde6`.
- An annotated tag also lists a peeled line, `refs/tags/{tag}^{}`, that names its commit.
