# Design - 0000042-java-gradle

## Feature
- Problem: the scan finds no Gradle lockfile, so a Gradle repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000041-dotnet-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000042-java-gradle
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-082: As a repo owner, I see each `gradle.lockfile` package scanned, with dev flags from its configurations.
  - US-083: As a repo owner, I see Maven advisories and `pkg:maven` SBOM entries for Java packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `gradle.lockfile` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the parser keeps records in a `Map` and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/gradle-lock.mjs`. It changes `ecosystems.mjs` and `sbom.mjs`.
- The adapter has id `maven`, OSV ecosystem `Maven`, and purl type `maven`. The next row reuses it.
- Each record keeps a null integrity, as the lockfile holds no hash.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `maven`. The data contract moves to 1.13.0.
- Version: 0.23.0 to 0.24.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `group:artifact:version=configurations` line | One record named `group:artifact` |
| Every configuration of a line starts with `test` | Dev |
| Any other configuration on the line | Runtime |
| A blank, `#`, or `empty=` line | No record |
| Any record | Not direct, at depth 2. The lockfile entry notes that no direct flag exists |
| A `maven` record in the SBOM | `pkg:maven/group/artifact@version` |
| Any other line | `LockfileError` with the line number |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `gradle.lockfile`. OSV, hash, and SBOM checks for Java packages.
- Out: direct flags, buildscript and settings lockfiles, and verification metadata hashes.
- Deferred: licence and maintenance checks for Java. Backlog entry.

## Assumptions
- A `test*` configuration name marks a test-only classpath. Impact if wrong: a package reads dev by mistake.

## Risks
- A Gradle repo with no lockfile gets no report. Likelihood high, impact medium. Locking is opt-in, and the docs say so.
- Every registry package warns for a missing hash. Likelihood high, impact low. The lockfile holds no hash, so the warning is true.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-086 - Gradle lockfiles | ravintio-implement | Line parser with configuration flags |
| REQ-087 - Java checks | ravintio-implement | OSV ecosystem and Maven purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 12:05 AM UTC
