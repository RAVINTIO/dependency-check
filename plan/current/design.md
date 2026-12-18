# Design - 0000086-registry-cache

## Feature
- Problem: a repeat scan repeats every registry read.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000085-vex-output-2026-12-18/` and code in `src/scanner/`)
- Feature ID: 0000086-registry-cache
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-144: As a CI owner, I rerun a scan within the hour and it makes fewer network reads.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: none new.

## Architecture Layer
- Latency target: a cache hit reads one local file.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: an entry holds at most 16 MiB. A larger body skips the cache.
- Security: the cache holds only tokenless public reads. The folder gets mode 0700 and each entry 0600. A read with an `Authorization` or `Cookie` header skips the cache.
- Auth: none.
- Data classification: public registry data.
- Observability: none. A cache fault falls back to the network.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: a new `http-cache.mjs` wraps a fetch. The CLI passes the wrapped fetch to `runScan` as `osvFetch`. The GitHub fetch stays unwrapped.
- Data ownership: `scanner` owns the cache folder.
- Deployment: unchanged.
- API versioning: the JSON report schema does not change.
- Version: 0.65.0 to 0.66.0

## Rules

| Condition | Outcome |
|-----------|---------|
| GET with no body and no `Authorization` or `Cookie` header | Cacheable |
| Fresh entry for the URL, stored under one hour ago | Answer from the entry, with no request |
| Missing, stale, or corrupt entry | Read the network |
| Network answer 200 with a body up to 16 MiB | Store the entry |
| Any other answer | Return it, store nothing |
| Store fails | Return the answer, store nothing |
| `--no-cache` | No wrapper |
| No `--cache-dir` and no `XDG_CACHE_HOME`, `LOCALAPPDATA`, or `HOME` | No wrapper |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the GET cache, its folder, and two flags.
- Out: POST reads, token reads, non-200 answers.
- Deferred: a TTL flag.

## Assumptions
- One hour keeps registry data fresh enough. Impact if wrong: a scan misses a release made within the hour.

## Risks
- Another user plants a cache entry. Likelihood low, impact high. The folder has mode 0700. The cache turns off for a folder that another user owns or that others can write.
- The cache fills the disk. Likelihood low, impact low. Entries cap at 16 MiB, and the owner can delete the folder.

## Dependencies
- Upstream: none.
- Downstream: 0000087 parallel reads build on the wrapped fetch.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-148 - Registry read cache | ravintio-implement | New fetch wrapper |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 02:32 AM UTC
