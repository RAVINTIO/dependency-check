---
title: "Discovery - 0000053-yarn-workspace-manifests"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000053-yarn-workspace-manifests

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000069-stackage-snapshot-read-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #41) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.34.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0027 (npm lockfile forms and the workspace note), ADR-0046 (backlog split).
- Baseline: clean-clone `npm test`, 1434 passed, 0 failed.
- Backlog: this row closes entry 0000053.

### Yarn workspaces

- A classic `yarn.lock` holds no workspace entries. Each member's `package.json` names its own dependencies.
- The root `package.json` lists member folders in `workspaces`, as a list or under `workspaces.packages`. Globs such as `packages/*` and `!packages/skip` appear.
- `parseManifest` keeps only a workspace flag today. `yarn-lock.mjs` sets every dev flag false and adds a note when the flag is on.
- A GitHub-mode scan already holds every tree path. The local walk lists lockfiles only.
- `manifest.test.mjs` compares the whole manifest object, so a field added to it changes two tests.
