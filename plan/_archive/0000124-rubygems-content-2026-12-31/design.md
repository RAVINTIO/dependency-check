# Design - 0000124-rubygems-content

## Feature
- Problem: A maintainer's scan misses a young gem whose `extconf.rb` or `rubygems_plugin.rb` downloads and runs code.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000123-pypi-content-2026-12-31/` and code in `src/scanner/`)
- Feature ID: 0000124-rubygems-content
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-183: As a maintainer, I see a block when a young gem downloads and runs code from `extconf.rb` or a plugin, so it never runs.
- Acceptance criteria confirmed: 4 (AC-1 to AC-4 in `feature-brief.md`)
- Constraints: no code runs. Files stay in memory.
- Integrations: `rubygems.org` versions JSON and `.gem` files.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: 1 versions read per young gem name and 1 `.gem` per young version, cached for the run.
- Security: each `.gem` must match its RubyGems `sha`. Only `rubygems.org` URLs. Size caps match the npm tarball client.
- Auth: none.
- Data classification: public registry data and inert samples.
- Observability: the finding names the rule.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/content-signals.mjs`: the Ruby forms of `downloadsAndRuns`
  - `src/scanner/lib/gem-archive.mjs`: the gem reader
  - `src/scanner/lib/tarball.mjs`: the `keepTop` option of `walkTar`
  - `src/scanner/lib/checks/registry-identity.mjs`: the young gem block
  - `src/scanner/lib/scan/checks.mjs`: wires the reader
  - The corpus: 2 new samples
  - `docs/checks.md`, `docs/capability-checks.md`, `docs/malware-benchmark.md`, and `docs/usage.md`
- Tests: unit tests and the benchmark.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.95.0 to 0.96.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `curl` or `wget` piped to a shell | Install download |
| `eval` of a body from `Net::HTTP.get` or `URI.open` | Install download |
| Gem under 30 days, and an `extconf.rb` or `rubygems_plugin.rb` hits | Block, 100 points |
| The gem is older | No file read |
| A download fails or its hash differs | Info finding |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the Ruby rule forms, the gem reader, the block, benchmark samples, tests, and docs.
- Out: gems 30 days old or older.
- Deferred: none.

## Assumptions
- A hostile gem ships the payload in its `.gem` file. Impact if wrong: a payload fetched later passes.

## Risks
- A young benign gem pipes an installer to a shell in `extconf.rb`. Likelihood low, impact medium. The rule needs a pipe to a shell.
- A crafted `.gem` holds a huge `data.tar.gz`. Likelihood low, impact low. The gunzip cap bounds it.

## Dependencies
- Upstream: row 0000123.
- Downstream: row 0000126 re-measures live packages.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-187 - RubyGems content signals | ravintio-implement | Rule forms, reader, check, and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 07:43 AM UTC
