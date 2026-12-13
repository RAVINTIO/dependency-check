# Design - 0000039-ruby

## Feature
- Problem: the scan finds no Ruby lockfile, so a Ruby repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000038-rust-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000039-ruby
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-076: As a repo owner, I see each `Gemfile.lock` gem scanned, with direct flags and checksums.
  - US-077: As a repo owner, I see RubyGems advisories and `pkg:gem` SBOM entries for Ruby gems.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `Gemfile.lock` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the parser keeps records in a `Map` and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/gemfile-lock.mjs`. It changes `ecosystems.mjs`.
- The adapter has id `gem`, OSV ecosystem `RubyGems`, and purl type `gem`.
- Each platform checksum of a version becomes an SRI `sha256-` token through `sriOf`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `gem`. The data contract moves to 1.10.0.
- Version: 0.20.0 to 0.21.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A 4-space spec line in a `GEM` section | One record, resolved to the section `remote` |
| A 4-space spec line in a `GIT` section | One record, resolved to `git+remote#revision`, with no checksum |
| A 4-space spec line in a `PATH` section | No record. Its dependencies read direct |
| `name (version-platform)` | The same record as `name (version)` |
| A name in `DEPENDENCIES`, with or without `!` | Direct |
| A `CHECKSUMS` line `name (version[-platform]) sha256=hex` | Adds a hash to that record |
| Any gem | Runtime. `Gemfile.lock` does not mark groups |
| A spec line that does not match `name (version)` | `LockfileError` with the line number |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `Gemfile.lock`. OSV, hash, and SBOM checks for gems.
- Out: dev and test groups, and `gems.locked`.
- Deferred: licence and maintenance checks for Ruby. Backlog entry.

## Assumptions
- A gem version holds no `-`, so the first `-` starts the platform. Impact if wrong: a version reads short.

## Risks
- A dev-only gem reads runtime, so its advisories weigh in full. Likelihood high, impact low. Runtime is the strict side.
- A lockfile with no `CHECKSUMS` warns on every registry gem. Likelihood high, impact low. The warning is true.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-080 - Bundler lockfiles | ravintio-implement | Section and indent parser |
| REQ-081 - Ruby checks | ravintio-implement | OSV ecosystem and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 11:44 PM UTC
