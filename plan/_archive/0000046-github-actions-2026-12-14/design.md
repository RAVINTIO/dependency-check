# Design - 0000046-github-actions

## Feature
- Problem: the scan skips workflow files, so a repo gets no report on the actions its CI runs.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000045-dart-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000046-github-actions
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-090: As a repo owner, I see each action my workflows use, named by its repo.
  - US-091: As a repo owner, I see action advisories, a warning for each tag pin, and `pkg:githubactions` SBOM entries.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. A workflow file needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap and the 100-lockfile limit apply.
- Security: the reader matches each line with anchored patterns, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/workflow-actions.mjs`. It changes `ecosystems.mjs`, `lockfile-search.mjs`, `scan.mjs`, `osv.mjs`, `score.mjs`, and `checks/known-vulnerability.mjs`.
- The adapter has id `actions`, OSV ecosystem `GitHub Actions`, and purl type `githubactions`.
- An adapter may match a path pattern as well as base names. The search and the skip list read it.
- An adapter flag sends OSV queries with no version. The check then keeps each advisory whose range holds the version.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `actions`. The data contract moves to 1.16.0.
- Version: 0.27.0 to 0.28.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `uses: owner/repo@ref` or `owner/repo/path@ref` | One record named `owner/repo` in lowercase |
| `uses: ./path` or `uses: docker://image` | No record |
| A ref of 40 hex digits with a `# vX.Y.Z` comment | Version from the comment, resolved `git+https://github.com/owner/repo#ref` |
| A ref of 40 hex digits with no tag comment | The commit as the version, with the same resolved value |
| Any other ref | The ref as the version. `integrity-missing` warns that the pin is not a commit |
| Any record | Direct runtime, depth 1 |
| A `uses:` line with no `@ref`, or with an owner or repo that is not a GitHub name | `LockfileError` with no input text |
| An OSV range check on a ref such as `v4` | The leading `v` drops, and `4` compares as `4.0.0` |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: root workflow files. OSV, pin, and SBOM checks for actions.
- Out: local actions, Docker images, and composite `action.yml` files.
- Deferred: advisory checks for a commit pin with no tag comment. Backlog entry.

## Assumptions
- OSV keeps answering version queries for this ecosystem with no advisory. Impact if wrong: none, as the scanner matches ranges itself.

## Risks
- A major tag such as `v44` compares as `44.0.0`, so a later fixed patch still warns. Likelihood medium, impact low. The docs say so.
- A commit pin with no tag comment gets no advisory match. Likelihood medium, impact medium. Backlog entry.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-094 - Workflow actions | ravintio-implement | Line reader and path search |
| REQ-095 - Action checks | ravintio-implement | Versionless OSV query, range match, and pin finding |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 06:05 AM UTC
