---
title: "Acceptance Evidence - 0000012-policy-reachability"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the import read, unused rule, dev-only weight, and allowlist."
---
# Acceptance Evidence - 0000012-policy-reachability

**Decision:** accepted. Each criterion passed a live CLI scan of a real express checkout or a named test. AC-4 has no live run, as the session proxy refuses GitHub repo access. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 7 of 7 brief criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 1183 passed, 0 failed |
| Baseline | No new failures against the 1121-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. P2 rework fixed 4 review defects and skipped a read with 0 source files.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-057 imports | `src/scanner/test/imports.test.mjs:19`, `:34`, `:127`, `:158`, and `src/scanner/test/repo-archive.test.mjs:36` |
| REQ-058 unused and dev weight | `src/scanner/test/unused-dependency.test.mjs:17`, `:57`, and `src/scanner/test/known-vulnerability.test.mjs:1370` |
| REQ-059 allowlist and wiring | `src/scanner/test/policy.test.mjs:38`, `:63`, `:92`, `:148` |
| NFR-061 to NFR-064 | `policy.test.mjs` archive call counts, `repo-archive.test.mjs` header checks, the archive size and linear time tests, and the unused points test |

## Security

- Critical: 0. High: 0.
- S-001 (medium): a hostile 1 MB file took 80 s to read. Linear patterns and a timing test cover it.
- S-002 to S-006 (low): missed import forms, the token on the redirect, link escape, an allowlist over malware, and archive size. Each has a mitigation and tests.

## Execution evidence

- A live scan of express 4.21.2 read 12 source files and found all 31 runtime dependencies.
- Decisions moved from allow 325, warn 46, block 1 on `main` to allow 327, warn 44, block 1. The dev-only weight caused the change.
- The allowlist relaxed `glob`, kept the `handlebars` block, and missed `ejs@3.1.10` against the installed 3.1.9.
- AC-4 is `not-verifiable` live: the session proxy refuses GitHub repo access.
- No report named a missing program.

## Docs edit pass

- Changed docs: `docs/policy-checks.md`, `docs/adr/0024-policy-and-reachability.md`, `README.md`, `docs/usage.md`, `docs/checks.md`, `src/scanner/docs/data-contract.md`, `docs/architecture-overview.md`, `docs/dependency-graph.md`, and `docs/component-registry.md`.
- A subagent made 16 edits in 7 files over 2 cycles. The final `prose-check.mjs` exit code is 0.
