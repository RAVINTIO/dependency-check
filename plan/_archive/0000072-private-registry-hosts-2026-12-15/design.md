# Design - 0000072-private-registry-hosts

## Feature
- Problem: Dart and Elixir packages from a private registry take public registry data of the same name.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000071-resolved-tree-hashes-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000072-private-registry-hosts
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-129: As a Dart or Elixir project owner, I see no public registry data for a package from my private registry.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: pub.dev and hex.pm, skipped for private entries.

## Architecture Layer
- Latency target: a private entry sends no request.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: no private name reaches pub.dev or hex.pm.
- Auth: none.
- Data classification: internal.
- Observability: the record `resolved` value names the private registry.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `pubspec-lock.mjs` sets `resolved` to `{url}/packages/{name}/versions/{version}.tar.gz` for a private host.
- `mix-lock.mjs` sets `resolved` to `hex:{repo}/{name}@{version}` for a repo other than `hexpm`.
- The pub and Hex clients skip any record with a `resolved` value, as they do for git entries.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.51.0 to 0.52.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A hosted pub entry with URL `https://pub.dev` or `https://pub.dartlang.org` | `resolved` stays empty |
| A hosted pub entry with any other URL | `resolved` names the archive URL, and no pub.dev request goes out |
| A hosted pub entry with no URL | `resolved` stays empty |
| A Hex entry with repo `hexpm` or no repo field | `resolved` stays empty |
| A Hex entry with another repo, such as `hexpm:acme` | `resolved` names the repo, and no hex.pm request goes out |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: private hosts in `pubspec.lock` and private repos in `mix.lock`.
- Out: reads from the private registry. OSV queries.
- Deferred: none.

## Assumptions
- A pub.dev mirror uses its own host. Impact if wrong: a mirror entry skips the public data.

## Risks
- A private name still meets OSV by name. Likelihood medium, impact low. The docs name the gap.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-133 - Private registry hosts | ravintio-implement | Parser change |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 11:00 PM UTC
