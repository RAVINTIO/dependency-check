# Design - 0000051-cpp-inventory

## Feature
- Problem: the scan finds no C++ manifest, so a C++ repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000050-haskell-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000051-cpp-inventory
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-100: As a repo owner, I see each package from `conan.lock`, `conanfile.txt`, or `vcpkg.json` in the report and the SBOM.
  - US-101: As a repo owner, I see licence and maintenance findings for C++ packages.
  - US-102: As a repo owner, I see that no C++ package got a vulnerability check, and none reads as a clean allow.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Port lookups send no credentials.
- Integrations: the GitHub contents endpoint, `raw.githubusercontent.com`, and deps.dev.

## Architecture Layer
- Latency target: at most 2 port requests per C++ package name, cached for the run.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies. A port body caps at 1,000,000 bytes.
- Security: package names must match `^[a-z0-9][a-z0-9._+-]*$` before they reach a port URL. Errors quote no input text.
- Auth: port lookups carry no token.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/cpp-manifests.mjs` and `lib/cpp-ports.mjs`. The not-assessed check joins `DEFAULT_CHECKS` in `score.mjs`, beside the decision rule. It changes `ecosystems.mjs`, `score.mjs`, `scan.mjs`, `checks/licence.mjs`, and `checks/maintenance-health.mjs`.
- The `conan` adapter has purl type `conan` and no OSV ecosystem. The `vcpkg` adapter has purl type `generic` and no OSV ecosystem.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `conan` and `vcpkg`. The data contract moves to 1.20.0.
- Version: 0.32.0 to 0.33.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A Conan ref `NAME/VERSION`, with optional `@user/channel`, `#rev`, or `%time` | One record named NAME at VERSION |
| A Conan 2 `requires` ref | Runtime record. `build_requires` and `python_requires` refs give dev records |
| A Conan 1 `graph_lock.nodes` entry with a `ref` | Runtime record. The root node with no `ref` gives none |
| A `conanfile.txt` ref under `[requires]` | Runtime record. `[tool_requires]` and `[build_requires]` refs give dev records |
| A `conanfile.txt` ref with a version range | No record. The note counts the skipped refs |
| A `vcpkg.json` dependency, as a name or an object with `name` | One runtime record |
| Its version | From `overrides`, then `version>=`, then `baseline-{12 hex}` of `builtin-baseline`, then `unpinned` |
| A `vcpkg.json` dependency marked `host` | Dev record |
| Any C++ record | Not direct, at depth 2, with no integrity |
| `integrity-missing` on a C++ record | A 0-point `info` finding: the files pin no package archive hash |
| `vulnerability-not-assessed` on a C++ record | A 0-point `warn` finding. `decide` lifts an `allow` to `warn` |
| `licence` on a C++ record | Judges the recipe or port licence. A failed or missing lookup judges no licence |
| `maintenance-health` on a C++ record | Archived and low-Scorecard findings from a GitHub homepage. No idle or maintainer rule |
| A Conan ref or vcpkg entry in another form | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: Conan lockfiles, `conanfile.txt`, and `vcpkg.json`. SBOM, licence, maintenance, hash, and not-assessed results.
- Out: `conanfile.py`, C++ advisories, and other Conan remotes or vcpkg registries.
- Deferred: vcpkg baseline resolution. Backlog entry.

## Assumptions
- ConanCenter and the vcpkg repo keep their recipe paths. Impact if wrong: the licence check reports no licence declared.

## Risks
- A vcpkg record without an override reads a baseline label, not a port version. Likelihood high, impact low. The docs say so, and a backlog entry covers baseline resolution.
- A package from another Conan remote gets the ConanCenter recipe of the same name. Likelihood low, impact medium. The docs name ConanCenter as the only source.
- The not-assessed floor turns every C++ package to `warn`. Likelihood high, impact low. The north star asks for it.

## Dependencies
- Upstream: GitHub REST API, `raw.githubusercontent.com`, and deps.dev.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-104 - C++ inventory | ravintio-implement | Readers for three file forms |
| REQ-105 - C++ licence and upkeep | ravintio-implement | Port client and check wiring |
| REQ-106 - Not-assessed mark | ravintio-implement | One check and one decision rule |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 06:36 AM UTC
