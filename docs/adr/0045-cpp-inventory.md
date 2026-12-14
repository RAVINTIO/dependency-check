---
title: "ADR 0045: C++ inventory"
summary: "How the scanner reads Conan and vcpkg files, checks C++ licences and upkeep, and marks C++ packages not assessed."
status: "accepted"
component: "scanner"
version: "0.33.0"
---
# ADR-0045 - C++ inventory

**Feature:** 0000051-cpp-inventory
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T06:37:59Z

## Context

ADR-0025 ships C++ as an inventory. No advisory feed covers Conan or vcpkg packages. Conan pins refs in `conan.lock` and lists them in `conanfile.txt`. vcpkg lists ports in `vcpkg.json` and pins them through overrides or a registry baseline commit. ConanCenter recipes and vcpkg port manifests declare a licence and a homepage.

## Decision

- A `conan` adapter reads `conan.lock` in its Conan 2 and Conan 1 forms, and `conanfile.txt`. Range refs in `conanfile.txt` give no record.
- A `vcpkg` adapter reads `vcpkg.json`. A version comes from `overrides`, then `version>=`, then a `baseline-` label of the baseline commit.
- Conan records take `pkg:conan` URLs. vcpkg has no purl type, so its records take `pkg:generic`.
- A port client reads each recipe or port from `raw.githubusercontent.com` with no credentials. The licence check judges its licence. The maintenance check reads the Scorecard of a GitHub homepage.
- A `vulnerability-not-assessed` default check gives each C++ record a 0-point `warn` finding. `decide` lifts an `allow` to `warn` when it holds that finding.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Give the not-assessed finding 20 points | Reaches `warn` at the default threshold only | Rejected: a raised threshold would turn it to `allow` |
| Resolve the vcpkg baseline through the registry's `baseline.json` | Exact versions, but a large network read per baseline | Deferred to a backlog entry |
| Use `pkg:vcpkg` | Shorter, but no purl spec defines it | Rejected |
| Read `conanfile.py` | Common, but it runs Python to declare requirements | Rejected |

## Consequences

- Conan and vcpkg projects get an SBOM, licence findings, and maintenance findings.
- Every C++ package reads `warn` or worse, with a finding that says why.
