# Design - 0000089-malicious-corpus-audit

## Feature
- Problem: nobody knows which checks catch new malware before OSV holds its advisory.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000088-live-fixture-verification-2026-12-18/` and code in `src/scanner/`)
- Feature ID: 0000089-malicious-corpus-audit
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-147: As a maintainer, I rerun the audit and see which checks catch recent malware without its advisory.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the OSV bucket from the recorder, and every scan host from the audit.

## Architecture Layer
- Latency target: not constrained. The audit runs by hand.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the audit turns off source and capability diffs, so it fetches no corpus tarball. Nothing installs or runs corpus code.
- Auth: none.
- Data classification: public.
- Observability: the audit prints one row per package.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `test/fixtures/corpus/record-corpus.mjs` writes `malicious-corpus.json`. `test/fixtures/corpus/audit.mjs` scans it and exports `classify`. `test/corpus-audit.test.mjs` tests the corpus shape and `classify` offline. No library code changes.
- Data ownership: `scanner` owns the corpus. The loop owns the backlog entries.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.68.0 to 0.69.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `MAL-` record names no version | The recorder skips it |
| A check other than `known-vulnerability` warns or blocks | The package counts as caught |
| Only `known-vulnerability` fires, or nothing fires | The package counts as a miss |
| Any live read fails in the recorder | Exit 1 and write nothing |

## Component Paths
- src/scanner/
- docs/
- plan/backlog/
- package.json
- product.yml

## Scope
- In: the recorder, corpus, audit script, offline test, and backlog entries.
- Out: fixes for any miss, and ecosystems other than npm and PyPI.
- Deferred: none.

## Assumptions
- The newest OSV malware records stand for malware a scan meets before its advisory. Impact if wrong: the audit misjudges the gap size.

## Risks
- Registries remove malware fast, so many corpus versions no longer resolve. Likelihood high, impact medium. The audit reports what the scan sees, and a removed version is itself a signal.

## Dependencies
- Upstream: none.
- Downstream: the backlog entries feed later goals.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-151 - Malicious corpus audit | ravintio-implement | Test and audit scripts |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 02:50 AM UTC
