---
title: "Acceptance Evidence - 0000042-java-gradle"
summary: "Checks, security findings, and execution evidence for the Gradle row."
---
# Acceptance Evidence - 0000042-java-gradle

## Checks

- Clean-clone `npm test`: 1367 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-086 | `gradle-lock.test.mjs` REQ-086 cases |
| REQ-087 | `gradle-lock.test.mjs` REQ-087 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- A Gradle-written lockfile: 7 packages, 2 dev, and 5 with advisories. `log4j-core` and `jackson-databind` blocked. Exit 1.
- A line with no version: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 3 edits. `prose-check` exit 0.
