---
title: "Verification Report - 0000003-exploit-priority"
summary: "Each acceptance criterion checked by running the CLI and the scan library against live OSV, EPSS, and KEV."
---
# Verification Report - 0000003-exploit-priority

## What ran

- The CLI ran from the working tree with `scan --path` on Node.js 22.23.5, with `NODE_USE_ENV_PROXY=1` to reach the live feeds.
- One scratch lockfile held lodash 4.17.20, flatmap-stream 0.1.1, ms 2.1.3, and vite 7.0.0.
- Another held jquery 3.4.1 and n8n 0.211.0. CISA lists CVE-2020-11023 for jquery in KEV.
- A third held 1,000 generated package versions.
- One `runScan` call pointed `kevUrl` at `www.cisa.gov`, which the session proxy refuses. It served as the live KEV failure case.
- No GitHub token was used. Nothing needed a teardown.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-008 AC-1 EPSS batches | CLI, JSON inspected | verified | Every advisory with a CVE held a live `epss` score, such as 0.13637 for `GHSA-35jh-r3h4-6jhm`. The 250-id split runs in `src/scanner/test/epss.test.mjs:127`. |
| REQ-008 AC-2 KEV once per run | CLI, JSON inspected | verified | jquery got `kev: true` from the live catalogue. The once-per-run count runs in `src/scanner/test/kev.test.mjs:84`. |
| REQ-008 AC-3 source failure | `runScan` with the refused KEV host | verified | Each package version got `exploit data unavailable: KEV request failed: TypeError`. |
| REQ-009 AC-1 KEV blocks | CLI, JSON inspected | verified | jquery 3.4.1: a MODERATE advisory gave `block` at 110 points with `Listed in CISA KEV.`. |
| REQ-009 AC-2 EPSS weight and breaking fix | CLI, JSON inspected | verified | lodash HIGH with EPSS 0.13 gave 55 points. Each n8n 0.211.0 fix above 1.0.0 gave `breakingFix: true` and the text `a breaking upgrade`. |
| REQ-009 AC-3 exploit data failure | `runScan` with the refused KEV host | verified | jquery dropped from `block` to `warn` with its OSV and EPSS weight, and `kev` was null. |
| REQ-010 AC-1 JSON fields | JSON inspected | verified | Each advisory held `cves`, `epss`, `kev`, and `breakingFix`. |
| REQ-010 AC-2 Markdown text | Markdown inspected | verified | The jquery row held `Listed in CISA KEV. EPSS 0.68.`. |
| REQ-010 AC-3 one download per run | Test | unverified (docs only) | The CLI does not count its calls. The test at `src/scanner/test/scan.test.mjs:457` counts them. |
| NFR-008 call count | Test | unverified (docs only) | Same reason. Tests at `src/scanner/test/epss.test.mjs:150` and `src/scanner/test/kev.test.mjs:176`. |
| NFR-009 call timeout | Test | unverified (docs only) | A live 30-second stall can't run here. Tests at `src/scanner/test/epss.test.mjs:284` and `src/scanner/test/kev.test.mjs:183`. |
| NFR-010 speed with feeds | CLI on 1,000 package versions | verified | 1,968 ms for the whole command against live OSV. No package had a CVE, so no EPSS or KEV call ran. |
| NFR-011 token isolation | Test | not-verifiable | No real token is available. The test at `src/scanner/test/scan.test.mjs:545` inspects every feed request. |
| NFR-012 record fetch limit | CLI on n8n 0.211.0 | verified | The scan fetched over 100 n8n advisory records and finished. The in-flight count runs in `src/scanner/test/known-vulnerability.test.mjs:611`. |

## Other observations

- n8n stayed at `block` without KEV data, because its CRITICAL advisories block on their own.
- The 1,000-version run took 1,968 ms here and 1,413 ms in feature 0000002. Network time differs between runs.
