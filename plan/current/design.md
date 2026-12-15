# Design - 0000055-pypi-registry-checks

## Feature
- Problem: PyPI packages skip the licence and maintenance checks, and `pdm.lock` and `pylock.toml` go unread.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000062-maven-github-mode-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000055-pypi-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-115: As a Python project owner, I see licence and maintenance findings for PyPI packages.
  - US-116: As a Python project owner, I see records from `pdm.lock` and `pylock.toml`.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the PyPI JSON API.

## Architecture Layer
- Latency target: one PyPI read per package version per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 5,000,000 bytes.
- Security: the client checks each name and version before any request, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: a failed read gives a maintenance info finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/pypi-info.mjs`. It changes `checks/licence.mjs`, `checks/maintenance-health.mjs`, `scan.mjs`, `python-lock.mjs`, and `ecosystems.mjs`.
- The licence and maintenance checks serve `LICENCE_ECOSYSTEMS`: npm, Conan, vcpkg, and PyPI.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.39.0 to 0.40.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `license_expression` set | The licence check judges it |
| Else a `license` value that parses as a licence id | The check judges it |
| Else licence classifiers | The check maps each to an id and joins them with `OR` |
| Else any `license` text | The check judges it, so free text warns as unparsed |
| None of these | The no-licence warn |
| A failed PyPI read | The licence check gives no finding. The maintenance check gives an info finding |
| `yanked: true` | A maintenance warn at the deprecated weight |
| A GitHub project URL | The maintenance check reads its Scorecard, as for C++ |
| `pdm.lock` | Records with hashes. A package outside the `default` group reads dev. Direct names come from `pyproject.toml` |
| `pylock.toml` | Records with wheel and sdist hashes. Direct names come from `pyproject.toml` |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: PyPI licence and maintenance checks, `pdm.lock`, and `pylock.toml`.
- Out: PyPI reputation and registry identity checks.
- Deferred: none.

## Assumptions
- A licence classifier names one licence. Impact if wrong: a tier may differ.

## Risks
- A scan of a large Python project spends one PyPI read per package. Likelihood medium, impact low. The cache keeps one read per version per scan.
- The `BSD License` classifier names no clause count. Likelihood medium, impact low. It maps to `BSD-3-Clause`, which shares the approved tier.

## Dependencies
- Upstream: PyPI JSON API, deps.dev.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-119 - PyPI checks | ravintio-implement | Client and check branches |
| REQ-120 - More lockfiles | ravintio-implement | Two TOML lockfile parsers |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:55 AM UTC
