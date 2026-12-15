# Design - 0000058-ruby-registry-checks

## Feature
- Problem: gems skip the licence and maintenance checks.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000057-rust-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000058-ruby-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-119: As a Ruby project owner, I see licence and maintenance findings for gems.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the RubyGems version API.

## Architecture Layer
- Latency target: one RubyGems read per gem version per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 1,000,000 bytes.
- Security: the client checks each gem name and version before any request, encodes both, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: a failed read gives a maintenance info finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/rubygems-info.mjs`, and `releaseInfoClients` adds it for `gem`.
- The maintenance check warns on `yanked` before it reads `found`, so a missing version can warn.
- `LICENCE_ECOSYSTEMS` gains Gem.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.42.0 to 0.43.0

## Rules

| Condition | Outcome |
|-----------|---------|
| RubyGems lists one licence | The licence check judges it |
| RubyGems lists several licences | The check joins them with `OR`, as the gemspec offers a choice |
| RubyGems lists none | The no-licence warn |
| A gem from a source other than `rubygems.org` | No request and no finding |
| A 404 for a `rubygems.org` gem | No licence finding. A maintenance warn at the deprecated weight, with the reason "version yanked or removed from RubyGems" |
| A failed read | No licence finding. A maintenance info finding |
| A GitHub `source_code_uri` or `homepage_uri` | The maintenance check reads its Scorecard, as for the other release-data clients |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Ruby licence and maintenance checks.
- Out: Rust reputation and registry identity checks.
- Deferred: none.

## Assumptions
- A gem's `licenses` list offers a choice of licence. Impact if wrong: a tier may differ.

## Risks
- A scan of a large Ruby project spends one RubyGems read per gem. Likelihood medium, impact low. The cache keeps one read per version per scan.

## Dependencies
- Upstream: RubyGems API, deps.dev Scorecard.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-123 - Ruby checks | ravintio-implement | Client and check wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:13 AM UTC
