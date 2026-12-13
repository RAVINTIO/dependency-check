# Design - 0000040-php

## Feature
- Problem: the scan finds no PHP lockfile, so a PHP repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000039-ruby-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000040-php
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-078: As a repo owner, I see each `composer.lock` package scanned, with direct and dev flags.
  - US-079: As a repo owner, I see Packagist advisories and `pkg:composer` SBOM entries for PHP packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: one extra contents call, for the `composer.json` companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the parser uses `JSON.parse`, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/composer-lock.mjs`. It changes `ecosystems.mjs` and `known-vulnerability.mjs`.
- The adapter has id `composer`, OSV ecosystem `Packagist`, and purl type `composer`.
- Composer records only SHA-1 digests, so each package keeps a null integrity.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `composer`. The data contract moves to 1.11.0.
- Version: 0.21.0 to 0.22.0

## Rules

| Condition | Outcome |
|-----------|---------|
| An entry in `packages` | One runtime record |
| An entry in `packages-dev` | One dev record |
| A name in `composer.json` `require` or `require-dev` | Direct, at depth 1 |
| No `composer.json` | No record reads direct, and the lockfile entry gets a note |
| `license` holds a list | The SPDX names joined with ` OR ` |
| `source.type` is `git` with no `dist` | `resolved` reads `git+url#reference` |
| A version that starts with `v` | The fix check reads it without the `v` |
| Text that is not JSON, or an entry with no string name or version | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `composer.lock` with `composer.json`. OSV, hash, and SBOM checks for PHP packages.
- Out: platform entries and SHA-1 digests.
- Deferred: licence and maintenance checks for PHP. Backlog entry.

## Assumptions
- `composer.json` sits beside `composer.lock`. Impact if wrong: no package reads direct.

## Risks
- Every registry package warns for a missing hash. Likelihood high, impact low. Composer verifies no strong hash, so the warning is true.
- A crafted `composer.json` names a package as direct. Likelihood low, impact low. Direct flags only order the report.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-082 - Composer lockfiles | ravintio-implement | JSON parser with a companion |
| REQ-083 - PHP checks | ravintio-implement | OSV ecosystem and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 11:52 PM UTC
