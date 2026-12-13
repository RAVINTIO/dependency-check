---
title: "Acceptance Evidence - 0000008-release-behaviour"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the release behaviour check."
---
# Acceptance Evidence - 0000008-release-behaviour

**Decision:** accepted. Each criterion passed a live run or a named test. No recent live release grew 5 times, so a test covers the size jump. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 9 of 9 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 984 passed, 0 failed |
| Baseline | No new failures against the 951-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. P2 rework added the 365-day window after a live scan, and fixed 2 review nits.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-045 AC-1, AC-2, AC-3 | `src/scanner/test/registry.test.mjs:384`, `src/scanner/test/registry.test.mjs:407`, `src/scanner/test/registry.test.mjs:415` |
| REQ-046 AC-1, AC-2, AC-3 | `src/scanner/test/release-behaviour.test.mjs:66`, `src/scanner/test/release-behaviour.test.mjs:72`, `src/scanner/test/release-behaviour.test.mjs:105` |
| REQ-047 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:1510`, `src/scanner/test/scan.test.mjs:1516`, `src/scanner/test/scan.test.mjs:1523` |
| NFR-045 to NFR-048 | `src/scanner/test/scan.test.mjs:1510` for calls, `src/scanner/test/registry.test.mjs:384` for the digest, `src/scanner/test/release-behaviour.test.mjs:133` for names, and `src/scanner/test/release-behaviour.test.mjs:85` for noise |

## Security

- Critical: 0. High: 0.
- S-001 (medium): weak release signs on old releases stacked with maintenance signs. The 365-day window removed those warns.
- S-002 and S-003 (low): equal publish times and leading zeros gave wrong results. Each has a fix and a test.
- S-004 and S-005 (low): a stolen token keeps the owner's name, and an old hostile release hides its weak signs. Both stay accepted.

## Execution evidence

- core-js 2.6.6, es5-ext 0.10.54, and husky 5.1.0 each warned with 40 points for an added install script. See `plan/current/verification-report.md`.
- A live scan of 553 versions gave 4 release findings after the window. 0 warns rested on weak signs alone.
- 6 versions cost 3 packument requests and no other call.
- No report held install script text.
- `not-verifiable` live: a size jump on a recent release, as no sampled one qualified.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 8 changed docs and made 11 changes in 4 of them, in 2 cycles.
- The changes named all 4 weak signs, and stated that the publisher and window rules need dates.
- Final `prose-check.mjs` exit code: 0. Final `docs-check.mjs` exit code: 0.
