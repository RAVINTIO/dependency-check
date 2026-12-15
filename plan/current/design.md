# Design - 0000065-action-commit-lookup

## Feature
- Problem: a commit-pinned action with no tag comment matches no advisory range, and a wrong comment gives a wrong version.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000070-vcpkg-baseline-resolution-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000065-action-commit-lookup
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-111: As a workflow owner, I see each commit pin's tag version, so advisories match.
  - US-112: As a workflow owner, I see when a tag comment disagrees with its commit.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: github.com smart HTTP.

## Architecture Layer
- Latency target: one ref read per action repo per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 5,000,000 bytes.
- Security: the reader builds the URL from a checked owner and repo, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: the workflow entry note names counts and a failed read.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/action-tags.mjs`. It changes `workflow-actions.mjs`, `ecosystems.mjs`, and `scan.mjs`.
- Each commit-pin record keeps its commit and its comment tag. The actions adapter gains `resolvePins`, which the scan calls with a tag reader.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. A workflow entry may carry a note, which the contract allows already. The data contract stays 1.21.0.
- Version: 0.37.0 to 0.38.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A commit pin | The scan reads the action repo's refs once per scan |
| Tags on the commit, and no comment | The version reads the highest version tag |
| A comment that a tag on the commit carries | The version stays the comment |
| A comment that no tag on the commit carries | The version reads the highest version tag, and the note counts it |
| No version tag on the commit | The version stays the comment or commit |
| A failed read | The version stays, and the note names the cause |
| A branch or tag pin | Unchanged |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: commit pins on github.com.
- Out: branch and tag pins, and composite actions.
- Deferred: none.

## Assumptions
- The highest tag on a commit names the release. Impact if wrong: a near release.

## Risks
- A scan with many actions spends one read per action repo. Likelihood medium, impact low. The cache keeps one read per repo.
- A fork commit carries no tag of the named repo. Likelihood low, impact low. The version stays the commit.

## Dependencies
- Upstream: github.com.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-115 - Tag versions | ravintio-implement | Ref parser and version pick |
| REQ-116 - Comment check | ravintio-implement | Pin resolution and scan wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:44 AM UTC
