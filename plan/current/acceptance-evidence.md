---
title: "Acceptance Evidence - 0000066-hex-registry-checks"
summary: "Checks, security findings, and execution evidence for the Elixir registry checks row."
---
# Acceptance Evidence - 0000066-hex-registry-checks

## Checks

- Clean-clone `npm test`: 1506 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-130 | `hex-registry.test.mjs` REQ-129 cases, `ecosystems.test.mjs` check lists |

## Security

No critical or high finding. Four low findings, one left open by design. Overall risk: low.

## Execution

- A `mix.lock` scan against live hex.pm: `phoenix_html` 3.0.0 gave the retired warn, and `ejabberd` gave a licence warn.
- The git entry `fork` got no licence or maintenance finding.
- Not verifiable: a live failed hex.pm read. A test covers it.

## Docs edit pass

The changed docs added 53 lines, so a subagent ran the pass. It took 1 cycle with 4 edits. `prose-check` exit 0.
