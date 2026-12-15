---
title: "Acceptance Evidence - 0000071-resolved-tree-hashes"
summary: "Checks, security findings, and execution evidence for the resolved tree hashes row."
---
# Acceptance Evidence - 0000071-resolved-tree-hashes

## Checks

- Clean-clone `npm test`: 1512 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-132 | `resolved-hashes.test.mjs` REQ-132 cases |

## Security

No critical or high finding. Four low findings carry mitigations or doc notes. Overall risk: low.

## Execution

- A real sbt run gave `log4j` 1.2.17 the SHA-256 of its cached jar, matching `sha256sum`.
- A real Maven run gave `commons-codec` 1.17.0 a SHA-256 integrity from `~/.m2/repository`.

## Docs edit pass

The changed docs added 83 lines, mostly two new ADRs, so a subagent ran the pass.
- Docs edit pass: 1 cycle, 1 edit (ADR-0065 Decision bullet split). prose-check exit 0.
