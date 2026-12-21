# Design - 0000105-mutation-reports-config

## Feature
- Problem: the runner takes one module per run, prints only text or JSON, and has no threshold or disable comment.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000104-coverage-test-selection-2026-12-21/` and code in `src/scanner/`)
- Feature ID: 0000105-mutation-reports-config
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-163: As a maintainer, one config file runs every module I choose, and a low score fails the run.
  - US-164: As a maintainer, I read results as schema JSON or a self-contained HTML page.
  - US-165: As a maintainer, I mark known equivalent mutants with a comment.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero dependencies.
- Integrations: the mutation-testing-report-schema version 2 format, so Stryker tools can read the JSON.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable to a developer tool.
- Scalability target: modules run one after another, each with parallel mutants.
- Security: the HTML escapes all text, carries a CSP that blocks network loads and scripts from elsewhere, and embeds no source as script. The runner reads the config as untrusted JSON with an allowlist of keys.
- Auth: none.
- Data classification: source code only.
- Observability: the text summary and the reports.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/tools/mutate/directives.mjs`: reads Stryker disable and restore comments into ignore rules.
  - `src/scanner/tools/mutate/reporters.mjs`: schema JSON and HTML from per-file results.
  - `src/scanner/tools/mutate/config.mjs`: loads and checks the config, and expands globs under `src/`.
  - `src/scanner/tools/mutate.mjs`: Ignored outcome, mutant detail in results, many modules, thresholds, and the CLI.
- Tests: one test file per new module, plus `mutate.test.mjs` for the wiring.
- Data ownership: the runner owns `reports/mutation/`.
- Deployment: unchanged.
- API versioning: reports carry `schemaVersion: "2"`.
- Version: 0.80.0 to 0.81.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `// Stryker disable next-line all` or names | Mutants on the next line from those families become Ignored |
| `// Stryker disable all` or names | Ignored until a matching `// Stryker restore` |
| Score below `thresholds.break` | Exit 1 after writing reports |
| Unknown config key, bad type, or path outside `src/` | Print the problem, exit 2 |
| Report folder outside the repo or a symlink | Refuse, exit 2 |

## Component Paths
- src/scanner/
- docs/
- .gitignore
- product.yml

## Scope
- In: config, many modules, schema JSON, HTML, thresholds, and disable comments.
- Out: a dashboard reporter and CI runs.
- Deferred: none.

## Assumptions
- Stryker's comment syntax suits maintainers. Impact if wrong: a second syntax to learn.

## Risks
- Source text in the HTML enables script injection. Likelihood medium, impact medium. Escape every value and set a strict CSP.
- A config path escapes `src/`. Likelihood low, impact medium. The existing `insideSrc` check runs on every expanded path.

## Dependencies
- Upstream: rows 0000103 and 0000104.
- Downstream: row 0000108.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-168 - Config and thresholds | ravintio-implement | Config module and CLI |
| REQ-169 - Reports | ravintio-implement | Reporter module |
| REQ-170 - Disable comments | ravintio-implement | Directive reader |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 21 Dec 2026 @ 05:27 AM UTC
