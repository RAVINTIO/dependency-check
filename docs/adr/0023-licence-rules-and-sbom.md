---
title: "ADR 0023: Licence rules and SBOM"
summary: "How the scanner weighs each package licence and writes a CycloneDX SBOM per repo."
status: "accepted"
component: "scanner"
version: "0.12.0"
---
# ADR-0023 - Licence rules and SBOM

**Feature:** 0000011-licence-sbom
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T03:38:13Z

## Context

A team must know that it may use each dependency, and it must keep an inventory. The npm CLI copies the `license` field of a package into its lockfile entry. The packument holds the licence of every release. The scanner keeps no state between scans.

## Decision

- The licence comes from the lockfile entry, else from the registry. A small parser reads SPDX expressions with no dependency.
- OR takes the best branch, and AND takes the worst part. WITH drops the exception.
- A licence on the permissive approved list passes. Weak copyleft, such as LGPL and MPL, adds 10 points. Any other licence adds 20.
- A missing, custom, or unparsable licence adds 10 points. `UNLICENSED` adds 20.
- A licence off the approved list adds 10 more points if the previous release had an approved licence.
- `--allow-licence ID` adds an id to the approved list for the run.
- Report package entries gain `license` and `integrity` fields. The change is additive.
- The CLI writes a CycloneDX 1.5 JSON SBOM per scanned repo, unless `--no-sbom` stops it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| An SPDX parser library | Full grammar | Breaks ADR-0002 | The npm licence field uses a small part of the grammar |
| Block on a copyleft licence | Strong policy | A team's policy may allow it | A warn asks for review, and the flag adds ids |
| SPDX SBOM output | Another standard | A second writer | The roadmap row names CycloneDX |
| A policy file | Many settings at once | A file format to design | The policy row covers a policy file |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the licence parser, the `licence` check, the SBOM writer, and 2 flags. Package entries gain 2 fields. |

## Consequences

**Positive:**
- A GPL or unlicensed package warns.
- Each scan leaves an SBOM per repo.

**Negative:**
- Sharp's LGPL platform packages add 10 points each.

**Risks:**
- The default lists may differ from a team's policy (R-071).

## Related ADRs

- ADR-0013 - report files never replace a file
- ADR-0020 - the previous release
