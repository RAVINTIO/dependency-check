---
title: "Acceptance Evidence - 0000067-sbt-resolver"
summary: "Checks, security findings, and execution evidence for the sbt resolver row."
---
# Acceptance Evidence - 0000067-sbt-resolver

## Checks

- Clean-clone `npm test`: 1509 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 1. Two scan tests counted each lockfile name, and the plan's impact scan missed them.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-131 | `sbt-resolver.test.mjs` REQ-131 cases, `scan.test.mjs:1782`, `ecosystems.test.mjs:24` |

## Security

No critical or high finding. One medium finding: sbt runs repo build code, behind the opt-in `--sbt`, as `--maven` does. Overall risk: medium.

## Execution

- A real sbt 1.10 run through `--sbt` resolved `scala-library` and `log4j` 1.2.17, and `log4j` got the block decision.
- Without `--sbt`, `build.sbt` skipped with the option named, and the module `core/build.sbt` gave no entry.
- With no `sbt` on `PATH`, the resolver gave a skip reason that names the program.
- Not verifiable: a live run past 600 seconds. The code path matches the Maven resolver.

## Docs edit pass

The changed docs added 64 lines, so a subagent ran the pass. It took 1 cycle with 0 edits. `prose-check` exit 0.
