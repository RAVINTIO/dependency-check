---
title: "Acceptance Evidence - 0000061-java-registry-checks"
summary: "Checks, security findings, and execution evidence for the Java registry checks row."
---
# Acceptance Evidence - 0000061-java-registry-checks

## Checks

- Clean-clone `npm test`: 1497 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-126 | `java-registry.test.mjs` REQ-126 cases, `ecosystems.test.mjs` check lists |
| REQ-127 | `java-registry.test.mjs` REQ-127 cases, `gradle-lock.test.mjs:47` |

## Security

No critical or high finding. Four low findings carry mitigations. Overall risk: low.

## Execution

- A `gradle.lockfile` scan against live deps.dev: `guava` took its hash from the verification file. `itextpdf` gave a licence warn and a Scorecard warn.
- With the verification file removed, every package warned on its hash and the report held no note.
- Not verifiable: a live deprecated Maven version. A test covers it.

## Docs edit pass

The changed docs added 54 lines, so a subagent ran the pass. It took 1 cycle with 4 edits. `prose-check` exit 0.
