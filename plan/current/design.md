# Design - 0000037-go

## Feature
- Problem: the scan finds no Go file, so a Go repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000036-python-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000037-go
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-072: As a repo owner, I see each `go.mod` module scanned, with direct flags and `go.sum` hashes.
  - US-073: As a repo owner, I see Go advisories for modules and the standard library, and `pkg:golang` SBOM entries.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: one extra contents call per `go.mod`, for its `go.sum`.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies to both files.
- Security: the parser reads lines with anchored patterns and keeps no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/go-mod.mjs`. It changes `ecosystems.mjs`, `score.mjs`, and the known-vulnerability check.
- The Go adapter has id `go`, OSV ecosystem `Go`, and purl type `golang`. Its lockfile is `go.mod`, and its companion is `go.sum`.
- The `h1:` hash stays as written in `integrity`. The SBOM writes no hash for it, as it covers a file tree.
- `integrity-missing` accepts an `h1:` hash on a Go record.
- Fix versions compare with the `v` prefix removed.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `go`. The data contract moves to 1.8.0.
- Version: 0.18.0 to 0.19.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `require path version` | One record. Direct unless the line ends in `// indirect`. Never dev |
| `replace path => ./dir` or `../dir` | The module gives no record |
| `replace path [version] => other version` | The record takes the new path and version |
| `toolchain goX.Y.Z` | One direct `stdlib` record at `vX.Y.Z` |
| `go X.Y[.Z]` with no `toolchain` | One direct `stdlib` record at that version |
| A `go.sum` line `path version h1:hash` | The hash of that record |
| A missing or unreadable `go.sum` | No record has a hash. The entry carries a note |
| A Go record with an `h1:` hash | `integrity-missing` gives no finding |
| The `stdlib` record | `integrity-missing` gives no finding |
| A line outside the known directives | `LockfileError` with the line number |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `go.mod`, `go.sum`, and the standard library record. OSV, hash, and SBOM checks for Go.
- Out: `go.work`, `vendor/modules.txt`, and `govulncheck` reachability.
- Deferred: licence and maintenance checks for Go. Backlog entry.

## Assumptions
- A `go.mod` from Go 1.17 on lists the whole build graph. Impact if wrong: an older file misses indirect modules.

## Risks
- A pre-1.17 `go.mod` omits indirect modules. Likelihood medium, impact medium. The direct modules still scan.
- A Go pseudo-version compares out of order in a fix hint. Likelihood low, impact low. The advisory still shows.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-076 - Go modules | ravintio-implement | Line parser for `go.mod` and `go.sum` |
| REQ-077 - Go checks | ravintio-implement | Hash rule, fix compare, and OSV wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 11:31 PM UTC
