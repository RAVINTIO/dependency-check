# Design - 0000048-scala

## Feature
- Problem: the scan finds no Scala lockfile, so an sbt repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000047-elixir-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000048-scala
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-094: As a repo owner, I see each `build.sbt.lock` module scanned as a Maven package.
  - US-095: As a repo owner, I see Maven advisories, SHA-1 hash results, and dev flags for Scala packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `build.sbt.lock` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the parser uses `JSON.parse`, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/sbt-lock.mjs`. It changes `ecosystems.mjs`.
- The Maven adapter reads `build.sbt.lock` as a third lockfile name. Scala modules are Maven Central packages, so no new ecosystem id exists.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.17.0.
- Version: 0.29.0 to 0.30.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A dependency with `org`, `name`, and `version` | One Maven record named `org:name` |
| Every configuration of the dependency starts with `test` | Dev |
| Any record | Not direct, at depth 2. The lockfile entry notes that no direct flag exists |
| An artifact `hash` of `sha1:` and 40 hex digits | Integrity `sha1-` and the base64 digest, from the first such artifact |
| Text that is not JSON, a `lockVersion` other than 1, or a dependency with no `org`, `name`, or `version` | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `build.sbt.lock` version 1. Maven OSV, hash, and SBOM checks for Scala packages.
- Out: direct flags.
- Deferred: an sbt resolver for repos without the plugin. Backlog entry.

## Assumptions
- The plugin keeps `lockVersion` 1 for this format. Impact if wrong: a later format raises a lockfile error until an adapter update.

## Risks
- Most sbt repos do not use the plugin, so they get no report. Likelihood high, impact medium. The docs say so, and a backlog entry covers a resolver.
- A Scala suffix that OSV does not list goes unmatched. Likelihood low, impact medium. OSV names Maven packages by full artifact id.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-098 - sbt lockfiles | ravintio-implement | JSON parser for one file version |
| REQ-099 - Scala checks | ravintio-implement | Maven adapter routing and hash wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 06:17 AM UTC
