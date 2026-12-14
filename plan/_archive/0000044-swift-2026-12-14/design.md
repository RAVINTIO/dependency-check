# Design - 0000044-swift

## Feature
- Problem: the scan finds no Swift lockfile, so a Swift repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000043-java-maven-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000044-swift
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-086: As a repo owner, I see each `Package.resolved` pin scanned, named by its repo URL.
  - US-087: As a repo owner, I see SwiftURL advisories and `pkg:swift` SBOM entries for Swift packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `Package.resolved` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the parser uses `JSON.parse`, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/swift-resolved.mjs`. It changes `ecosystems.mjs`.
- The adapter has id `swift`, OSV ecosystem `SwiftURL`, and purl type `swift`.
- Each record resolves to `git+url#revision`, so `integrity-missing` gives an `info` finding.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `swift`. The data contract moves to 1.14.0.
- Version: 0.25.0 to 0.26.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `remoteSourceControl` pin, or a version 1 pin | One record named by the URL host and path, in lowercase, with no `.git` |
| An `ssh` or `git@host:path` URL | The same name as its `https` form |
| A `registry` pin | One record named by its identity |
| A `localSourceControl` or `fileSystem` pin | No record |
| A pin with `state.version` | That version |
| A pin with only `state.revision` | The revision as the version |
| Any record | Runtime, not direct, at depth 2. The lockfile entry notes that no direct flag exists |
| Text that is not JSON, a version other than 1 to 3, or a pin with no URL or revision | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `Package.resolved` versions 1 to 3. OSV, hash, and SBOM checks for Swift packages.
- Out: direct flags, and local or file system pins.
- Deferred: licence and maintenance checks for Swift. Backlog entry.

## Assumptions
- OSV records SwiftURL names in lowercase. Impact if wrong: a mixed-case advisory name goes unmatched.

## Risks
- A Swift library with no committed `Package.resolved` gets no report. Likelihood high, impact medium. The docs say so.
- A mixed-case advisory name goes unmatched. Likelihood low, impact medium. The fix check also matches names without case.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-090 - SwiftPM lockfiles | ravintio-implement | JSON parser across file versions |
| REQ-091 - Swift checks | ravintio-implement | OSV ecosystem and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 12:19 AM UTC
