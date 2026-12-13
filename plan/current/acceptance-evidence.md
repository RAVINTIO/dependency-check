---
title: "Acceptance Evidence - 0000011-licence-sbom"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the licence check and SBOM."
---
# Acceptance Evidence - 0000011-licence-sbom

**Decision:** accepted. Each criterion passed a crafted-lockfile probe through the CLI, a live scan, or a named test. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 7 of 7 brief criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 1121 passed, 0 failed |
| Baseline | No new failures against the 1064-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. P2 rework fixed 1 review defect and 2 SBOM nits.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-054 licence data | `src/scanner/test/licence.test.mjs:12` |
| REQ-055 licence rules | `src/scanner/test/licence-check.test.mjs:46` |
| REQ-056 SBOM, wiring, and flags | `src/scanner/test/sbom.test.mjs:39`, `:111`, `:128`, and `src/scanner/test/cli.test.mjs:947` |
| NFR-057 to NFR-060 | `licence.test.mjs` length and depth tests, `sbom.test.mjs` mode and clash tests, and `licence-check.test.mjs` reason pattern test |

## Security

- Critical: 0. High: 0.
- S-001 (medium): a failed SBOM write left files and hid the report paths. A fix and 2 tests cover it.
- S-002 to S-004 (low): hostile licence text, slug traversal, and name clashes. Each has a mitigation and tests.
- S-005 (low): the report licence comes from the lockfile only. It stays accepted.

## Execution evidence

- The crafted probe verified AC-1 to AC-7. See the verification report.
- The live scan of 553 package versions gave allow 500, warn 51, block 2, against 501, 50, 2 before.
- The live SBOM held 553 components with mode 0600.
- No report named a missing program.

## Docs edit pass

- Changed docs: `docs/licence-checks.md`, `docs/adr/0023-licence-rules-and-sbom.md`, `README.md`, `docs/usage.md`, `docs/checks.md`, `src/scanner/docs/data-contract.md`, `docs/architecture-overview.md`, `docs/dependency-graph.md`, and `docs/component-registry.md`.
- A subagent made 10 edits in 3 files over 2 cycles. The final `prose-check.mjs` exit code is 0.
