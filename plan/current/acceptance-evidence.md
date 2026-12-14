---
title: "Acceptance Evidence - 0000044-swift"
summary: "Checks, security findings, and execution evidence for the Swift row."
---
# Acceptance Evidence - 0000044-swift

## Checks

- Clean-clone `npm test`: 1382 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-090 | `swift-resolved.test.mjs` REQ-090 cases |
| REQ-091 | `swift-resolved.test.mjs` REQ-091 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- SwiftLint: 9 packages, all allowed. Exit 0.
- A `swift-nio` 2.0.0 pin: blocked on 5 advisories. Exit 1.
- A lockfile with `version` 4: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 2 edits. `prose-check` exit 0.
