# Design - 0000080-maven-central-checksums

## Feature
- Problem: Maven and sbt jar hashes never meet Maven Central, so a tampered cached jar passes.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000079-depsdev-reputation-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000080-maven-central-checksums
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-137: As a Java or Scala project owner, I see a block when a resolved jar differs from Maven Central.
  - US-138: As a Java or Scala project owner, I see each resolved jar carry a SHA-1 hash that Maven Central can confirm.
- Acceptance criteria confirmed: 4 (AC-1 to AC-4 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: Maven Central checksum files on `repo1.maven.org`.

## Architecture Layer
- Latency target: one checksum read per hashed Maven record, cached per run.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the client sends only Maven coordinates that pass a strict pattern.
- Auth: none.
- Data classification: internal.
- Observability: a failed read gives an `info` registry-identity finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `jar-hashes.mjs` hashes each jar with SHA-256 and SHA-1. A hash line gains an optional SHA-1 field.
- `registry-data.mjs` gains `createMavenCentralDataClient` with a `hashes` method.
- `MAVEN` joins `IDENTITY_ECOSYSTEMS`. `scan.mjs` passes the identity check a map with the Maven Central client for `maven`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays as it is.
- Version: 0.59.0 to 0.60.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A Maven record with an SRI hash | Read its `.jar.sha1` file |
| SHA-1 differs | Block at 100 points |
| No `.jar.sha1` file | `info`: version not found on Maven Central |
| No SHA-1 on the record | `info`: no hash algorithm shared |
| A failed read | `info`: lookup failed |
| No hash on the record | No read, no finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: SHA-1 jar hashes. A Maven Central client. The identity check for Maven records.
- Out: fetching uncached jars, and packagings other than `.jar`.
- Deferred: none.

## Assumptions
- Maven Central keeps a `.jar.sha1` file beside each jar. Impact if wrong: a record gets an `info` finding.

## Risks
- A private repository republishes a Central coordinate with other bytes. Likelihood low, impact medium. The block is correct, as the bytes differ from the public release.
- Maven Central rate-limits the reads. Likelihood low, impact low. A failed read gives an `info` finding only.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-141 - Maven Central checksums | ravintio-implement | Hasher, client, and check wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 16 Dec 2026 @ 09:09 PM UTC
