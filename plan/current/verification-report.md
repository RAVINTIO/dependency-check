---
title: "Verification Report - 0000010-reputation"
summary: "Each acceptance criterion checked by a crafted-package probe through runScan, a live scan against the real npm registry search, and named tests."
---
# Verification Report - 0000010-reputation

## What ran

- A probe script ran `runScan` on a local folder that held 7 crafted packages.
  - The test fixture fed the packuments and search answers through `osvFetch`.
  - The script rendered the Markdown report.
  - It ran with the check on, with `reputation: false`, and with a search that answers 429.
- A counting script ran `runScan` on a live lockfile of 267 young packages from npm search. It ran with the check on and off.
- Each run had no GitHub token in the environment, and no repo file changed. The live run set `NODE_USE_ENV_PROXY=1` to reach the session proxy.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 spike warns 10 | Probe | verified | A 60-day-old package with 1,500 weekly and 2,000 monthly downloads got warn 10 and stayed `allow`. |
| Brief AC-2 unused popularity warns 10 | Probe | verified | A package with 30,000 weekly downloads and 0 dependents got warn 10. |
| Brief AC-3 both reach 20 | Probe | verified | That package also spiked, scored 20, and decided `warn`. |
| Brief AC-4 no finding for old, private, or missing | Probe | verified | A 400-day-old package and a private-host entry sent no search call. A name that search did not return gave no finding. |
| Brief AC-5 failure gives info, 429 stops calls | Probe and live | verified | A 429 gave 5 info findings after 4 calls, the calls already in flight. Live, a Cloudflare 429 stopped 242 calls. |
| Brief AC-6 one call per young name, no token | Probe and live | verified | 5 young names sent 5 calls. The live run sent 0 Authorization headers. |
| Brief AC-7 flag stops calls, safe reasons | Probe and CLI test | verified | With the check off, 0 search calls went out. A hostile answer with `<b>` and `evil` gave no finding and left no trace in the report. |
| REQ-051 client | Tests | verified | `src/scanner/test/npmsearch.test.mjs:33`, `:65`, `:97` |
| REQ-052 rules | Tests | verified | `src/scanner/test/reputation.test.mjs:83`, `:90`, `:137`, `:213`, and `src/scanner/test/registry.test.mjs:435` |
| REQ-053 wiring | Tests | verified | `src/scanner/test/scan.test.mjs:1590` and `src/scanner/test/cli.test.mjs:902` |

## Live scan

- Before the standalone rule, 6 of 6 answered names warned on 0 dependents. Each was a CLI or a platform binary.
- After the rule, 24 answered names gave 0 warns. A crafted CLI in the probe also skipped the rule.
- Decisions stayed at 145 allow and 122 warn, with the check on or off.

## Self-corrections

- The live probe found CLIs and platform binaries with 0 dependents. The slim cache marks such versions, and they skip that rule.
- The search refuses a name over 64 characters, so such a name gets no call.
- The review found that `prepare` skipped a name whose first entry came from a private host.

## Not verified live

- A real package with fake popularity. No sampled young package showed a spike, and the registry keeps no removed package.
- A full live run. The search rate limit stopped each live run after 24 to 40 calls.
