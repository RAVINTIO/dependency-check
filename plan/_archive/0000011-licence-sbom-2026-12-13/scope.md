---
title: "Scope - licence-sbom"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.12.0"
---
# Scope - licence-sbom

**Feature:** 0000011-licence-sbom
**Version:** 0.12.0

## In Scope
- Licence data from the lockfile and the registry, and an SPDX expression parser.
- Licence rules, the approved and review lists, and the `--allow-licence` flag.
- `license` and `integrity` on report package entries.
- A CycloneDX 1.5 JSON SBOM per scanned repo, and the `--no-sbom` flag.

## Out of Scope
- Licence text inside tarballs.
- State between scans.
- SPDX SBOM output.
- An availability target for a local CLI.

## Deferred
- None.
