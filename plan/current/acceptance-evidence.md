---
title: "Acceptance Evidence - 0000069-stackage-snapshot-read"
summary: "Checks, security findings, and execution evidence for the Stackage snapshot row."
---
# Acceptance Evidence - 0000069-stackage-snapshot-read

## Checks

- Clean-clone `npm test`: 1434 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-107 | `stackage.test.mjs` REQ-107 cases, `hackage-lock.test.mjs` |
| REQ-108 | `stackage.test.mjs` REQ-108 cases |

## Security

No critical or high finding. R-135 accepts the medium finding S-006. Overall risk: low.

## Execution

- The Stack project's own files: 70 records, 55 direct, from the live snapshot. Exit 0.
- The same files with a wrong snapshot hash: 24 extra-deps, and a note that names the cause. Exit 0.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added fewer than 30 lines. The agent ran the pass inline in 1 cycle with 0 edits. `prose-check` exit 0.
