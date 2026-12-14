# Design - 0000045-dart

## Feature
- Problem: the scan finds no Dart lockfile, so a Dart or Flutter repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000044-swift-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000045-dart
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-088: As a repo owner, I see each `pubspec.lock` package scanned with its direct and dev flags.
  - US-089: As a repo owner, I see Pub advisories, hash results, and `pkg:pub` SBOM entries for Dart packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `pubspec.lock` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the reader splits lines with no regular expression that backtracks, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/pubspec-lock.mjs`. It changes `ecosystems.mjs`.
- The adapter has id `pub`, OSV ecosystem `Pub`, and purl type `pub`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `pub`. The data contract moves to 1.15.0.
- Version: 0.26.0 to 0.27.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `hosted` or `git` package | One record named by its key, with its `version` |
| `dependency` reads `direct main` or `direct overridden` | Direct runtime, depth 1 |
| `dependency` reads `direct dev` | Direct dev, depth 1 |
| `dependency` reads `transitive` | Runtime, not direct, depth 2 |
| A hosted `sha256` of 64 hex digits | Integrity `sha256-` and the base64 digest |
| A `git` package | Resolved `git+url#resolved-ref` |
| An `sdk` or `path` package | No record |
| No `packages` map, a block with no version, or an unknown source | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `pubspec.lock` hosted and git packages. OSV, hash, policy, and SBOM checks for Dart packages.
- Out: SDK and path packages, and a general YAML parser.
- Deferred: licence and maintenance checks for Dart. Backlog entry.

## Assumptions
- Pub writes `pubspec.lock` with two-space indents and one key per line. Impact if wrong: a hand-edited file raises a lockfile error.

## Risks
- A Dart library with no committed `pubspec.lock` gets no report. Likelihood high, impact medium. The docs say so.
- A hand-edited lockfile in another YAML form raises a lockfile error. Likelihood low, impact low. The scan exits 4 and names the file.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-092 - Pub lockfiles | ravintio-implement | Line reader for the pub YAML form |
| REQ-093 - Dart checks | ravintio-implement | OSV ecosystem, hash, and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 05:58 AM UTC
