# Design - 0000092-pypi-registry-identity

## Feature
- Problem: PyPI sits outside the registry identity check, so a removed or young PyPI package passes. The corpus audit caught 0 of 5.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000089-malicious-corpus-audit-2026-12-18/` and code in `src/scanner/`)
- Feature ID: 0000092-pypi-registry-identity
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-148: As a Python project owner, I see a block when PyPI lacks a locked version, so that I catch removed malware.
  - US-149: As a Python project owner, I see a warn on a young PyPI release, so that I review it first.
- Acceptance criteria confirmed: 5 (AC-1 to AC-5 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the PyPI project JSON on `pypi.org`.

## Architecture Layer
- Latency target: at most one PyPI project read per name per run, with at most 8 in flight.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the client sends only names that pass the PyPI name pattern. It sends no credentials.
- Auth: none.
- Data classification: public package metadata.
- Observability: a failed read gives an `info` registry-identity finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `pypi-info.mjs` gains `createPypiProjectClient`. Its `project(name)` returns `{ found, releases }`, where each release lists file upload times.
- `checks/registry-identity.mjs` gains `pypiIdentityFindings`, a pure function. The check routes `pypi` records to it.
- `PYPI` joins `IDENTITY_ECOSYSTEMS`. `scan.mjs` passes the project client to the identity check.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change. The report format stays as it is.
- Version: 0.69.0 to 0.70.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `resolved` is a `git+` URL or a host other than `pypi.org` and `files.pythonhosted.org` | `info`: not from PyPI, no read |
| Project answers 404 | Block at 80: package not found on PyPI |
| Version missing from `releases`, or listed with no files | Block at 80: version not found on PyPI |
| Earliest file of the version under 7 days old | Warn at 20 |
| Earliest file of the project under 30 days old | Warn at 20 |
| A failed or malformed read | `info`: PyPI lookup failed |
| `--no-public-lookup` and no `resolved` value | `info`, no read |

PyPI normalises names, so the client lowercases the name and folds runs of `.`, `_`, and `-` to `-`. It matches a version key exactly, then by PEP 440 normal form.

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: a PyPI project client. PyPI identity and age findings.
- Out: hash comparison with PyPI digests, and index URLs from `requirements.txt`.
- Deferred: none.

## Assumptions
- PyPI answers 404 for a removed project. Impact if wrong: a removed package gets an `info` finding.

## Risks
- A private package with no `resolved` URL and no PyPI project blocks. Likelihood medium, impact low. The name is also open to dependency confusion. `--no-public-lookup` skips such records.
- A version string differs from its PyPI key, such as `1.0` against `1.0.0`. Likelihood low, impact medium. The client falls back to the PEP 440 normal form.
- PyPI rate-limits the reads. Likelihood low, impact low. A failed read gives an `info` finding only.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-152 - PyPI identity findings | ravintio-implement | Pure rule function with unit tests |
| REQ-153 - PyPI project client and wiring | ravintio-implement | Client, ecosystem list, and scan wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 19 Dec 2026 @ 11:48 AM UTC
