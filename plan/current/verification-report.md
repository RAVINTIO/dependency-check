---
title: "Verification Report - 0000054-pnpm-11-lockfile"
summary: "Acceptance criteria checked by scanning the real pnpm 11 lockfile."
---
# Verification Report - 0000054-pnpm-11-lockfile

## Setup

The agent copied the `pnpm/pnpm` lockfile into a scratch folder with no `package.json` and no token. It ran `dependency-check scan --path {dir} --no-source-diff --no-capability-diff --no-imports`.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 packages and integrity | CLI run | verified | Lockfile scanned, 835 packages, each with an integrity hash |
| AC-2 flags | CLI run | verified | 28 direct and 751 dev. Exit 0 with 5 warns and no block |
| AC-3 no record | Test | verified | `pnpm-lock.test.mjs` AC-3. No `node` record appears in the live report |
| NFR-077 calls | CLI run | verified | The folder holds no `package.json`, and the lockfile scanned with no note |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
