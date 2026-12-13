# Design - 0000008-release-behaviour

## Feature
- Problem: A taken-over package ships a release that behaves unlike the one before it. The scanner never compares releases.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000007-maintenance-health-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000008-release-behaviour
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-041: As a repo owner, I get each version's install scripts, publisher, size, and dependencies from the packument the scan already reads.
  - US-042: As a repo owner, I see a warn when a release adds an install script, and small weights for weaker changes.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants, numbers, and checked package names only.
- Integrations: the npm packument that the registry client already reads.

## Architecture Layer
- Latency target: no call beyond the packument.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the slim cache keeps a 64-character digest of install scripts, never their text.
- Security: install script text never reaches a reason. Dependency names pass the npm name pattern first.
- Data privacy: no data leaves the machine beyond the existing packument call.
- Observability: each rule gives a finding with its reason.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `lib/checks/release-behaviour.mjs`, wired in `lib/scan.mjs`.
- The registry slim cache keeps per version:
  - `installScripts`: a sha256 digest of the `preinstall`, `install`, and `postinstall` strings, or null when the version has none
  - `publisher`: the `_npmUser.name` string, or null
  - `unpackedSize`: the `dist.unpackedSize` number, or null
  - `dependencies`: the names in `dependencies`
- The previous release is the highest version lower than this one under `compareVersions`. A stable version skips prereleases.
- Data ownership: `scanner` owns the scan report files. Findings gain the check id `release-behaviour`, and the report shape stays the same.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because no field changes.
- Version: 0.8.0 to 0.9.0

## Rules

| Condition | Decision | Points |
|-----------|----------|--------|
| The version has an install script, and the previous release had none | warn | 40 |
| Both have install scripts, and the digests differ | warn | 10 |
| The publisher released no version with an earlier publish date | warn | 10 |
| A patch release adds a dependency name, within the same major and minor | warn | 10 |
| Unpacked size exceeds 5 times the previous, and grows by over 1,000,000 bytes | warn | 10 |
| The version came out over 365 days ago, or has no publish date | no 10-point finding | - |
| No previous release, or a missing field on either side | no finding for that rule | - |
| GitHub Actions published the version with provenance | no publisher finding | - |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the slim cache fields and the release rules.
- Out: file contents and capabilities, and maintainer list changes.
- Deferred: none.

## Assumptions
- The registry keeps `_npmUser` for each version. Impact if wrong: the publisher rule gives no finding.

## Risks
- New maintainers and trusted publishing are common. Likelihood high, impact low. A first-time publisher adds 10 points and never warns alone.
- A legit release adds an install script. Likelihood low, impact low. It warns, which asks for a review.
- A publisher writes a hostile script or dependency name. Likelihood low, impact medium. Reasons never quote scripts and check names.

## Dependencies
- Upstream: npm registry, GitHub REST API, OSV, EPSS, KEV, deps.dev, npm-high-impact on GitHub.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-045 - registry-release-fields | ravintio-implement | Additive slim cache fields |
| REQ-046 - release-rules | ravintio-implement | Pure rules over registry data |
| REQ-047 - release-wiring | ravintio-implement | Scan wiring and docs |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 02:48 AM UTC
