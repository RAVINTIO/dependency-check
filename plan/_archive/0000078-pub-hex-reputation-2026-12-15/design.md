# Design - 0000078-pub-hex-reputation

## Feature
- Problem: Dart and Elixir packages get no registry identity or reputation finding.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000077-packagist-nuget-reputation-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000078-pub-hex-reputation
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-135: As a Dart or Elixir project owner, I see a block on a forged hash and a warn on an unused young Hex package.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the pub.dev package API and the hex.pm package, release, and search APIs.

## Architecture Layer
- Latency target: one identity read per package. Two more Hex reads per young package.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: each client sends only a checked package name and version.
- Auth: none.
- Data classification: internal.
- Observability: a failed read gives an `info` maintenance finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `registry-data.mjs` gains a pub client and a Hex client.
- Each client covers only records with no `resolved` value, as ADR-0066 marks private records.
- `PUB` and `HEX` join `IDENTITY_ECOSYSTEMS`. `HEX` joins `REPUTATION_ECOSYSTEMS`.
- The Hex client gives no monthly count, so the spike rule stays off for Hex.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.57.0 to 0.58.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A public pub record | Compare its hash with the pub.dev `archive_sha256` |
| A public Hex record | Compare its outer hash with the hex.pm release `checksum` |
| A differing hash | Block at 100 points |
| A private record | An `info` finding and no request |
| A Hex package created in the last 365 days | Read its weekly downloads and dependents, then apply the unused rule |
| A failed read | An `info` finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Registry identity checks for public pub and Hex records. Reputation checks for Hex records.
- Out: pub reputation, as pub.dev serves a 30-day count only. Packages from private pub hosts or Hex repos.
- Deferred: none.

## Assumptions
- hex.pm keeps `downloads.week` in the package record. Impact if wrong: a Hex package gets no reputation finding.

## Risks
- hex.pm changes its download fields. Likelihood low, impact medium. A missing field gives no reputation finding.
- The `depends:` search misses some dependents. Likelihood low, impact low. The rule only acts on a zero count, so a missed dependent can only add a warn.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-139 - Dart and Elixir reputation | ravintio-implement | Registry clients and check wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 11:33 PM UTC
