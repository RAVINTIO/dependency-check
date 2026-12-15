---
title: "Acceptance Evidence - 0000055-pypi-registry-checks"
summary: "Checks, security findings, and execution evidence for the PyPI registry checks row."
---
# Acceptance Evidence - 0000055-pypi-registry-checks

## Checks

- Clean-clone `npm test`: 1472 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 1. Two scan tests counted the unread lockfile names.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-119 | `pypi-registry.test.mjs` REQ-119 cases, `ecosystems.test.mjs` check lists |
| REQ-120 | `pypi-registry.test.mjs` REQ-120 cases, `ecosystems.test.mjs` names, `scan.test.mjs` truncated-tree cases |

## Security

No critical or high finding. Five low findings carry mitigations. Overall risk: low.

## Execution

- A `pdm.lock` scan against live PyPI: `chardet` and `pycrypto` gave licence warns, and `requests` 2.32.0 gave the yanked warn.
- A `pylock.toml` scan: 2 records with hashes, and `requests` reads direct.
- Not verifiable: a live failed PyPI read. A test covers it.

## Docs edit pass

The changed docs added 60 lines, so a subagent ran the pass. It took 1 cycle with 3 edits, in `maintenance-checks.md`, `dependency-graph.md`, and ADR-0053. `prose-check` exit 0.
