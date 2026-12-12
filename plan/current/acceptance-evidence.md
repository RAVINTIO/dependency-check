---
title: "Acceptance Evidence - 0000005-name-traps"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the name traps check."
---
# Acceptance Evidence - 0000005-name-traps

**Decision:** accepted. Each criterion passed a live run or a named test. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 12 of 12 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 733 passed, 0 failed |
| Baseline | No new failures against the 676-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 3 defects before P3. P3 renamed 1 test whose name contradicted its assertion.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-029 AC-1, AC-2, AC-3 | `src/scanner/test/popular.test.mjs:72`, `src/scanner/test/popular.test.mjs:106`, `src/scanner/test/popular.test.mjs:137` |
| REQ-030 AC-1, AC-2, AC-3 | `src/scanner/test/name-traps.test.mjs:115`, `src/scanner/test/name-traps.test.mjs:122`, `src/scanner/test/name-traps.test.mjs:128` |
| REQ-031 AC-1, AC-2, AC-3 | `src/scanner/test/name-traps.test.mjs:205`, `src/scanner/test/name-traps.test.mjs:212`, `src/scanner/test/name-traps.test.mjs:251` |
| REQ-032 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:1168`, `src/scanner/test/cli.test.mjs:787`, `src/scanner/test/scan.test.mjs:1200` |
| NFR-029 to NFR-032 | The REQ-029 and REQ-032 tests above, and `src/scanner/test/name-traps.test.mjs:187` for speed |

## Security

- Critical: 0. High: 1, mitigated.
- S-001 (high): a mirror entry with an extra forged digest passed as a mirror. Every digest of a shared algorithm now has to match.
- S-002 (medium): a failed public lookup stopped later identity lookups. The public lookups now use a separate client.
- S-003 (medium): public lookups send private-host names to npm. The `--no-public-lookup` flag stops them.

## Execution evidence

- The CLI scanned 2 lockfiles against the live list and the live npm registry. See `plan/current/verification-report.md`.
- `expresss` and `crossenv` each warned with 40 points and named the popular package.
- A mirrored `lodash` with the public hash got no finding. `debug` on a private host with another hash warned with 40.
- With `--no-public-lookup`, no confusion finding appeared.
- A 404 list URL gave each covered entry 1 info finding, and the scan returned normally.
- `not-verifiable`: none.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 9 changed docs and made 15 changes in 1 cycle.
- The changes corrected 6 claims against the code, such as the mirror hash rule and the list failure scope.
- Final `prose-check.mjs` exit code: 0.
