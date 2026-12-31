# Design - 0000123-pypi-content

## Feature
- Problem: A maintainer's scan misses a young PyPI package whose `setup.py` downloads and runs code, or whose `.pth` file hides code.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000122-exfiltration-2026-12-31/` and code in `src/scanner/`)
- Feature ID: 0000123-pypi-content
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-182: As a maintainer, I see a block when a young PyPI package hides code in `setup.py` or `.pth`, so it never runs.
- Acceptance criteria confirmed: 4 (AC-1 to AC-4 in `feature-brief.md`)
- Constraints: no code runs. Files stay in memory.
- Integrations: `files.pythonhosted.org` for release files.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: at most 2 files per young PyPI version, cached for the run.
- Security: each file must match its PyPI `sha256`. Only `files.pythonhosted.org` URLs. Size caps match the npm tarball client.
- Auth: none.
- Data classification: public registry data and inert samples.
- Observability: the finding names the rule.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/content-signals.mjs`: `downloadsAndRuns` and `pthRunsHiddenCode`
  - `src/scanner/lib/pypi-archive.mjs`: the release file reader, with a zip reader
  - `src/scanner/lib/checks/registry-identity.mjs`: the young PyPI block
  - `src/scanner/lib/scan/checks.mjs`: wires the reader
  - `src/scanner/tools/benchmark.mjs` and the corpus: rules and floors
  - `docs/checks.md`, `docs/capability-checks.md`, and `docs/malware-benchmark.md`
- Tests: unit tests and the benchmark.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.94.0 to 0.95.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `curl` or `wget` piped to `sh`, `bash`, or `python` | Install download |
| `exec` or `eval` of a body read from `urlopen` or `requests.get` | Install download |
| A `.pth` line that starts with `import` and runs `exec`, `os.system`, or `subprocess` | Hidden `.pth` code |
| PyPI package under 30 days, and a top-level `setup.py` or a `.pth` file hits | Block, 100 points |
| The package is older | No file read |
| A download fails or its hash differs | Info finding |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the two rules, the archive reader, the block, the benchmark, tests, and docs.
- Out: RubyGems content and older PyPI packages.
- Deferred: none.

## Assumptions
- A hostile release ships an sdist or a wheel that holds the payload. Impact if wrong: a payload fetched later passes.

## Risks
- A young benign package that pipes an installer to a shell in `setup.py` blocks. Likelihood low, impact medium. The rule needs a pipe to a shell.
- A crafted zip claims a huge entry. Likelihood low, impact low. The reader caps each entry and the total.

## Dependencies
- Upstream: rows 0000118 to 0000122.
- Downstream: row 0000124 reuses `downloadsAndRuns`.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-186 - PyPI content signals | ravintio-implement | Rules, reader, check, and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 07:35 AM UTC
