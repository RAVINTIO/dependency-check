# Design - 0000011-licence-sbom

## Feature
- Problem: The scanner never checks whether a team may legally use a package, and it writes no inventory.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000010-reputation-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000011-licence-sbom
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-049: As a repo owner, I see each package's licence and hash in the report.
  - US-050: As a repo owner, I see points when a licence falls outside my approved list or leaves it in a release.
  - US-051: As a repo owner, I get a CycloneDX SBOM per scanned repo.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants only. Report files follow ADR-0013.
- Integrations: the npm packument through the existing client.

## Architecture Layer
- Latency target: no request beyond the packument that the scan already reads.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: one SBOM per scanned repo. A licence string is 256 characters at most.
- Security: licence text never reaches a reason. SBOM files get mode 0600.
- Data privacy: the SBOM holds the names, versions, hashes, and licences that the report holds.
- Observability: each licence problem appears as a finding on its version.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules:
  - `lib/licence.mjs`, the SPDX expression parser and the approved and review lists
  - `lib/checks/licence.mjs`, the rules
  - `lib/sbom.mjs`, the CycloneDX builder and writer
- `lib/lockfile.mjs` keeps each entry's `license` string. The registry slim cache keeps each version's licence.
- The report package entry gains `license` and `integrity`, both nullable. The proposal sits at `src/scanner/docs/migrations/proposed-package-licence-integrity.md`.
- The CLI writes the SBOMs after the report, with the same exclusive link method, as `{report stem}-sbom-{repo slug}.cdx.json`.
- Data ownership: `scanner` owns the scan report and SBOM files. Findings gain the check id `licence`.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`. The data contract moves to 1.3.0.
- Version: 0.11.0 to 0.12.0

## Rules

| Condition | Decision | Points |
|-----------|----------|--------|
| No licence, from the lockfile or the registry | warn | 10 |
| `SEE LICENSE IN ...`, a custom licence | warn | 10 |
| `UNLICENSED`, no right to use | warn | 20 |
| An expression that does not parse | warn | 10 |
| An expression whose best branch holds a licence outside both lists | warn | 20 |
| An expression whose best branch holds a weak copyleft licence | warn | 10 |
| The previous release's licence passed the approved list, and this one does not | warn | 10 |

- OR takes the best branch. AND takes the worst part. WITH keeps the licence and drops the exception.
- A trailing `+` or the `-or-later` form counts as its base licence family.
- Licence ids match without regard to case.

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: licence data, the parser, the rules, the flags, and the SBOM.
- Out: licence text in tarballs, state between scans, and SPDX SBOM output.
- Deferred: none.

## Assumptions
- npm keeps writing `license` into lockfile entries. Impact if wrong: the check falls back to the registry licence.

## Risks
- The default lists differ from a team's policy. Likelihood medium, impact low. `--allow-licence` adds ids.
- A hostile licence string reaches the report. Likelihood low, impact medium. The string must be printable and 256 characters at most, and reasons carry constants.
- An SBOM write clashes with an existing file. Likelihood low, impact low. The writer never replaces a file.

## Dependencies
- Upstream: npm registry, GitHub REST API, OSV, EPSS, KEV, deps.dev, npm-high-impact on GitHub.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-054 - licence-data | ravintio-implement | Parser, lockfile, slim cache, and report fields |
| REQ-055 - licence-rules | ravintio-implement | Rules over the parsed expressions |
| REQ-056 - sbom | ravintio-implement | CycloneDX builder, writer, flags, and docs |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 03:36 AM UTC
