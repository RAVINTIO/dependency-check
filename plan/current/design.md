# Design - 0000126-malware-remeasure

## Feature
- Problem: Each malware rule shipped with its own study of copied regexes. A maintainer has no single live count for the shipped rules.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000125-campaign-fingerprints-2026-12-31/` and code in `src/scanner/`)
- Feature ID: 0000126-malware-remeasure
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-185: As a maintainer, I read one live false-positive and catch count for every malware rule, so I can trust the blocks.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: no package code runs. Bytes stay in memory.
- Integrations: npm, PyPI, and RubyGems public endpoints.

## Architecture Layer
- Latency target: the study ends within 15 minutes at 8 parallel reads.
- Availability target: not applicable.
- Scalability target: not constrained.
- Security: archive caps from `tarball.mjs` bound each read. Auth: none.
- Data classification: public registry data.
- Observability: the study prints one table.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/test/fixtures/corpus/malware-study.mjs`: the live study and `tallyStudy`
  - `src/scanner/test/malware-study.test.mjs`: the tally test
  - `docs/malware-benchmark.md` and ADR-0110: the results
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.97.0 to 0.98.0

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the study, the tally test, the benchmark rerun, and the results.
- Out: rule changes. A false positive goes to the backlog.
- Deferred: none.

## Assumptions
- The registry endpoints stay open. Impact if wrong: a set records as unread.

## Risks
- A live false positive appears. Likelihood medium, impact medium. The agent files a backlog entry and records it in ADR-0110.
- Registry rate limits. Likelihood low, impact low. The study runs 8 reads at a time.

## Dependencies
- Upstream: rows 0000118 to 0000125.
- Downstream: the north-star report.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-189 - Malware study | ravintio-implement | Tally function, test, and study script |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 11:17 AM UTC
