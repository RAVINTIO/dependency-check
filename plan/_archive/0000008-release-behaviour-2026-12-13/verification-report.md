---
title: "Verification Report - 0000008-release-behaviour"
summary: "Each acceptance criterion checked by live scans against the real npm registry, by the CLI, and by named tests."
---
# Verification Report - 0000008-release-behaviour

## What ran

- `npm install --package-lock-only` built a probe lockfile of 553 versions. Its roots include express, webpack, eslint, sharp, next, and puppeteer.
- A hand-built lockfile held 3 real releases that added an install script, with the release before each.
  - The 3 releases: core-js 2.6.6, es5-ext 0.10.54, and husky 5.1.0.
- The real CLI scanned both folders with `--no-source-diff`. Packuments came from the live npm registry.
- A counting script ran `runScan` on the hand-built folder and counted every registry request.
- Each run had no GitHub token in the environment, and no repo file changed. Each set `NODE_USE_ENV_PROXY=1` to reach the session proxy.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 added install script warns 40 | CLI | verified | core-js 2.6.6, es5-ext 0.10.54, and husky 5.1.0 each got warn 40, `install script added since the previous release`. Their previous releases got none. |
| Brief AC-2 changed script adds 10 | CLI and tests | verified | Before the age window, sharp 0.34.5 and bcrypt 6.0.0 got 10 points for a changed script. `src/scanner/test/release-behaviour.test.mjs:72` covers it with a recent date. |
| Brief AC-3 first-time publisher adds 10 | CLI and tests | verified | accepts 1.3.9 and tslib 2.9.1, both under 365 days old, got 10 points. `release-behaviour.test.mjs:156` passes GitHub Actions with provenance. |
| Brief AC-4 patch dependency adds 10 | CLI | verified | @humanfs/core 0.19.2 got `patch release adds 1 dependency: @humanfs/types`. |
| Brief AC-5 size jump adds 10 | Tests | verified | `release-behaviour.test.mjs:173` covers both limits. The only live jump, bcrypt 2.0.1, came out years ago, so the age window drops it. |
| Brief AC-6 first release, missing data, old weak sign | Tests and CLI | verified | `release-behaviour.test.mjs:105`, `:163`, and `:204`. Live, 28 weak signs on releases over 365 days old gave no finding. |
| Brief AC-7 no extra call, no script text | Counting script and CLI | verified | 6 versions gave 3 registry requests, all packuments. The Markdown report holds no script text. |
| REQ-045 slim fields | Tests | verified | `src/scanner/test/registry.test.mjs:384`, `:407`, and `:415`. |
| REQ-047 wiring | Tests | verified | `src/scanner/test/scan.test.mjs:1510`, `:1516`, and `:1523`. |
| Review fixes | Tests | verified | `release-behaviour.test.mjs:229` and `:236` cover equal publish times and leading zeros. |

## Self-corrections

- The first live scan of 553 versions gave 31 weak signs. 28 sat on releases over 365 days old.
- With maintenance signs, 10 old versions reached 20 points and warned. The 365-day window dropped those warns to 0.

## Not verified live

- A size jump on a recent release. No sampled release under 365 days old grew 5 times. Tests cover the rule.
