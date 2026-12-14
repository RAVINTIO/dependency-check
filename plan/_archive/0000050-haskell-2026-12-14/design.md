# Design - 0000050-haskell

## Feature
- Problem: the scan finds no Haskell lockfile, so a Haskell repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000049-r-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000050-haskell
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-098: As a repo owner, I see each package pinned in `cabal.project.freeze` or `stack.yaml.lock` scanned.
  - US-099: As a repo owner, I see Hackage advisories and `pkg:hackage` SBOM entries for Haskell packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. neither file needs a companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the reader reads lines with anchored patterns, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/hackage-lock.mjs`. It changes `ecosystems.mjs` and `score.mjs`.
- The adapter has id `hackage`, OSV ecosystem `Hackage`, and purl type `hackage`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `hackage`. The data contract moves to 1.19.0.
- Version: 0.31.0 to 0.32.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A freeze `constraints` item `any.NAME ==VERSION` or `NAME ==VERSION` | One record named NAME at VERSION |
| A freeze item that sets flags, or reads `installed` | No record |
| A Stack `completed` item with `hackage: NAME-VERSION@...` | One record, split at the last hyphen before the version |
| A Stack `completed` item with `git`, `commit`, `name`, and `version` | One record, with resolved `git+{url}#{commit}` |
| A Stack `completed` item of another kind, such as `url` or `archive` | No record |
| Any record | Runtime, not direct, at depth 2, with no integrity. The lockfile entry notes what the file omits |
| `integrity-missing` on a Hackage record with no resolved URL | A 0-point `info` finding: the files pin no package archive hash |
| A freeze item in another form, or a Stack Hackage value with no version | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `cabal.project.freeze` pins and `stack.yaml.lock` Hackage and git packages. OSV, hash, and SBOM results.
- Out: direct flags, flag settings, and boot packages.
- Deferred: Stackage snapshot packages. Backlog entry.

## Assumptions
- Cabal and Stack write these files in the forms the discovery shows. Impact if wrong: a hand-edited file raises a lockfile error.

## Risks
- A Stack project gets no record for its snapshot packages. Likelihood high, impact medium. The lockfile note and the docs say so, and a backlog entry covers snapshot reads.
- A hand-edited freeze file in another form raises a lockfile error. Likelihood low, impact low. The scan exits 4 and names the file.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-102 - Haskell lockfiles | ravintio-implement | Line readers for two file forms |
| REQ-103 - Haskell checks | ravintio-implement | OSV ecosystem, hash finding, and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 06:27 AM UTC
