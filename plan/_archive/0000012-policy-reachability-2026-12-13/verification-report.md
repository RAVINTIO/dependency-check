---
title: "Verification Report - 0000012-policy-reachability"
summary: "Each acceptance criterion checked by live CLI scans of a real express checkout, an offline CLI run, and named tests."
---
# Verification Report - 0000012-policy-reachability

## What ran

- `npm pack express@4.21.2` gave a real source tree. `npm install --package-lock-only --ignore-scripts` gave its lockfile of 402 entries.
- The CLI binary scanned that folder 3 times: with defaults, with `--no-imports` and 3 `--allow-package` entries, and with a bad spec.
- The `main` branch code scanned the same folder once, for a before and after count.
- Each run had no GitHub token in the environment. The live runs set `NODE_USE_ENV_PROXY=1` to reach the session proxy.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 unused runtime dependency warns 10 | Tests and live | verified | Live, the read found all 31 runtime dependencies of express, so 0 got the finding. `src/scanner/test/policy.test.mjs:38` flags the unimported one. |
| Brief AC-2 import forms and skips | Tests and live | verified | Live, the read took 12 files and skipped `node_modules`. `src/scanner/test/imports.test.mjs:34`, `:127`, `:158` |
| Brief AC-3 importScan and skip | Live | verified | The report held `{"status":"read","files":12}`, and with `--no-imports` the skip reason `imports turned off`. |
| Brief AC-4 GitHub archive, no token on the archive host | Tests | not-verifiable live | The session proxy refuses GitHub repo access. `src/scanner/test/repo-archive.test.mjs:36` checks both requests' headers. |
| Brief AC-5 dev-only advisories weigh half, blocks stay | Live | verified | 32 dev-only findings carried half points. Decisions moved from allow 325, warn 46 to allow 327, warn 44. Dev-only `handlebars` 4.7.7 still blocked. |
| Brief AC-6 allowlist | Live | verified | `glob` decided `allow` with the finding and kept score 45. `handlebars` stayed `block`. `ejs@3.1.10` missed the installed 3.1.9. |
| Brief AC-7 no-imports | Live and tests | verified | The report recorded the skip. `src/scanner/test/policy.test.mjs:63` counts 0 archive requests. |
| REQ-057 imports | Tests | verified | `src/scanner/test/imports.test.mjs:19` to `:158` and `src/scanner/test/repo-archive.test.mjs:36` |
| REQ-058 unused and dev weight | Tests | verified | `src/scanner/test/unused-dependency.test.mjs:17`, `:57`, and `src/scanner/test/known-vulnerability.test.mjs:1370` |
| REQ-059 allowlist and wiring | Tests | verified | `src/scanner/test/policy.test.mjs:38`, `:63`, `:92`, `:148` |

## Live scan

- Defaults: allow 327, warn 44, block 1. The `main` code gave allow 325, warn 46, block 1.
- With 3 allowlist entries and `--no-imports`: allow 328, warn 43, block 1.
- `--allow-package ../x` exited 2 and printed the usage line.
