# Design - 0000118-malware-benchmark

## Feature
- Problem: No rule has a repeatable score. Live studies measure false positives only, and npm removes malicious tarballs.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000117-redirect-literal-url-2026-12-27/` and code in `src/scanner/`)
- Feature ID: 0000118-malware-benchmark
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-177: As a maintainer, I see each malware rule's precision and recall on a labelled corpus in every CI run.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: samples are inert text, never run. Each sample records its source.
- Integrations: none.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: not constrained.
- Security: no package code runs. Samples and tarball bytes stay as text.
- Auth: none.
- Data classification: public registry data and inert samples.
- Observability: findings name the rule.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/test/fixtures/malware-corpus/corpus.json`: the labels, sources, and score floors
  - `src/scanner/test/fixtures/malware-corpus/samples/`: inert sample text files
  - `src/scanner/tools/benchmark.mjs`: scores each rule and checks the floors
  - `src/scanner/test/benchmark.test.mjs`: runs the check in `npm test`
  - `docs/malware-benchmark.md`: the corpus and the scores
- Tests: unit tests and the benchmark check.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.89.0 to 0.90.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A rule fires on a sample labelled with its behaviour | True positive |
| A rule fires on a sample without that label | False positive |
| A rule stays silent on a labelled sample | False negative |
| A score falls below its floor | The check fails |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the corpus, the benchmark tool, its test, and docs.
- Out: new detection rules.
- Deferred: none.

## Assumptions
- Hand-built samples reflect the published patterns. Impact if wrong: recall reads too high.

## Risks
- A sample file gets run. Likelihood low, impact medium. Samples use the `.txt` extension and no test runs them.

## Dependencies
- Upstream: ADR-0103.
- Downstream: rows 0000119 to 0000126.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-181 - Malware benchmark | ravintio-implement | Tool, corpus, and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 06:40 AM UTC
