---
title: "Verification Report - 0000007-maintenance-health"
summary: "Each acceptance criterion checked by live scans against the real npm registry and deps.dev, by the CLI, and by named tests."
---
# Verification Report - 0000007-maintenance-health

## What ran

- `npm install --package-lock-only` built a probe lockfile of 121 versions. Its roots are left-pad, request, chalk, lodash, express, is-even, and colors.
- The real CLI scanned that folder with `--no-source-diff`. Registry and deps.dev answers came from the live services.
- A counting script ran `runScan` on the same folder. It wrapped the feed fetch to count deps.dev calls and headers.
- A second counting run made every deps.dev call fail, to stand in for an outage.
- Each run had no GitHub token in the environment, and no repo file changed.
- The session sandbox resolves no DNS for Node's own `fetch`. Each live run set `NODE_USE_ENV_PROXY=1` to route through the session proxy.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 deprecated version warns 30 | CLI | verified | left-pad 1.3.0, request 2.88.2, har-validator 5.1.5, and uuid 3.4.0 each got warn 30, `version deprecated by its publisher on npm`. |
| Brief AC-2 archived repo warns 30 | CLI | verified | left-pad, is-even, and is-odd got warn 30, `source repo archived on GitHub`. left-pad scored 60. |
| Brief AC-3 idle repo adds 5 | CLI and tests | verified | request and har-validator got 5 points for an idle repo. chalk and express, with recent releases, got none. `src/scanner/test/maintenance-health.test.mjs:86` covers a recent release. |
| Brief AC-4 sole maintainer and low Scorecard add 5 each | CLI | verified | lodash got 5 for 1 maintainer. is-even got 5 for `OpenSSF Scorecard 2 of 10, below 3`. |
| Brief AC-5 unknown repo or stale Scorecard adds nothing | Tests | verified | `maintenance-health.test.mjs:108` covers an unknown repo and a GitLab host. `:86` covers a Scorecard 400 days old. Every live Scorecard was under 365 days old, so no live run could show the stale case. |
| Brief AC-6 one call per repo, no token | Counting script | verified | 119 deps.dev calls for 119 unique repos across 121 versions. 0 calls carried `Authorization`. |
| Brief AC-7 failure gives info, later calls stop | Counting script and CLI | verified | With every call failing, 8 calls went out, which is the first batch in flight. All 121 versions got 1 info finding. The CLI run without the proxy gave `maintenance lookup failed (network)` on 121 versions and still wrote both reports. |
| REQ-042 registry fields | Tests | verified | `src/scanner/test/registry.test.mjs:341` keeps a boolean deprecation mark per version and the maintainer count. |
| REQ-044 wiring | Tests | verified | `src/scanner/test/scan.test.mjs:1422`, `:1439`, and `:1449` cover token isolation, one call per repo, and a 503 outage. |
| Review fixes | Tests | verified | `maintenance-health.test.mjs:190` to `:206` cover the rounded score, a negative score, and future dates. |

## Self-corrections

- The first live scan put 17 finished micro-packages at exactly 20 points through idle 10, sole maintainer 5, and low Scorecard 5. They warned.
- The design says those weak signs never warn alone. Idle fell to 5 points, and warns fell from 29 to 14.

## Not verified live

- A Scorecard over 365 days old. deps.dev dated every sampled Scorecard 2026-08-24. Tests cover the rule.
