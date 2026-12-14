---
title: "Acceptance Evidence - 0000043-java-maven"
summary: "Checks, security findings, and execution evidence for the Maven row."
---
# Acceptance Evidence - 0000043-java-maven

## Checks

- Clean-clone `npm test`: 1376 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 1. A test expected direct names in the wrong order.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-088 | `maven-tree.test.mjs` REQ-088 cases |
| REQ-089 | `maven-tree.test.mjs` REQ-089 cases and `scan.test.mjs` REQ-089 AC-2 |

## Security

No critical or high finding. S-001 is medium: Maven can run repo build extensions, so the resolver runs only with `--maven`. Overall risk: low.

## Execution

- With `--maven`: 7 packages from a two-module project. `log4j-core` and `jackson-databind` blocked. Exit 1.
- Without `--maven`: the root `pom.xml` skipped with a reason that names the flag. Exit 4.
- An invalid `pom.xml`: skipped with `Maven resolver failed: exit 1`. Exit 4.
- Not verifiable: a GitHub-mode scan against a live repo, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 2 edits. `prose-check` exit 0.
