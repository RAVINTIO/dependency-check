---
title: "Discovery - 0000011-licence-sbom"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000011-licence-sbom

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000010-reputation-2026-12-13` |
| Git pre-flight | `feat/0000011-licence-sbom starts at origin/main (PR #16) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.11.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004 to 0000010 and 0000033: the registry, name, provenance, source, maintenance, release, capability, and reputation checks.
- Constraining ADRs:
  - ADR-0002: zero dependencies
  - ADR-0003 and ADR-0013: report files use a temp file, a link, mode 0600, and never replace a file
  - ADR-0019: weak signs never warn alone
  - ADR-0020: the previous release
- Component map: one component, `scanner`, owns the scan report files. An SBOM file joins them.
- Baseline: clean-clone `npm test`, 1064 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. None touches licences, so each stays open for a later row.
- npm writes a `license` field into each lockfile v2 and v3 package entry. 565 of 566 entries in the probe lockfile carry one.
- The probe lockfile licences:
  - permissive: MIT 395, ISC 68, Apache-2.0 51, BSD-2-Clause 13, BSD-3-Clause 12, and a few BlueOak, 0BSD, CC0, and Unlicense
  - weak copyleft: LGPL-3.0-or-later on 14 sharp platform packages, alone or in an AND expression
  - data and docs: CC-BY-4.0 on caniuse-lite, CC-BY-3.0 on spdx-exceptions, Python-2.0 on argparse
  - OR expressions: `(MIT OR CC0-1.0)` and `(AFL-2.1 OR BSD-3-Clause)`
  - 1 entry with no licence
- The packument keeps each version's `license`, so the previous release's licence costs no request.
- Report package entries hold no hash and no licence today. A CycloneDX SBOM needs both.
- CycloneDX 1.5 JSON takes a `purl`, `hashes` with `SHA-512` content in hex, and `licenses` as an SPDX `expression` or a `license` id.
