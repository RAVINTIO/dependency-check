# Design - 0000099-shared-http-client

## Feature
- Problem: nine registry clients repeat the same GET and promise cache code.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000093-young-npm-malware-block-2026-12-19/` and code in `src/scanner/`)
- Feature ID: 0000099-shared-http-client
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-156: As a maintainer, I change GET and cache behaviour in one module.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero dependencies, no behaviour change.
- Integrations: unchanged.

## Architecture Layer
- Latency target: unchanged.
- Availability target: not applicable. Recorded in scope.
- Scalability target: unchanged.
- Security: one place enforces the timeout, the byte cap, and body release.
- Auth: unchanged.
- Data classification: public package metadata.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `src/scanner/lib/http-get.mjs` exports `getBody(fetch, url, { json, maxBytes, headers?, redirect? })`, `GONE`, `TIMEOUT_MS`, and `cached(read)`.
- Tests: `http-get.test.mjs`, plus the existing client tests unchanged.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.75.0 to 0.76.0

## Rules

| Condition | Outcome |
|-----------|---------|
| 404 | `GONE`, body released |
| Other non-OK status | Throws with `kind: 'status'`, body released |
| OK | Body read under `maxBytes` |
| A cached read rejects | The rejection stays cached for the run |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the shared module and nine clients.
- Out: splitting `registry-data`, and tarball and GitHub reads.
- Deferred: none.

## Assumptions
- Existing tests pin client behaviour. Impact if wrong: the mutation runner catches the slip.

## Risks
- A JSON body of `null` reads like a 404. Likelihood low, impact medium. `GONE` is a unique symbol, not null.
- A client keeps a subtle difference, such as a header. Likelihood medium, impact medium. Tests pin exact URLs and headers.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-161 - Shared HTTP client | ravintio-implement | Module, then three parallel client batches |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:52 PM UTC
