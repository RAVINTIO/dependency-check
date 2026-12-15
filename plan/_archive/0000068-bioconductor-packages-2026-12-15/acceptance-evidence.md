---
title: "Acceptance Evidence - 0000068-bioconductor-packages"
summary: "Checks, security findings, and execution evidence for the Bioconductor row."
---
# Acceptance Evidence - 0000068-bioconductor-packages

## Checks

- Clean-clone `npm test`: 1446 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-111 | `bioconductor.test.mjs` REQ-111 cases, `renv-lock.test.mjs` |
| REQ-112 | `bioconductor.test.mjs` REQ-112 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- An R project with two Bioconductor packages: both read `bioconductor`, with `pkg:bioconductor` SBOM URLs. Exit 0.
- A live OSV query under `Bioconductor` returned no error.

## Docs edit pass

The changed docs added under 30 lines. The agent ran the pass inline in 1 cycle with 0 edits. `prose-check` exit 0.
