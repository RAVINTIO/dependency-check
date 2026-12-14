---
title: "Verification Report - 0000046-github-actions"
summary: "Acceptance criteria checked by scanning real workflow files."
---
# Verification Report - 0000046-github-actions

## Setup

The agent copied this repo's two workflow files into a scratch folder. It also wrote a workflow that uses `tj-actions/changed-files@v44` and a commit-pinned checkout, and one with a `uses:` line with no ref. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run and test | verified | This repo: 3 records across 2 files, named `actions/checkout` and `actions/setup-node`. `workflow-actions.test.mjs` covers local, Docker, and reusable lines |
| AC-2 pins | CLI run | verified | Commit pins with tag comments took `v4` and `v4.2.2` and were allowed. The `v44` tag pin got the 20-point pin warning |
| AC-3 action checks | CLI run | verified | `tj-actions/changed-files@v44` blocked on GHSA-mrrh-fwg8-r2c3, fixed in 46.0.1, exit 1. The SBOM lists `pkg:githubactions` URLs |
| NFR-102 fail closed | CLI run | verified | Exit 4 for a `uses:` line with no ref |
| NFR-101 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
