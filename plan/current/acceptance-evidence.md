---
title: "Acceptance Evidence - 0000054-pnpm-11-lockfile"
summary: "Checks, security findings, and execution evidence for the pnpm 11 lockfile row."
---
# Acceptance Evidence - 0000054-pnpm-11-lockfile

## Checks

- Clean-clone `npm test`: 1311 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 1. An empty group marked the project document as an env document.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-072 | `pnpm-lock.test.mjs` REQ-072 AC-1 to AC-3 |

## Security

No critical or high finding. Overall risk: low.

## Execution

- The real `pnpm/pnpm` lockfile scans: 835 packages, 28 direct, 751 dev, exit 0.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

3 docs changed with under 30 added lines. Inline pass, 0 edits, 1 cycle. `prose-check` exit 0.
