# Design - 0000085-vex-output

## Feature
- Problem: VEX readers get no vulnerability state from the scan.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000084-sarif-output-2026-12-18/` and code in `src/scanner/`)
- Feature ID: 0000085-vex-output
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-143: As a security reviewer, I load the scan's VEX file into my VEX reader and see each advisory with a state.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: none. The reviewer loads the file.

## Architecture Layer
- Latency target: one file write per scanned repo.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the file holds only data the JSON report already holds. Each file gets mode 0600.
- Auth: none.
- Data classification: internal.
- Observability: the run prints each VEX path.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: a new `vex.mjs` builds and writes the files. `sbom.mjs` exports `purlOf`. The CLI gains `--no-vex` and prints a `VEX:` line per file.
- Data ownership: `scanner` owns the scan report, SBOM, SARIF, and VEX files.
- Deployment: unchanged.
- API versioning: the JSON report schema does not change.
- Version: 0.64.0 to 0.65.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Advisory KEV is true, or severity is `MALICIOUS` | State `exploitable` |
| Any other advisory | State `in_triage` |
| Advisory has `fixedIn` | Response `update`, advice `Upgrade to {fixedIn} or later` |
| Advisory has no `fixedIn` | Response `can_not_fix` |
| Severity `CRITICAL`, `HIGH`, `MODERATE`, `LOW`, `MALICIOUS` | Rating `critical`, `high`, `medium`, `low`, `critical` |
| Any other severity | Rating `unknown` |
| One advisory on two packages | One vulnerability with two `affects` refs |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: VEX files, `--no-vex`, and the write failure path.
- Out: `not_affected` states, and CSAF or OpenVEX formats.
- Deferred: none.

## Assumptions
- A KEV listing or malware label justifies `exploitable`. Impact if wrong: a reader ranks the advisory too high.

## Risks
- A reader takes `in_triage` as a final verdict. Likelihood low, impact low. The detail text says the scanner did no reachability analysis.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-147 - VEX output | ravintio-implement | New output writer |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 02:27 AM UTC
