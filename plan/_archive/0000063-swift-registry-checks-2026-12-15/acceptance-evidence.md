---
title: "Acceptance Evidence - 0000063-swift-registry-checks"
summary: "Checks, security findings, and execution evidence for the Swift registry checks row."
---
# Acceptance Evidence - 0000063-swift-registry-checks

## Checks

- Clean-clone `npm test`: 1500 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-128 | `swift-registry.test.mjs` REQ-128 cases, `ecosystems.test.mjs` check lists |

## Security

No critical or high finding. Three low findings carry mitigations. Overall risk: low.

## Execution

- A `Package.resolved` scan against live deps.dev: `sparkle-project/sparkle` gave a licence warn, and `ra1028/former` gave a Scorecard warn.
- `gitlab.com/acme/lib` got no licence or maintenance finding.
- Not verifiable: a live failed deps.dev read. A test covers it.

## Docs edit pass

The changed docs added 52 lines, so a subagent ran the pass. It took 1 cycle with 1 edit. `prose-check` exit 0.
