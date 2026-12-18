---
title: "ADR 0080: SARIF output"
summary: "How a scan writes one SARIF 2.1.0 file per scanned repo."
status: "accepted"
component: "scanner"
version: "0.64.0"
---
# ADR-0080 - SARIF output

**Feature:** 0000084-sarif-output
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-18T02:21:33Z

## Context

No CI tool can read the scan's findings as alerts. GitHub code scanning reads SARIF 2.1.0. Each result needs a rule, a message, and a file location.

## Decision

- Each scanned repo gets one file, `{stem}-sarif-{slug}.sarif`, written the way the SBOM is (ADR-0023).
- Each check id becomes a rule. Each warn or block finding becomes a result at level `warning` or `error`. Info findings give no result.
- The location is the package's lockfile at line 1. A package with no lockfile path takes the repo's first scanned lockfile.
- `partialFingerprints` holds a SHA-256 of the ecosystem, name, version, check id, and reason.
- The files are on by default. `--no-sarif` skips them.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| One SARIF file for all repos | GitHub uploads one file per repo, and each repo has its own paths | Rejected |
| A result for info findings | Info findings would flood the alert list | Rejected |
| Off by default with `--sarif` | The SBOM is on by default, so the outputs stay alike | Rejected |

## Consequences

- A scan writes one more file per scanned repo.
- An owner uploads the file with the GitHub upload action.
