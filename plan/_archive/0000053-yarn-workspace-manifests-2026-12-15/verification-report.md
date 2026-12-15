---
title: "Verification Report - 0000053-yarn-workspace-manifests"
summary: "Acceptance criteria checked by scanning a Yarn workspace folder with the CLI."
---
# Verification Report - 0000053-yarn-workspace-manifests

## Setup

The agent built a folder with a classic `yarn.lock`, a root `package.json` with `workspaces: ["packages/*"]`, and two members. The `web` member needs `left-pad` at runtime. The `api` member needs `minimist` as a dev package. The agent ran `dependency-check scan --path {dir} --no-source-diff --no-sbom` with no token. It then broke the `api` manifest and ran the scan again.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-109 AC-1 direct and dev | CLI run | verified | Note `2 workspace manifests read`. `left-pad` reads direct, not dev. `minimist` reads direct and dev |
| REQ-109 AC-2 glob forms | Test | verified | `workspaces.test.mjs` covers `*`, `**`, `!`, dot folders, and the `packages` object form |
| REQ-109 AC-3 own names | Test | verified | `mergeWorkspaces` drops member names from every list |
| REQ-110 AC-1 failed read | CLI run | verified | The broken manifest gave note `workspace manifests not read: dev flags unknown`, and no package read dev |
| REQ-110 AC-2 cap | Test | verified | 501 matches give no paths and the overflow flag |
| REQ-110 AC-3 wiring | CLI run | verified | As in REQ-109 AC-1 |
| NFR-115 stability | Test | verified | The full suite passed in a clean clone |
| NFR-116 bounded reads | Test | verified | As in REQ-110 AC-2 |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
