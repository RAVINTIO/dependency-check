# Design - 0000070-vcpkg-baseline-resolution

## Feature
- Problem: a vcpkg port with no override or minimum reads a `baseline-` label, so the SBOM holds no port version.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000068-bioconductor-packages-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000070-vcpkg-baseline-resolution
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-109: As a C++ project owner, I see each vcpkg port's real version.
  - US-110: As a C++ project owner, I see the baseline label and a cause when the scan can't read the baseline.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: `raw.githubusercontent.com`.

## Architecture Layer
- Latency target: one fetch per baseline commit per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 5,000,000 bytes.
- Security: the reader allows only the exact commit path form, with no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: the lockfile note names a failed read.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` changes `stackage.mjs`, `cpp-manifests.mjs`, and `ecosystems.mjs`.
- The remote reader accepts a spec with no size or hash when its URL matches the vcpkg commit path form.
- The vcpkg adapter gains `remoteFor`, and `parseVcpkgJson` takes the remote text.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.36.0 to 0.37.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A 40-hex `builtin-baseline` | The scan fetches `https://raw.githubusercontent.com/microsoft/vcpkg/{commit}/versions/baseline.json` |
| A port in the baseline with port-version 0 | The record reads the baseline version |
| A port-version above 0 | The record reads `{version}#{port-version}` |
| A port missing from the baseline | The record keeps its label, and the note counts it |
| A failed fetch or unreadable file | Each port keeps its label, and the note names the cause |
| An override or minimum | Unchanged |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: built-in registry baselines.
- Out: other registries, and transitive ports.
- Deferred: none.

## Assumptions
- A commit path serves the file as the commit holds it. Impact if wrong: a wrong version.

## Risks
- The fetch fails under a network allowlist. Likelihood medium, impact low. The label and note stay.
- GitHub serves altered content at a commit path. Likelihood low, impact low. TLS and the commit path bound it.

## Dependencies
- Upstream: `raw.githubusercontent.com`.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-113 - Baseline versions | ravintio-implement | Parser and adapter change |
| REQ-114 - Safe fallback | ravintio-implement | Reader rules and note |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:39 AM UTC
