---
title: "Acceptance Evidence - 0000045-dart"
summary: "Checks, security findings, and execution evidence for the Dart row."
---
# Acceptance Evidence - 0000045-dart

## Checks

- Clean-clone `npm test`: 1387 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-092 | `pubspec-lock.test.mjs` REQ-092 cases |
| REQ-093 | `pubspec-lock.test.mjs` REQ-093 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- Flutter Gallery: 98 packages, all allowed. Exit 0.
- An `http` 0.12.0 pin: warned on GHSA-4rgh-jx4f-qfcq. Exit 0.
- A lockfile with no `packages` map: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 1 edit. `prose-check` exit 0.
