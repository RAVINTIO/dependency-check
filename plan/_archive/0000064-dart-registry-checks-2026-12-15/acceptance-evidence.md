---
title: "Acceptance Evidence - 0000064-dart-registry-checks"
summary: "Checks, security findings, and execution evidence for the Dart registry checks row."
---
# Acceptance Evidence - 0000064-dart-registry-checks

## Checks

- Clean-clone `npm test`: 1503 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-129 | `dart-registry.test.mjs` REQ-129 cases, `ecosystems.test.mjs` check lists |

## Security

No critical or high finding. Four low findings, one left open by design. Overall risk: low.

## Execution

- A `pubspec.lock` scan against live pub.dev: `pedantic` gave the discontinued warn, and `iconsax` gave a licence warn.
- The git package `fork` got no licence or maintenance finding.
- Not verifiable: a live failed pub.dev read. A test covers it.

## Docs edit pass

The changed docs added 54 lines, so a subagent ran the pass. It took 1 cycle with 1 edit. `prose-check` exit 0.
