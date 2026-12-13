---
title: "Verification Report - 0000052-pnpm-yarn-berry"
summary: "Acceptance criteria checked by running the scanner on real pnpm and Yarn 2+ lockfiles."
---
# Verification Report - 0000052-pnpm-yarn-berry

## Setup

- The agent copied real lockfiles into four scratch folders, with no token in the environment.
- Each folder ran `dependency-check scan --path {dir} --no-source-diff --no-capability-diff --no-imports`.
- Samples:
  - the vite `pnpm-lock.yaml`, version 9.0
  - the Yarn Berry repo `yarn.lock` and `package.json`
  - a 2-line pnpm file with an anchor
  - the pnpm repo lockfile, from pnpm 11, version 13.0

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 find `pnpm-lock.yaml` | CLI run | verified | The vite folder lists `pnpm-lock.yaml` as scanned |
| AC-2 pnpm packages and flags | CLI run | verified | 1217 packages, 152 direct, 766 dev, exit 0 with 5 warns. A parse of Vue 3.2 and 3.3 files matched pnpm's own dev field for 1663 packages |
| AC-3 Yarn 2+ packages and flags | CLI run | verified | 1868 packages from 1926 entries, 16 direct, with the workspace note. Exit 1 from 8 OSV blocks, such as `minimist` 1.2.5 |
| AC-4 Yarn 2+ hash finding | Report read | verified | All 1868 packages hold one 0-point info `integrity-missing` finding with the Yarn 2+ reason |
| AC-5 unread reasons | CLI run | verified | The anchor file exits 4 with `YAML line 2: anchor is not supported`. The pnpm 11 file exits 4 with `pnpm lockfile version 13.0 is not supported` |
| NFR-073 calls | Test | verified | `pnpm-lock.test.mjs` AC-3 scans with no `package.json` read |
| NFR-074 speed | Test | verified | 5000 packages parse in under 1 second. The vite file parses in 43 ms |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
