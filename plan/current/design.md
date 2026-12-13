# Design - 0000036-python

## Feature
- Problem: the scan finds no Python lockfile, so a Python repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000054-pnpm-11-lockfile-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000036-python
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-069: As a repo owner, I see `uv.lock` and `poetry.lock` packages scanned, with direct and dev flags.
  - US-070: As a repo owner, I see `Pipfile.lock` and pinned `requirements.txt` packages scanned.
  - US-071: As a repo owner, I see PyPI advisories, hash findings, and `pkg:pypi` SBOM entries.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: one extra contents call per `poetry.lock` or `Pipfile.lock`, for its manifest.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: TOML maps have no prototype. Keys use own-key checks.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/toml-subset.mjs` and `lib/python-lock.mjs`. It changes `ecosystems.mjs`, `scan.mjs`, `osv.mjs`, `sbom.mjs`, and the known-vulnerability check.
- The adapter interface gains `readManifest(text)`. The scan uses it to parse a companion manifest.
- Each Python record carries ecosystem `pypi`. Names follow the PEP 503 normal form.
- A `sha256:` hex hash becomes an SRI `sha256-` token, so `integrity-missing` and the SBOM read it.
- The OSV query takes the ecosystem from the record. The OSV cache key adds the ecosystem for non-npm records.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains the value `pypi`. The data contract moves to 1.7.0.
- Version: 0.17.0 to 0.18.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `uv.lock` package with `editable` or `virtual` source | A workspace member. No record. Its `dependencies` and `optional-dependencies` are runtime roots. Its `dev-dependencies` are dev roots |
| `uv.lock` package with `path` or `directory` source | No record |
| `uv.lock` dependency with a `version` | It names that version of the package |
| `poetry.lock` package with no `main` in `groups`, or `category = "dev"` | Dev |
| `poetry.lock` package with `directory` or `file` source | No record |
| `poetry.lock` direct flags | Names in `pyproject.toml`: `project.dependencies`, `project.optional-dependencies`, `dependency-groups`, and the `tool.poetry` dependency tables |
| `Pipfile.lock` entry | `default` is runtime. `develop` only is dev. An entry with no `version` gives no record |
| `Pipfile.lock` direct flags | Names in `Pipfile` under `packages` and `dev-packages` |
| No companion manifest | No package reads direct, and the entry carries a note |
| `requirements.txt` line `name==version` | One direct runtime record, with any `--hash` values |
| `requirements.txt` option line or unpinned line | No record. The entry notes the unpinned count |
| TOML multi-line string, bare date, duplicate key, or table defined twice | `LockfileError` with the line number |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `uv.lock`, `poetry.lock`, `Pipfile.lock`, `requirements.txt`, and their manifests. OSV, hash, and SBOM checks for PyPI.
- Out: `pdm.lock`, `pylock.toml`, `setup.py`, and nested `-r` includes.
- Deferred: licence, maintenance, reputation, and registry checks for PyPI. Backlog entry.

## Assumptions
- Lockfiles hold no multi-line strings. Impact if wrong: the reader refuses the file with exit 4.

## Risks
- A `requirements.txt` from `pip-compile` lists transitive packages, so every line reads direct. Likelihood high, impact low. The unused rule does not serve PyPI.
- The TOML subset refuses a valid lockfile. Likelihood low, impact medium. The run exits 4 and names the line.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-073 - uv and Poetry | ravintio-implement | TOML subset reader and two lockfile parsers |
| REQ-074 - Pipenv and pip | ravintio-implement | JSON and line parsers with manifest flags |
| REQ-075 - PyPI checks | ravintio-implement | Ecosystem-aware OSV, purl, and hash changes |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 11:17 PM UTC
