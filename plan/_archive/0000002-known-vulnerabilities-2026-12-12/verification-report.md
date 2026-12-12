---
title: "Verification Report - 0000002-known-vulnerabilities"
summary: "Each acceptance criterion checked by running the CLI against the live OSV API and inspecting its reports."
---
# Verification Report - 0000002-known-vulnerabilities

## What ran

- The CLI ran from the working tree with `node src/scanner/bin/dependency-check.mjs scan --path` on Node.js 22.23.5.
- The scratch lockfiles held lodash 4.17.20, flatmap-stream 0.1.1, and ms 2.1.3. Another held ms 2.1.3 alone. A third held 1,000 generated package versions.
- Live runs reached `api.osv.dev` through the session proxy with `NODE_USE_ENV_PROXY=1`.
- One run without that setting could not reach OSV. It served as the live failure case.
- No GitHub token was used. Nothing needed a teardown.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-005 AC-1 batches and dedupe | CLI on 1,000 package versions | verified | The scan finished with 1,000 `allow` and 0 unavailable warnings, so one batch call of 1,000 succeeded. The 1,500 split runs in the test at `src/scanner/test/osv.test.mjs:124`. |
| REQ-005 AC-2 paging and record cache | Test | unverified (docs only) | Live OSV sent no page token for these lockfiles. The test at `src/scanner/test/osv.test.mjs:151` covers it. |
| REQ-005 AC-3 no advisories | CLI on the ms-only lockfile | verified | Exit 0. ms 2.1.3 got `allow` with 0 findings. |
| REQ-006 AC-1 malicious package | CLI, JSON inspected | verified | flatmap-stream 0.1.1 got `block` from 3 malware advisories at 100 points each, one of them `MAL-2025-20690`. Exit 1. |
| REQ-006 AC-2 severity and fix version | CLI, JSON inspected | verified | lodash 4.17.20 got 2 HIGH findings at 40 and 2 MODERATE at 20. `GHSA-35jh-r3h4-6jhm` named fix 4.17.21. |
| REQ-006 AC-3 OSV failure | CLI with no proxy setting | verified | Exit 0. Each of 3 package versions got one `warn` at 20 with reason `vulnerability data unavailable: OSV POST /v1/querybatch failed: TypeError`. |
| REQ-007 AC-1 advisory in the JSON report | JSON inspected | verified | Each finding held `advisory` with id, aliases such as `CVE-2021-23337`, severity, `fixedIn`, and an `osv.dev` URL. |
| REQ-007 AC-2 fix version in Markdown | Markdown inspected | verified | The lodash row named `GHSA-35jh-r3h4-6jhm` and `Fixed in 4.17.21`. |
| REQ-007 AC-3 no advisories | CLI on the ms-only lockfile | verified | Decisions matched the feature 1 result for the same package: allow 1, warn 0, block 0. |
| NFR-004 OSV call count | Test | unverified (docs only) | The CLI does not count its calls. The test at `src/scanner/test/osv.test.mjs:397` counts them. |
| NFR-005 call timeout | Test | unverified (docs only) | A live 30-second stall can't run here. The test at `src/scanner/test/osv.test.mjs:371` checks the abort signal. |
| NFR-006 speed with OSV | CLI on 1,000 package versions | verified | 1,413 ms for the whole command against live OSV. |
| NFR-007 token isolation | Test | not-verifiable | No real token is available, and a fake token stops at GitHub before any OSV call. The test at `src/scanner/test/scan.test.mjs:365` inspects every OSV request. |

## Other observations

- lodash scored 100, capped from 120, and got `warn`. ADR-0004 keeps `block` for a `block` finding.
- Node.js prints an `EnvHttpProxyAgent` experimental warning with `NODE_USE_ENV_PROXY=1`. `docs/usage.md` now names the setting.
