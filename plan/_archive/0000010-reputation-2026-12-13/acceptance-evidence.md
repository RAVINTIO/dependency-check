---
title: "Acceptance Evidence - 0000010-reputation"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the reputation check."
---
# Acceptance Evidence - 0000010-reputation

**Decision:** accepted. Each criterion passed a crafted-package probe through `runScan`, a live scan, or a named test. No live package showed fake popularity, so the crafted probe covers both signs. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 7 of 7 brief criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 1064 passed, 0 failed |
| Baseline | No new failures against the 1023-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. P2 rework added the standalone exemption and the name length limit after a live probe, and fixed 1 review nit.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-051 client | `src/scanner/test/npmsearch.test.mjs:33`, `src/scanner/test/npmsearch.test.mjs:65`, `src/scanner/test/npmsearch.test.mjs:97` |
| REQ-052 rules | `src/scanner/test/reputation.test.mjs:83`, `:90`, `:137`, `:213`, `:219`, and `src/scanner/test/registry.test.mjs:435` |
| REQ-053 wiring and flag | `src/scanner/test/scan.test.mjs:1590`, `src/scanner/test/cli.test.mjs:902` |
| NFR-053 to NFR-056 | `reputation.test.mjs` prepare test for calls, `scan.test.mjs:1590` for tokens, `npmsearch.test.mjs` hostile answer test for text, and `reputation.test.mjs` threshold test for noise |

## Security

- Critical: 0. High: 0.
- S-001 (medium): the 0-dependents rule fired on CLIs and platform binaries. The standalone exemption removed it.
- S-002 (low): the search rate limit stops later calls. It stays accepted, with an info finding per skipped name.
- S-003 (low): `prepare` skipped a name whose first entry came from a private host. A fix and a test cover it.
- S-004 (low): an attacker can fake dependents. It stays accepted.

## Execution evidence

- A crafted package with both signs scored 20 and warned. A spike alone scored 10 and stayed `allow`. See `plan/current/verification-report.md`.
- Old, private-host, and unanswered names gave no finding. A hostile answer left no trace in the report.
- A 429 stopped later calls, and each young name left got 1 info finding.
- With the check off, 0 search calls went out.
- Live, 24 answered young names gave 0 warns after the fix. Decisions stayed the same with the check on or off.
- `not-verifiable` live: a real package with fake popularity, and a full run past the rate limit.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 7 changed docs and made 4 changes in 2 of them, in 1 cycle.
- The changes matched the name length and dependents wording to the code.
- Final `prose-check.mjs` exit code: 0. Final `docs-check.mjs` exit code: 0.
