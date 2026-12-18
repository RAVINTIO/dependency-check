---
title: "Discovery - 0000085-vex-output"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000085-vex-output

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000084-sarif-output-2026-12-18` |
| Git pre-flight | `the branch starts at origin/main (PR #75) plus the record and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.64.0`.
- Constraining ADRs: ADR-0002 (zero runtime dependencies), ADR-0006 to ADR-0008 (advisory object, KEV, and EPSS), ADR-0023 (CycloneDX SBOM), ADR-0080 (SARIF output).
- Baseline: clean-clone `npm test`, 1557 passed, 0 failed.
- Backlog: none open. This row comes from goal item 2.
- Repo instructions: none.

### Advisory data today

- A `known-vulnerability` finding carries an `advisory` with `id`, `aliases`, `severity`, `fixedIn`, `url`, `cves`, `epss`, and `kev`.
- The severity is a GitHub label, `MALICIOUS`, or `UNKNOWN`.
- The SBOM writer builds a purl per package with `purlOf`, which the module does not export.
- CycloneDX 1.5 VEX states are `resolved`, `resolved_with_pedigree`, `exploitable`, `in_triage`, `false_positive`, and `not_affected`.
