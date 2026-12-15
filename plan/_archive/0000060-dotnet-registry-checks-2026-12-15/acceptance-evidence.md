---
title: "Acceptance Evidence - 0000060-dotnet-registry-checks"
summary: "Checks, security findings, and execution evidence for the .NET registry checks row."
---
# Acceptance Evidence - 0000060-dotnet-registry-checks

## Checks

- Clean-clone `npm test`: 1490 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-125 | `dotnet-registry.test.mjs` REQ-125 cases, `ecosystems.test.mjs` check lists |

## Security

No critical or high finding. Three low findings carry mitigations. Overall risk: low.

## Execution

- A `packages.lock.json` scan against live deps.dev: `Microsoft.Azure.KeyVault` 3.0.5 gave the deprecated warn, and `iTextSharp` gave a licence warn. `Newtonsoft.Json` got the allow decision.
- Not verifiable: a live failed deps.dev read. A test covers it.

## Docs edit pass

The changed docs added 47 lines, so a subagent ran the pass. It took 1 cycle with 0 edits. `prose-check` exit 0.
