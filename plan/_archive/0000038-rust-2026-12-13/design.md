# Design - 0000038-rust

## Feature
- Problem: the scan finds no Rust lockfile, so a Rust repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000037-go-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000038-rust
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-074: As a repo owner, I see each `Cargo.lock` crate scanned, with direct flags and checksums.
  - US-075: As a repo owner, I see crates.io advisories and `pkg:cargo` SBOM entries for Rust crates.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `Cargo.lock` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the TOML subset reader keeps maps with no prototype.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/cargo-lock.mjs`. It changes `ecosystems.mjs` and the known-vulnerability check.
- The adapter has id `cargo`, OSV ecosystem `crates.io`, and purl type `cargo`.
- A checksum becomes an SRI `sha256-` token through `sriOf`, so the SBOM lists it.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `cargo`. The data contract moves to 1.9.0.
- Version: 0.19.0 to 0.20.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A package with no `source` | A workspace member. No record. Its dependencies read direct |
| A package with a `registry+` source | One record, resolved to its source |
| A package with a `git+` source | One record, resolved to its source, with no checksum |
| A dependency entry `name` | The only package of that name |
| A dependency entry `name version` or with a source | That version of the package |
| `checksum` or a version 1 `[metadata]` checksum | The record hash |
| Any crate | Runtime. `Cargo.lock` does not mark dev |
| `version` above 4 | `LockfileError` |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `Cargo.lock` versions 1 to 4. OSV, hash, and SBOM checks for crates.
- Out: dev and build flags, and yanked crate detection.
- Deferred: licence and maintenance checks for Rust. Backlog entry.

## Assumptions
- Every Cargo lockfile fits the TOML subset. Impact if wrong: the file reads unread with exit 4.

## Risks
- A dev-only crate reads runtime, so its advisories weigh in full. Likelihood high, impact low. Runtime is the strict side.
- A later Cargo lockfile version changes fields. Likelihood low, impact medium. An unknown version fails closed.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-078 - Cargo lockfiles | ravintio-implement | Parser over the TOML subset reader |
| REQ-079 - Rust checks | ravintio-implement | OSV ecosystem and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 11:38 PM UTC
