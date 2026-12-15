# Design - 0000069-stackage-snapshot-read

## Feature
- Problem: a Stack project's snapshot packages get no record.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000051-cpp-inventory-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000069-stackage-snapshot-read
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-103: As a repo owner, I see each direct dependency of a Stack project scanned at its snapshot version.
  - US-104: As a repo owner, I trust that the snapshot the scan read is the one the lockfile pins.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies. The snapshot fetch sends no credentials.
- Integrations: the GitHub contents endpoint and `raw.githubusercontent.com`.

## Architecture Layer
- Latency target: one snapshot fetch per snapshot URL, cached for the run.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: a snapshot body caps at 5,000,000 bytes.
- Security: the URL must start with `https://raw.githubusercontent.com/commercialhaskell/stackage-snapshots/`. The body must match the pinned size and SHA-256.
- Auth: the fetch carries no token.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/stackage.mjs`. It changes `hackage-lock.mjs`, `ecosystems.mjs`, and `scan.mjs`.
- An adapter may name a remote file with `remoteFor(name, text)`. The scan fetches it and passes it to `parse` as `remote`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.20.0.
- Version: 0.33.0 to 0.34.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `stack.yaml.lock` | The scan reads `package.yaml` beside it and fetches the snapshot that `snapshots` names |
| A `dependencies` field in `package.yaml`, at any level | Each list item or map key names one direct dependency |
| A name under `tests`, `benchmarks`, or `custom-setup` only | Dev |
| A direct name that an extra-dep pins | The extra-dep record reads direct |
| A direct name that the snapshot lists | One direct runtime record at depth 1, at the snapshot version |
| A direct name in neither, or the package's own name | No record. The note counts the unmatched names |
| A snapshot URL off the allowed prefix, a fetch failure, or a size or SHA-256 mismatch | No snapshot record. The note names the cause |
| A block scalar in `package.yaml` | The reader skips its lines |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: direct names from `package.yaml`, with snapshot versions.
- Out: transitive snapshot packages, `.cabal` files, and other snapshot hosts.
- Deferred: none.

## Assumptions
- Stack projects keep `package.yaml` beside `stack.yaml.lock`. Impact if wrong: only extra-deps give records.

## Risks
- Transitive snapshot packages stay unread. Likelihood high, impact medium. The note and the docs say so.
- A tampered snapshot reaches the scan. Likelihood low, impact medium. The SHA-256 check refuses it.

## Dependencies
- Upstream: GitHub REST API and `raw.githubusercontent.com`.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-107 - Snapshot records | ravintio-implement | Line reader and version lookup |
| REQ-108 - Verified snapshot | ravintio-implement | Fetch, size, and hash checks |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:19 AM UTC
