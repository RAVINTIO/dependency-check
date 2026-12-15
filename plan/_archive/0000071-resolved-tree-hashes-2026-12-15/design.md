# Design - 0000071-resolved-tree-hashes

## Feature
- Problem: resolved Maven and sbt records carry no hash.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000067-sbt-resolver-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000071-resolved-tree-hashes
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-128: As a JVM project owner, I see a SHA-256 hash for each resolved package whose jar sits in the local cache.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies. No network reads.
- Integrations: the local Maven and Coursier caches.

## Architecture Layer
- Latency target: one read per cached jar per resolver run.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the resolver hashes at most 5,000 jars per run.
- Security: the resolver hashes only paths under the Coursier cache that sbt prints, or under `~/.m2/repository`.
- Auth: none.
- Data classification: internal.
- Observability: a missing jar keeps the existing `integrity-missing` warn.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `jar-hashes.mjs`. After each resolver run, it appends one `dependency-check-sha256 {name}@{version} {hex}` line per cached jar.
- `parseMavenTree` and `parseSbtClasspath` read those lines into each record's integrity.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.50.0 to 0.51.0

## Rules

| Condition | Outcome |
|-----------|---------|
| An sbt classpath jar that exists | Its SHA-256 becomes the record integrity |
| A Maven record with `{artifact}-{version}.jar` in `~/.m2/repository` | Its SHA-256 becomes the record integrity |
| A jar missing from the cache | No hash, and the `integrity-missing` warn stays |
| Resolver text with no hash lines | The parsers read it as before |
| More than 5,000 jars | The resolver hashes the first 5,000 |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: local jar hashes for `--maven` and `--sbt`.
- Out: remote checksums. Jar downloads.
- Deferred: none.

## Assumptions
- The Maven local repo sits at `~/.m2/repository`. Impact if wrong: Maven records keep no hash.

## Risks
- A hash proves the cached jar, not the registry copy. Likelihood low, impact medium. The docs say the hash comes from the local cache.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-132 - Resolved hashes | ravintio-implement | Resolver post-step |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 10:53 PM UTC
