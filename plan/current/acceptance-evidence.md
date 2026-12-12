---
title: "Acceptance Evidence - 0000004-registry-identity"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the registry identity check."
---
# Acceptance Evidence - 0000004-registry-identity

**Decision:** accepted. Each criterion passed a live run or a named test. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 12 of 12 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 676 passed, 0 failed |
| Baseline | No new failures against the 614-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 7 gaps before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-025 AC-1, AC-2, AC-3 | `src/scanner/test/registry.test.mjs:62`, `src/scanner/test/registry.test.mjs:95`, `src/scanner/test/registry.test.mjs:120` |
| REQ-026 AC-1, AC-2, AC-3 | `src/scanner/test/registry-identity.test.mjs:63` suite, `src/scanner/test/registry-identity.test.mjs:103`, `src/scanner/test/registry-identity.test.mjs:133` |
| REQ-027 AC-1, AC-2, AC-3 | `src/scanner/test/registry-identity.test.mjs:256`, `src/scanner/test/registry-identity.test.mjs:268`, `src/scanner/test/registry-identity.test.mjs:281` |
| REQ-028 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:999`, `src/scanner/test/scan.test.mjs:1039`, `src/scanner/test/scan.test.mjs:1062` |
| NFR-025 to NFR-028 | The REQ-025 and REQ-028 tests above |

## Security

- Critical: 0. High: 2, both mitigated.
- S-001 (high): a forged nested copy of a version hid behind a genuine copy. Differing copies now block.
- S-002 (high): a run-wide failure dropped answers fetched earlier. Cached answers now stay.
- S-003 (medium): an entry with no URL sent its name to the public registry. It now skips.
- S-007 (low): a scoped name the registry lacks gets info. The security report accepts it.

## Execution evidence

- The CLI scanned 3 lockfiles against the live npm registry. See `plan/current/verification-report.md`.
- A forged hash blocked with 100 points, and a forged tarball URL blocked with 80.
- `flatmap-stream` 0.1.1, which npm removed, blocked with 80.
- `@types/node` 26.6.12, 2 days old, warned with 20.
- Private-host and no-URL entries sent no registry call.
- `not-verifiable`: none. A live package under 30 days old was not at hand, so a test covers that rule.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 6 changed docs and made 9 changes in 2 cycles. The agent made 1 more.
- The changes corrected 3 claims against the code, such as the scoped 404 rule and the 5xx stop.
- Final `prose-check.mjs` exit code: 0.
