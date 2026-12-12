---
title: "Acceptance Evidence - 0000001-scan-skeleton"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the scan skeleton."
---
# Acceptance Evidence - 0000001-scan-skeleton

**Decision:** accepted. Each criterion passed a run or carries a `not-verifiable` reason. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 12 of 12 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 83 passed, 0 failed |
| Baseline | No new failures. The base commit had no suite. |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 1 (S-001).

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-001 AC-1, AC-2, AC-3 | `src/scanner/test/github.test.mjs:71`, `:109`, `:118` |
| REQ-002 AC-1, AC-2, AC-3 | `src/scanner/test/lockfile.test.mjs:35`, `:90`, `:98` |
| REQ-003 AC-1, AC-2 | `src/scanner/test/score.test.mjs:42`, `:53` |
| REQ-003 AC-3 | `src/scanner/test/report.test.mjs:46` |
| REQ-004 AC-1, AC-2, AC-3 | `src/scanner/test/cli.test.mjs:60`, `:67`, `:82` |
| NFR-001 | `src/scanner/test/scan.test.mjs:145` |
| NFR-002 | `src/scanner/test/cli.test.mjs:159` |
| NFR-003 | `src/scanner/test/github.test.mjs:142` |

## Security

- Critical: 0. High: 0.
- S-001 (medium): raw HTML in the Markdown report. Mitigated in `src/scanner/lib/report.mjs`.
- S-003 and S-004 (low): default report file mode and a full read before the size cap. Both accepted.

## Execution evidence

- 9 criteria and 2 NFRs verified by running the CLI. See `plan/current/verification-report.md`.
- A fake token against `api.github.com` gave exit 2 and 0 token matches in the output.
- 1,000 package versions scanned in 36 ms.
- `not-verifiable`:
  - REQ-001 AC-1 and AC-2: the session has no real token.
  - REQ-002 AC-2: the CLI can't show an empty list on its own.
  - REQ-003 AC-2: no shipped check emits `block` yet.
- `unverified (docs only)`: NFR-003. A live 30-second stall can't run here.

## Search evidence

No check reported a missing program.

## Docs edit pass

- 11 changed docs reviewed. 6 changed in 1 cycle.
- Final `prose-check.mjs` exit code: 0.
