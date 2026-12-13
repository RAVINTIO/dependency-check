# Design - 0000009-capability-diff

## Feature
- Problem: A hijacked release adds code that the package never had. The scanner never looks inside a release to compare what it can do.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000008-release-behaviour-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000009-capability-diff
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-043: As a repo owner, I get the capabilities and code size of each downloaded tarball, read in memory.
  - US-044: As a repo owner, I see a warn when a recent release adds obfuscation, child process use, or dynamic code.
  - US-045: As a repo owner, I can turn the downloads off with `--no-capability-diff`.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants only.
- Integrations: the npm packument and tarballs, read by the existing clients.

## Architecture Layer
- Latency target: 2 tarballs at most per checked version, at most 4 downloads at once.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the ADR-0018 caps of 64 MB per download and 256 MB unpacked. Each scanned file is 5 MB at most.
- Security: no token goes to the registry. Paths and code never reach a reason.
- Data privacy: no data leaves the machine beyond registry downloads.
- Observability: each failure appears as an info finding on its version.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules, wired in `lib/scan.mjs` and the CLI:
  - `lib/capabilities.mjs`, the text patterns for each capability
  - `lib/checks/capability-diff.mjs`, the rules
- `lib/tarball.mjs` walks each tar entry once. Its cache keeps a summary per tarball: the file list, the capability set, and the code bytes.
- One tarball client serves source diff and capability diff, so a tarball downloads once per run.
- The check reuses `previousRelease` from `lib/checks/release-behaviour.mjs`.
- Data ownership: `scanner` owns the scan report files. Findings gain the check id `capability-diff`, and the report shape stays the same.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because no field changes.
- Version: 0.9.0 to 0.10.0

## Capabilities

| Capability | Text pattern in a `.js`, `.cjs`, or `.mjs` file |
|-----------|-------------------------------------------|
| network | a `require`, `import`, or `from` of `http`, `https`, `http2`, `net`, `dgram`, `tls`, or `dns`, or `fetch(`, `XMLHttpRequest`, or `new WebSocket` |
| filesystem | a `require`, `import`, or `from` of `fs` or `fs/promises` |
| child process | a `require`, `import`, or `from` of `child_process` |
| dynamic code | `eval(`, `new Function(`, or a `require`, `import`, or `from` of `vm` |
| obfuscation | an `_0x` name with 4 or more hex digits, or 20 or more `\x` escapes in a row |

A `node:` prefix counts the same.

## Rules

| Condition | Decision | Points |
|-----------|----------|--------|
| The release adds obfuscation | warn | 40 |
| The release adds child process use | warn | 20 |
| The release adds dynamic code | warn | 20 |
| The release adds network use | warn | 10 |
| The release adds filesystem use | warn | 5 |
| A patch release grows its code by over half and by over 100,000 bytes | warn | 10 |
| The version came out over 365 days ago, has no previous release, or lacks a sha512 hash on either side | no download | - |
| A tarball cannot be read | info | 0 |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the capability scan, the summary cache, the rules, and the flag.
- Out: a full parse, data flow, reachability, native binaries, and WebAssembly.
- Deferred: none.

## Assumptions
- Text patterns find most capability use in published JavaScript. Impact if wrong: some added use goes unseen.

## Risks
- A release adds a capability in good faith. Likelihood low, impact low. 0 of 112 sampled pairs did. A warn asks for review.
- Downloads slow a large scan. Likelihood medium, impact low. The 365-day window, 4 downloads at once, the shared cache, and the flag bound the cost.
- A hostile tarball exhausts memory. Likelihood low, impact medium. The ADR-0018 caps and a 5 MB file cap apply.

## Dependencies
- Upstream: npm registry, GitHub REST API, OSV, EPSS, KEV, deps.dev, npm-high-impact on GitHub.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-048 - tarball-capabilities | ravintio-implement | Pure text scan and a cache change |
| REQ-049 - capability-rules | ravintio-implement | Rules over 2 tarball summaries |
| REQ-050 - capability-wiring | ravintio-implement | Scan wiring, the flag, and docs |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 03:00 AM UTC
