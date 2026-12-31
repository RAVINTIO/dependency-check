# Design - 0000122-exfiltration

## Feature
- Problem: A maintainer's scan misses an install script that sends secrets to the network. No rule scores the `exfiltration` corpus label.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000121-obfuscated-install-2026-12-31/` and code in `src/scanner/`)
- Feature ID: 0000122-exfiltration
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-181: As a maintainer, I see a block when an install script sends my secrets to the network, so that they stay private.
- Acceptance criteria confirmed: 4 (AC-1 to AC-4 in `feature-brief.md`)
- Constraints: no code runs.
- Integrations: none new.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: the install file list reuses the one tarball read of row 0000121.
- Security: no package code runs.
- Auth: none.
- Data classification: public registry data and inert samples.
- Observability: the finding names the rule.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/capabilities.mjs`: `sendsSecrets`
  - `src/scanner/lib/tarball.mjs`: `exfiltratingInstallFiles` in the summary
  - `src/scanner/lib/checks/registry-identity.mjs`: the block
  - `src/scanner/tools/benchmark.mjs` and the corpus: the rule, floor, and benign samples
  - `docs/capability-checks.md` and the scanner docs
- Tests: unit tests and the benchmark.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.93.0 to 0.94.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Network capability and the whole `process.env` in serial form | Sends secrets |
| Network capability, `child_process`, and a recon command such as `whoami` | Sends secrets |
| Network capability and a credential path such as `.npmrc` or `.ssh/` | Sends secrets |
| A single variable, `env: process.env`, or no network | No hit |
| An install script runs a file that sends secrets | Block, 100 points |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: `sendsSecrets`, the summary field, the block, the benchmark rule and floor, tests, and docs.
- Out: data flow tracking, Python, and Ruby content.
- Deferred: none.

## Assumptions
- Malware names its secret source with literals in the same file. Impact if wrong: a source built from the network passes.

## Risks
- A benign install script that uploads a file under a credential name blocks. Likelihood low, impact high. Row 0000126 measures it live.
- A recon word in a benign string, such as a log message, adds a hit. Likelihood medium, impact medium. The word must sit in a `child_process` call argument.

## Dependencies
- Upstream: row 0000121.
- Downstream: row 0000126 re-measures live packages.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-185 - Exfiltration rule | ravintio-implement | Rule, summary, check, and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 07:28 AM UTC
