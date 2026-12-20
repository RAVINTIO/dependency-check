# Design - 0000096-security-hardening

## Feature
- Problem: the security audit found a ReDoS in the sbt classpath parse, a symlink escape in local reads, and several low gaps.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000093-young-npm-malware-block-2026-12-19/` and code in `src/scanner/`)
- Feature ID: 0000096-security-hardening
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-152: As a scanner user, I scan a hostile repo without a stall, a read outside the root, or a token leak.
- Acceptance criteria confirmed: 6 (AC-1 to AC-6 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: unchanged.

## Architecture Layer
- Latency target: the sbt parse stays linear in its input.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: no read outside the `--path` root through a link. No token on a redirect. The scanner encodes or validates each URL part.
- Auth: unchanged.
- Data classification: public package metadata, plus local lockfiles.
- Observability: a skip reason for a symlinked lockfile.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `sbt-classpath.mjs`, `scan.mjs`, `lockfile-search.mjs`, `yarn-lock.mjs`, `cpp-ports.mjs`, `pubspec-lock.mjs`, `registry-data.mjs`, `repo-archive.mjs`, `github.mjs`, `source-tree.mjs`, `http-cache.mjs`, and `bin/dependency-check.mjs`.
- Tests: `security-hardening.test.mjs` holds one test group per criterion.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.72.0 to 0.73.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Local lockfile is a link | Skip with reason "is a symbolic link" |
| sbt entry over 4096 characters | Ignore the entry |
| Token-bearing GitHub read gets a redirect | The fetch throws, and the existing error path applies |
| Cache body passes its cap | Return the full body, store nothing |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the audit findings listed in the brief.
- Out: CI hardening (row 0000101).
- Deferred: none.

## Assumptions
- Node 22 supports `O_NOFOLLOW` on Linux and macOS. Impact if wrong: an `lstat` check replaces it.

## Risks
- A user keeps a lockfile as a deliberate link. Likelihood low, impact low. The skip reason names the cause.
- A registry API answers with a same-origin redirect. Likelihood low, impact low. Only GitHub calls with a token refuse redirects.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-156 - Security audit fixes | ravintio-implement | Parser, file, and fetch fixes with tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:02 PM UTC
