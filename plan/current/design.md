# Design - 0000076-crates-gems-reputation

## Feature
- Problem: Rust and Ruby packages get no registry identity or reputation finding.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000075-hackage-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000076-crates-gems-reputation
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-133: As a Rust or Ruby project owner, I see a block on a forged lockfile hash and a warn on a suspicious young crate.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the crates.io index and API, and the RubyGems versions API.

## Architecture Layer
- Latency target: one hash read per package. Two more crates.io reads per young crate.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: each client sends only a checked package name. The crates.io client sends a generic user agent.
- Auth: none.
- Data classification: internal.
- Observability: a failed read gives an `info` maintenance finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `registry-data.mjs`, with a crates.io client and a RubyGems client.
- Each client gives `hashes(pkg)` for the version's registry hash. The crates.io client also gives `stats(pkg)` for reputation.
- The registry identity check takes a map of hash clients and serves `IDENTITY_ECOSYSTEMS`. The reputation check takes a map of stats clients and serves `REPUTATION_ECOSYSTEMS`.
- Both checks keep their npm rules for npm records.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.55.0 to 0.56.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A crates.io record with a `Cargo.lock` checksum | Compare it with the index `cksum` |
| A RubyGems record with a `CHECKSUMS` hash | Compare it with the versions API `sha` for its platform |
| A differing hash | Block at 100 points |
| No lockfile hash | No finding, as `integrity-missing` covers it |
| A record from another registry | An `info` finding and no request |
| A crate created in the last 365 days | Read its downloads and dependents, then apply the npm reputation rules |
| A failed read | An `info` finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Registry hash checks for crates.io and RubyGems records. Reputation checks for crates.io records.
- Out: RubyGems reputation, as RubyGems serves no download time series. Crates and gems from other registries.
- Deferred: none.

## Assumptions
- crates.io keeps 90 days of daily downloads in `/downloads`. Impact if wrong: the spike rule gets no input.

## Risks
- crates.io refuses or rate-limits the scanner. Likelihood medium, impact low. A failed read gives an `info` finding.
- A yanked crate version leaves the index. Likelihood low, impact low. A missing version gives an `info` finding.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-137 - Rust and Ruby reputation | ravintio-implement | Registry clients and check wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 11:22 PM UTC
