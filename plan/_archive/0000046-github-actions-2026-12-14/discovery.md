---
title: "Discovery - 0000046-github-actions"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000046-github-actions

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000045-dart-2026-12-14` |
| Git pre-flight | `feat/0000046-github-actions starts at origin/main (PR #33) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.27.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0012 (hash check), ADR-0026 (exit 4 for an unread lockfile).
- Baseline: clean-clone `npm test`, 1387 passed, 0 failed.
- Backlog: open entries 0000053 and 0000055 to 0000064. Decide each one.

### Workflow files

- GitHub runs the workflow files in `.github/workflows/` at the repo root, with a `.yml` or `.yaml` extension.
- Each step or job names an action in a `uses:` line, such as `actions/checkout@v4`.
- A ref can be a tag, a branch, or a 40-digit commit. Many repos pin a commit and add the tag as a comment, such as `# v4.1.1`.
- A `uses:` line can also name a local action (`./path`), a Docker image (`docker://`), or a reusable workflow (`owner/repo/.github/workflows/x.yml@ref`).
- OSV names the ecosystem `GitHub Actions`. `tj-actions/changed-files` has advisories with `ECOSYSTEM` ranges, such as fixed in `46.0.1`.
- OSV returns no advisory for a version query in this ecosystem. A query with the name alone returns every advisory.
- The purl reads `pkg:githubactions/owner/repo@ref`.
- The file search matches base names only. A workflow file has no fixed name.
