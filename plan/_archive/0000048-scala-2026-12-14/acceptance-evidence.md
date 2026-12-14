---
title: "Acceptance Evidence - 0000048-scala"
summary: "Checks, security findings, and execution evidence for the Scala row."
---
# Acceptance Evidence - 0000048-scala

## Checks

- Clean-clone `npm test`: 1405 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-098 | `sbt-lock.test.mjs` REQ-098 cases |
| REQ-099 | `sbt-lock.test.mjs` REQ-099 cases |

## Security

No critical or high finding. R-125 accepts the medium finding S-004. Overall risk: low.

## Execution

- A plugin-format lockfile: `akka-http-core_2.13` 10.1.10 blocked on GHSA-3hw2-h67c-wq66. Exit 1.
- A lockfile with `lockVersion` 2: exit 4.
- Not verifiable: a real plugin lockfile and a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 1 edit. `prose-check` exit 0.
