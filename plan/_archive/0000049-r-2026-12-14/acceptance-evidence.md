---
title: "Acceptance Evidence - 0000049-r"
summary: "Checks, security findings, and execution evidence for the R row."
---
# Acceptance Evidence - 0000049-r

## Checks

- Clean-clone `npm test`: 1412 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-100 | `renv-lock.test.mjs` REQ-100 cases |
| REQ-101 | `renv-lock.test.mjs` REQ-101 cases |

## Security

No critical or high finding. R-128 accepts the medium finding S-004. Overall risk: low.

## Execution

- A schema-based lockfile: `commonmark` 0.2 warned on RSEC-2023-6. Exit 0.
- A lockfile with no `Packages` map: exit 4.
- Not verifiable: a real project lockfile and a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 2 edits. `prose-check` exit 0.
