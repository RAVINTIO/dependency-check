---
title: "Acceptance Evidence - 0000070-vcpkg-baseline-resolution"
summary: "Checks, security findings, and execution evidence for the vcpkg baseline row."
---
# Acceptance Evidence - 0000070-vcpkg-baseline-resolution

## Checks

- Clean-clone `npm test`: 1452 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-113 | `vcpkg-baseline.test.mjs` REQ-113 cases |
| REQ-114 | `vcpkg-baseline.test.mjs` REQ-114 cases, `stackage.test.mjs` |

## Security

No critical or high finding. Overall risk: low.

## Execution

- A manifest at vcpkg tag 2024.01.12: three ports read live baseline versions, one kept its minimum, and one unknown port kept its label. Exit 0.
- A manifest at a zero commit: HTTP 404, labels kept, and the note names the cause. Exit 0.

## Docs edit pass

The changed docs added under 30 lines. The agent ran the pass inline in 1 cycle with 0 edits. `prose-check` exit 0.
