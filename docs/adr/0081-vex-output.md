---
title: "ADR 0081: CycloneDX VEX output"
summary: "How a scan writes one CycloneDX 1.5 VEX file per scanned repo."
status: "accepted"
component: "scanner"
version: "0.65.0"
---
# ADR-0081 - CycloneDX VEX output

**Feature:** 0000085-vex-output
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-18T02:27:32Z

## Context

The SBOM lists packages but no vulnerability state. VEX readers need a state for each advisory. The scanner holds advisory data with KEV and EPSS, but it reads no call paths.

## Decision

- Each scanned repo gets one file, `{stem}-vex-{slug}.cdx.json`, written the way the SBOM is.
- Each advisory id becomes one vulnerability. Its `affects` list names each package purl it hits.
- A KEV listing or a malware label gives state `exploitable`. Any other advisory gives `in_triage`.
- A fixed version gives response `update` and an upgrade advice. No fixed version gives `can_not_fix`.
- The files are on by default. `--no-vex` skips them.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| VEX inside the SBOM file | Readers often load the SBOM and VEX apart, and the SBOM stays stable across advisory changes | Rejected |
| OpenVEX format | The scanner already writes CycloneDX, so one format serves both files | Rejected |
| State `not_affected` for allowed packages | An allowlist entry records a policy choice, not a code path finding | Rejected |

## Consequences

- A scan writes one more file per scanned repo.
- A reviewer triages each `in_triage` entry in the VEX reader.
