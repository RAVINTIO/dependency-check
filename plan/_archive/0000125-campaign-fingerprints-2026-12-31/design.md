# Design - 0000125-campaign-fingerprints

## Feature
- Problem: A campaign publishes many copies of one redirect file under new names and hosts. The young redirect block misses a copy with 2 maintainers or a moved file.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000124-rubygems-content-2026-12-31/` and code in `src/scanner/`)
- Feature ID: 0000125-campaign-fingerprints
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-184: As a maintainer, I see a block when a young npm package copies known campaign code, so a new copy fails on day 0.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: no code runs. Files stay in memory.
- Integrations: npm tarballs, as before.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: 1 tarball per young npm version, cached for the run.
- Security: the tokenizer caps bound the work. The seed list holds hashes only, with no code.
- Auth: none.
- Data classification: public registry data and inert samples.
- Observability: the finding names the campaign.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/campaigns.mjs`: `codeShape` and the seed lookup
  - `src/scanner/lib/campaigns.json`: the seed list
  - `src/scanner/lib/tarball.mjs`: `campaignFiles` in the summary
  - `src/scanner/lib/checks/registry-identity.mjs`: the young npm block
  - `src/scanner/tools/campaign-shape.mjs`: prints the shape of a file for a new seed
  - The corpus: 2 new samples and the `campaign` rule
  - `docs/checks.md`, `docs/capability-checks.md`, `docs/malware-benchmark.md`, and `docs/usage.md`
- Tests: unit tests and the benchmark.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.96.0 to 0.97.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A code file has 30 tokens or more | Its shape is the sha256 of its masked tokens |
| npm package under 30 days, and a file shape is in the seed list | Block, 100 points |
| The package is older | No tarball read for this rule |
| The tarball read fails | Info finding |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the shape hash, the seed list, the block, the seed tool, benchmark samples, tests, and docs.
- Out: packages 30 days old or older, and PyPI and RubyGems files.
- Deferred: none.

## Assumptions
- A campaign reuses its code across copies. Impact if wrong: a rewritten copy passes.

## Risks
- A benign young package shares a seeded shape. Likelihood low, impact medium. Seeds come only from files that hit a malware rule, with 30 tokens or more.
- More young packages now read a tarball. Likelihood high, impact low. The run cache reads each tarball once.

## Dependencies
- Upstream: row 0000124.
- Downstream: row 0000126 re-measures live packages.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-188 - Campaign fingerprints | ravintio-implement | Shape hash, seed list, check, and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 07:52 AM UTC
