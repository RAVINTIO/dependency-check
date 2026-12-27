# Design - 0000117-redirect-literal-url

## Feature
- Problem: the redirect signal fires on a navigation call and an unrelated URL in one file, and the entry file ignores `exports`.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000115-redirect-version-gate-2026-12-25/` and code in `src/scanner/`)
- Feature ID: 0000117-redirect-literal-url
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-176: As a developer, I get a redirect block only when the entry file sends the page to a hard-coded outside URL.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: all 44 siblings still match. The `exports` entry ships only if the live study finds 0 benign blocks with it.
- Integrations: npm registry.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: not constrained.
- Security: tarball bytes stay in memory.
- Auth: none.
- Data classification: public registry data.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/capabilities.mjs`: `redirectsPage` needs a quoted outside URL as the call argument or the assigned value. A plain name also counts when the file declares it with such a URL, as the 9 oldest siblings do.
  - `src/scanner/lib/registry.mjs`: the slim version keeps `exportsMain`, the string target of the `.` export.
  - `src/scanner/lib/checks/registry-identity.mjs`: `entryCandidates` adds the `exportsMain` paths.
  - `src/scanner/test/young-redirect.test.mjs` and registry tests.
  - `src/scanner/test/fixtures/corpus/young-tarball-study.mjs`: reports the production entry rule.
  - `docs/capability-checks.md`, `docs/checks.md`, and ADR-0099.
- Tests: unit tests, plus the live study.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.88.0 to 0.89.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `window.location.assign('https://x.io/a')` | Redirect |
| `location.href = "https://x.io"` | Redirect |
| `const d = 'https://x.io'; location.replace(d)` | Redirect |
| `location.href = I.url` with an outside URL elsewhere | No redirect |
| `exports` `.` names `dist/index.js`, and that file redirects | Entry match |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the URL tie, the `exports` entry, tests, the study, and docs.
- Out: the age gate.
- Deferred: none.

## Assumptions
- Malware hard-codes its target. Impact if wrong: a redirect through a variable passes with a warning.

## Risks
- An attacker moves the URL into a variable. Likelihood medium, impact medium. The rule trades this for precision. Backlog can weigh a data-flow check.

## Dependencies
- Upstream: ADR-0099 and row 0000115.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-180 - Literal redirect URL | ravintio-implement | Pattern, registry, and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 27 Dec 2026 @ 09:05 PM UTC
