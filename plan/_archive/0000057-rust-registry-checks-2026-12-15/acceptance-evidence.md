---
title: "Acceptance Evidence - 0000057-rust-registry-checks"
summary: "Checks, security findings, and execution evidence for the Rust registry checks row."
---
# Acceptance Evidence - 0000057-rust-registry-checks

## Checks

- Clean-clone `npm test`: 1479 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-122 | `rust-registry.test.mjs` REQ-122 cases, `ecosystems.test.mjs` check lists |

## Security

No critical or high finding. Three low findings carry mitigations. Overall risk: low.

## Execution

- A `Cargo.lock` scan against live deps.dev: yanked `serde_derive` 1.0.31 gave the deprecated warn, and `ring` 0.16.20 gave a licence warn. `serde` gave no licence finding.
- Not verifiable: a live failed deps.dev read. A test covers it.

## Docs edit pass

The changed docs added 49 lines, so a subagent ran the pass. It took 1 cycle with 2 edits, in `dependency-graph.md` and `maintenance-checks.md`. `prose-check` exit 0.
