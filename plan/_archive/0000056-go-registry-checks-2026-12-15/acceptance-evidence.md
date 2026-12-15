---
title: "Acceptance Evidence - 0000056-go-registry-checks"
summary: "Checks, security findings, and execution evidence for the Go registry checks row."
---
# Acceptance Evidence - 0000056-go-registry-checks

## Checks

- Clean-clone `npm test`: 1476 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-121 | `go-registry.test.mjs` REQ-121 cases, `pypi-registry.test.mjs` through the shared `infos` map, `ecosystems.test.mjs` check lists |

## Security

No critical or high finding. Four low findings carry mitigations. Overall risk: low.

## Execution

- A `go.mod` scan against live deps.dev: `hashicorp/terraform` gave the weak copyleft warn, and `golang/protobuf` v1.5.4 gave the deprecated warn. `gin-gonic/gin` gave no licence finding.
- Not verifiable: a live failed deps.dev read. A test covers it.

## Docs edit pass

The changed docs added 56 lines, so a subagent ran the pass. It took 1 cycle with 1 edit, in ADR-0054. `prose-check` exit 0.
