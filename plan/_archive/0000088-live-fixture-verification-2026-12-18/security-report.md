---
title: "Security Report - 0000088-live-fixture-verification"
summary: "Security review of the Go fixture recorder and replay test."
---
# Security Report - 0000088-live-fixture-verification

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | The recorder sends a credential | `src/scanner/test/fixtures/live/record-go.mjs` `read` | Low | It sends only an `accept` header to `api.deps.dev`, with no token |
| S-002 | A fixture holds private data | `src/scanner/test/fixtures/live/go-depsdev.json` | Low | It keeps public version times, stars, and forks for three public modules |
| S-003 | The replay test reaches the network | `src/scanner/test/live-fixtures.test.mjs` `replay` | Low | The fake fetch throws on any URL the fixture lacks |

No library code change, shell call, or new dependency. `package.json` has no `files` list, so `npm pack` ships the test folder with the recorder and fixture. Both hold public data only.

## Risk register cross-check

- R-212: mitigated, as each fixture names its record time and the recorder reruns in one command.
- R-213: mitigated, as S-003 states.

## Overall

Overall risk: low. No critical or high finding.
