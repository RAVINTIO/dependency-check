# Design - 0000047-elixir

## Feature
- Problem: the scan finds no Elixir lockfile, so an Elixir repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000046-github-actions-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000047-elixir
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-092: As a repo owner, I see each `mix.lock` package scanned under its Hex name.
  - US-093: As a repo owner, I see Hex advisories, hash results, and `pkg:hex` SBOM entries for Elixir packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `mix.lock` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the reader matches each entry line with anchored patterns, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/mix-lock.mjs`. It changes `ecosystems.mjs`.
- The adapter has id `hex`, OSV ecosystem `Hex`, and purl type `hex`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `hex`. The data contract moves to 1.17.0.
- Version: 0.28.0 to 0.29.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `:hex` entry | One record named by the package atom in the tuple, with its version |
| A `:hex` entry with an outer hash of 64 hex digits | Integrity `sha256-` and the base64 digest |
| A `:git` entry | One record named by its key, with the commit as the version and resolved `git+url#commit` |
| Any record | Runtime, not direct, at depth 2. The lockfile entry notes that no direct flag exists |
| Text with no `%{` map, an entry line in another form, or an entry of an unknown kind | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `mix.lock` Hex and git entries. OSV, hash, and SBOM checks for Elixir packages.
- Out: direct flags, and a general Elixir term parser.
- Deferred: licence and maintenance checks for Elixir. Backlog entry.

## Assumptions
- Mix writes each `mix.lock` entry on one line. Impact if wrong: a hand-edited file raises a lockfile error.

## Risks
- An Elixir library with no committed `mix.lock` gets no report. Likelihood high, impact medium. The docs say so.
- A hand-edited lockfile with a multi-line entry raises a lockfile error. Likelihood low, impact low. The scan exits 4 and names the file.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-096 - Mix lockfiles | ravintio-implement | Line reader for Mix entries |
| REQ-097 - Elixir checks | ravintio-implement | OSV ecosystem, hash, and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 06:11 AM UTC
