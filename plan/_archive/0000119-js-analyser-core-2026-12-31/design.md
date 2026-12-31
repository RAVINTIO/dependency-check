# Design - 0000119-js-analyser-core

## Feature
- Problem: Rules match raw text, so a URL or payload that the code builds from parts or decodes passes unseen.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000118-malware-benchmark-2026-12-31/` and code in `src/scanner/`)
- Feature ID: 0000119-js-analyser-core
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-178: As a rule author, I can ask what string an expression in package code yields, without running the code.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: no code runs. Work stays bounded in tokens, depth, and string length.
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
  - `src/scanner/lib/js-fold.mjs`: `tokenize`, `foldAt`, `constants`, and `callArguments`
  - `src/scanner/test/js-fold.test.mjs`: unit tests
  - `docs/capability-checks.md`: the analyser and its bounds
- Tests: unit tests, plus the benchmark in later rows.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.90.0 to 0.91.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `'a' + 'b'`, a template with known names, `[..].join('')` | Folds to the string |
| `atob`, `Buffer.from(.., 'base64' or 'hex').toString()`, `String.fromCharCode` | Folds to the decoded string |
| A `const`, `let`, or `var` with a foldable value | Known name |
| A call, a property, or an unknown name | No value |
| Over 200000 tokens, depth 8, or 100000 characters | No value |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the tokenizer, the folder, tests, and docs.
- Out: rules that use the folder.
- Deferred: none.

## Assumptions
- Malware builds strings from literals in the same file. Impact if wrong: the folder yields no value, and the rule falls back to the raw text.

## Risks
- A crafted file makes the folder slow. Likelihood medium, impact medium. Token, depth, and length caps bound the work.

## Dependencies
- Upstream: ADR-0103 and row 0000118.
- Downstream: rows 0000120 to 0000122.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-182 - Behaviour analyser core | ravintio-implement | New library module and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 06:44 AM UTC
