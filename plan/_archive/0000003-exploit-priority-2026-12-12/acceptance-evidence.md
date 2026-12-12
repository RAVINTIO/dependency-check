---
title: "Acceptance Evidence - 0000003-exploit-priority"
summary: "Check results, security findings, execution evidence, and the docs edit pass for exploit priority."
---
# Acceptance Evidence - 0000003-exploit-priority

**Decision:** accepted. Each criterion passed a run, or it carries a test cite and a reason. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 9 of 9 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 212 passed, 0 failed |
| Baseline | No new failures against the 143-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 2 defects before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-008 AC-1, AC-2, AC-3 | `src/scanner/test/epss.test.mjs:127`, `src/scanner/test/kev.test.mjs:84`, `src/scanner/test/epss.test.mjs:232` and `src/scanner/test/kev.test.mjs:126` |
| REQ-009 AC-1, AC-2, AC-3 | `src/scanner/test/known-vulnerability.test.mjs:357`, `:389`, `:524` |
| REQ-010 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:419`, `:445`, `:457` |
| NFR-008 | `src/scanner/test/epss.test.mjs:150`, `src/scanner/test/kev.test.mjs:176` |
| NFR-009 | `src/scanner/test/epss.test.mjs:284`, `src/scanner/test/kev.test.mjs:183` |
| NFR-010 | `src/scanner/test/scan.test.mjs:510` |
| NFR-011 | `src/scanner/test/scan.test.mjs:545` |
| NFR-012 | `src/scanner/test/known-vulnerability.test.mjs:611` |

## Security

- Critical: 0. High: 0.
- S-001 (medium): OSV fetches went on after a failure. Mitigated in `src/scanner/lib/limit.mjs`.
- S-003 and S-004 (low): a full read of the KEV body and no signature check on it. Both accepted.

## Execution evidence

- 7 criteria and 2 NFRs verified by running the CLI or the scan library against live feeds. See `plan/current/verification-report.md`.
- jquery 3.4.1 got `block` from its KEV listing, with EPSS 0.68 in the reason.
- n8n 0.211.0 fixes carried `breakingFix: true`.
- With the KEV host refused, jquery fell back to `warn` and got one `exploit data unavailable` info finding.
- `unverified (docs only)`: REQ-010 AC-3, NFR-008, and NFR-009. The CLI does not count calls, and a 30-second stall can't run here.
- `not-verifiable`: NFR-011. The session has no real token.

## Search evidence

No check reported a missing program.

## Docs edit pass

- 5 changed docs reviewed inline, with 26 added lines. 0 changes in 0 cycles.
- Final `prose-check.mjs` exit code: 0.
