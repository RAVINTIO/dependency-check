# Design - 0000107-action-bumps-codeowners

## Feature
- Problem: two Dependabot PRs wait open, and no CODEOWNERS file names a reviewer.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000109-young-npm-no-install-script-2026-12-21/` and code in `src/scanner/`)
- Feature ID: 0000107-action-bumps-codeowners
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-171: As a maintainer, CI runs on current pinned actions.
  - US-172: As a maintainer, GitHub asks the code owner to review every PR.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: pin every action to a full commit SHA with a version comment.
- Integrations: GitHub Actions and GitHub code owners.

## Architecture Layer
- Latency target: not constrained.
- Availability target: CI stays green.
- Scalability target: not constrained.
- Security: SHA pins stay. CODEOWNERS covers the workflows.
- Auth: none.
- Data classification: none.
- Observability: CI results.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `.github/workflows/ravintio.yml` and `test.yml`: the two bumps.
  - `.github/CODEOWNERS`: `* @martinjmayer`.
  - `src/scanner/test/workflow-actions.test.mjs`: checks pins and the owner file.
- Tests: a pack test reads the workflows and CODEOWNERS.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.84.0 to 0.85.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A workflow step uses `actions/checkout` or `actions/setup-node` | It pins the v7 SHA |
| A PR opens | GitHub requests a review from `@martinjmayer` |
| The bumps merge | The agent closes PRs #93 and #94 with a comment |

## Component Paths
- .github/
- src/scanner/
- docs/
- product.yml

## Scope
- In: both bumps, CODEOWNERS, and closing the two PRs.
- Out: branch protection settings.
- Deferred: none.

## Assumptions
- The v7 actions run on `ubuntu-latest` with Node 22 jobs. Impact if wrong: CI fails, and the row stops.

## Risks
- A major bump changes action inputs. Likelihood low, impact medium. Green CI on the PR proves the jobs.

## Dependencies
- Upstream: ADR-0095.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-176 - Action bumps and CODEOWNERS | ravintio-implement | Config and a pack test |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 21 Dec 2026 @ 09:33 AM UTC
