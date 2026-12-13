---
title: "Acceptance Evidence - 0000009-capability-diff"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the capability diff check."
---
# Acceptance Evidence - 0000009-capability-diff

**Decision:** accepted. Each criterion passed a crafted-release probe through `runScan`, a live scan, or a named test. No real recent release added a capability, so the crafted probe covers each rule. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 7 of 7 brief criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 1023 passed, 0 failed |
| Baseline | No new failures against the 984-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. P2 rework fixed 4 review defects and 1 review nit, with 9 tests.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-048 patterns and summary | `src/scanner/test/capabilities.test.mjs:82`, `src/scanner/test/tarball.test.mjs:408`, `src/scanner/test/tarball.test.mjs:426` |
| REQ-049 rules | `src/scanner/test/capability-diff.test.mjs:80`, `:87`, `:113`, `:128`, `:147`, `:176`, `:200` |
| REQ-050 wiring and flag | `src/scanner/test/scan.test.mjs` REQ-050 block, `src/scanner/test/cli.test.mjs:865` |
| NFR-049 to NFR-052 | `capability-diff.test.mjs:176` for calls, `tarball.test.mjs:408` for contents, `capability-diff.test.mjs:147` for reasons, and `capability-diff.test.mjs:101` for noise |

## Security

- Critical: 0. High: 0.
- S-001 and S-002 (medium): minified loads, template literal names, and global `fetch` and `eval` calls went unmatched. Each has a fix and a test.
- S-003 and S-004 (low): an oversized previous file and a duplicate tar entry gave false capabilities. Each has a fix and a test.
- S-005 and S-006 (low): runtime-built names and oversized hostile files hide a capability. Both stay accepted.

## Execution evidence

- A crafted minified release got warns of 40, 20, and 20, for a score of 80. See `plan/current/verification-report.md`.
- A crafted patch release got 10 for network use, 5 for filesystem use, and 10 for growth.
- Old and first releases sent 0 tarball requests. A broken tarball gave 1 info finding.
- With the check off, 0 tarball requests went out. No report held a file name or code.
- A live scan of 553 versions sent 228 unique tarball requests with 0 Authorization headers. It gave 0 findings and kept every decision.
- `not-verifiable` live: a real recent release that adds a capability, as no sampled one did.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 8 changed docs and made 8 changes in 4 of them, in 2 cycles.
- The changes matched the obfuscation, oversized file, and flag wording to the code.
- Final `prose-check.mjs` exit code: 0. Final `docs-check.mjs` exit code: 0.
