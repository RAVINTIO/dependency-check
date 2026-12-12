# Design - 0000033-source-diff

## Feature
- Problem: A tarball can hold a file that the source repo never held. The scanner cannot see it, even when provenance names the exact commit.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000006-build-provenance-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000033-source-diff
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-035: As a repo owner, I get each verified version's tarball read once per scan, so that its files can be compared.
  - US-036: As a repo owner, I get the file list of the source commit once per scan, so that the scanner can compare it.
  - US-037: As a repo owner, I see a warn for tarball files absent from the source, so that I catch an injected file.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants and counts only.
- Integrations: the npm registry tarball path, and the GitHub trees and contents endpoints.

## Architecture Layer
- Latency target: one tarball and one tree call per verified version and commit, at most 4 tarballs at once.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: tarballs over 64 MB, or over 256 MB unzipped, stop with an info finding.
- Security: the GitHub token goes to the GitHub API only. Tarball paths stay in memory and never reach the disk.
- Data privacy: the GitHub calls name public repos from provenance, never a scanned repo's private name.
- Observability: each failure appears as an info finding on its version.
- Cost boundary: not constrained. Both services are free.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules, wired in `lib/scan.mjs` and the CLI:
  - `lib/tarball.mjs`, the tarball client and tar reader
  - `lib/source-tree.mjs`, the GitHub tree and package name client
  - `lib/checks/source-diff.mjs`, the rules
- The Sigstore verifier also returns the source commit from the Fulcio extension. The registry slim cache keeps `repository.directory`.
- Data ownership: `scanner` owns the scan report files. Findings gain the check id `source-diff`, and the report shape stays the same.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because no field changes.
- Version: 0.7.0 (minor bump from 0.6.0)

## Rules

| Condition | Decision | Points |
|-----------|----------|--------|
| No verified provenance with a GitHub repo and commit | no finding, no call | - |
| A tarball file is absent from the source, and its folder holds source files | warn | 40 |
| A root-level file with a script extension is absent from the source | warn | 40 |
| Every other absent file: build folders, `.d.ts`, `.map`, and npm's own files | no finding | - |
| The package folder cannot be found in the source | info | 0 |
| The tarball hash differs from the expected sha512 | no finding, as the registry identity check blocks it | - |
| A download, size, tree, or truncated tree failure | info | 0 |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the tarball reader, the source tree client, the source diff rule, and the `--no-source-diff` flag.
- Out: file content comparison, versions without verified provenance, and hosts other than GitHub.
- Deferred: none.

## Assumptions
- Build output sits in folders that the source never holds, such as `dist/`. Impact if wrong: a build that writes beside the source warns with 40 points.

## Risks
- A build writes output beside the source. Likelihood medium, impact low. The warn never blocks alone.
- A hostile tarball holds a tar bomb or `../` paths. Likelihood low, impact medium. Size caps apply, and paths never touch the disk.
- An unauthenticated scan hits the GitHub rate limit. Likelihood high, impact low. A failure gives an info finding.

## Dependencies
- Upstream: npm registry, GitHub REST API, OSV, EPSS, KEV, npm-high-impact on GitHub.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-037 - tarball-reader | ravintio-implement | HTTP client and a tar parser over a real fixture |
| REQ-038 - source-tree | ravintio-implement | GitHub client tested through an injected `fetch` |
| REQ-039 - source-diff-rules | ravintio-implement | Pure rules over file lists |
| REQ-040 - source-diff-wiring | ravintio-implement | Verifier commit, slim cache, scan wiring, and the CLI flag |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 03:31 PM UTC
