# Design - 0000103-mutator-breadth

## Feature
- Problem: the runner swaps six kinds of token, so its score overstates test strength against Stryker's mutator set.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000101-ci-hardening-2026-12-20/` and code in `src/scanner/`)
- Feature ID: 0000103-mutator-breadth
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-159: As a maintainer, I see the faults Stryker would inject.
  - US-160: As a maintainer, I pick mutator families per run and see counts per family.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero dependencies.
- Integrations: `node --test` as a child process.

## Architecture Layer
- Latency target: not constrained. More mutants make a run longer, and row 0000104 cuts the cost.
- Availability target: not applicable to a developer tool.
- Scalability target: mutants run in parallel up to the CPU count.
- Security: `spawn` with no shell. Mutated text never leaves the temp copy.
- Auth: none.
- Data classification: source code only.
- Observability: the runner report.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/tools/mutate/tokenise.mjs`: the tokeniser, now with literal text, literal kind, and bracket pairs.
  - `src/scanner/tools/mutate/mutators.mjs`: one function per Stryker family over the token list.
  - `src/scanner/tools/mutate/regex.mjs`: Regex mutants from a regex literal's text.
  - `src/scanner/tools/mutate.mjs`: run loop and CLI. It re-exports `tokenise` and `mutants`.
- Tests: `mutate.test.mjs` keeps its cases. `mutate-mutators.test.mjs` covers each family and the filters.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.78.0 to 0.79.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Non-empty string in code | StringLiteral to `""`. Empty string to `"mutated"` |
| Import specifier, object key, or `'use strict'` | No StringLiteral mutant |
| `[` that starts an operand | ArrayDeclaration to `[]`, or `["mutated"]` if empty |
| `{` in expression position with content | ObjectLiteral to `{}` |
| `{` after `)`, `=>`, `else`, `try`, `finally`, or `do`, with content | BlockStatement to `{}` |
| `if (c)`, `while (c)`, or the middle part of a `for` header | ConditionalExpression to `true` and `false` |
| Unknown name in `--mutators` | Print the known names, exit 2 |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the mutator families, the filters, and a re-score of the four core checks.
- Out: coverage selection, config, schema reports, and thresholds.
- Deferred: none.

## Assumptions
- Tokens and bracket pairs locate each family. Impact if wrong: more invalid mutants.

## Risks
- BlockStatement and ObjectLiteral confuse a block with an object. Likelihood medium, impact low. A wrong guess gives an invalid mutant, left out of the score.
- The four core scores fall below 90%. Likelihood high, impact low. The agent records each score and files a backlog entry for the gap.

## Dependencies
- Upstream: none.
- Downstream: rows 0000104, 0000105, and 0000108.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-164 - Mutator families | ravintio-implement | Tokeniser and mutator modules with tests |
| REQ-165 - Mutator selection | ravintio-implement | Flags, report counts, and the re-score |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 21 Dec 2026 @ 04:42 AM UTC
