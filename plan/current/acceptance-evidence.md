---
title: "Acceptance Evidence - 0000050-haskell"
summary: "Checks, security findings, and execution evidence for the Haskell row."
---
# Acceptance Evidence - 0000050-haskell

## Checks

- Clean-clone `npm test`: 1419 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-102 | `hackage-lock.test.mjs` REQ-102 cases |
| REQ-103 | `hackage-lock.test.mjs` REQ-103 cases |

## Security

No critical or high finding. R-129 accepts the medium finding S-004. Overall risk: low.

## Execution

- The Stack project's own `stack.yaml.lock`: 24 records, with HSEC warnings. Exit 0.
- A written freeze file: `aeson` 2.0.0.0 warned on HSEC-2023-0001. Exit 0.
- A freeze file with a range constraint: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. The agent ran the pass inline in 1 cycle with 0 edits. `prose-check` exit 0.
