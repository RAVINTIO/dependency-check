---
title: "Acceptance Evidence - 0000006-build-provenance"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the build provenance check."
---
# Acceptance Evidence - 0000006-build-provenance

**Decision:** accepted. Each criterion passed a live run or a named test. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 12 of 12 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 812 passed, 0 failed |
| Baseline | No new failures against the 733-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. P2 rework fixed the drop rule from live data and 7 review defects before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-033 AC-1, AC-2, AC-3 | `src/scanner/test/attestations.test.mjs:69`, `src/scanner/test/attestations.test.mjs:81`, `src/scanner/test/attestations.test.mjs:95` |
| REQ-034 AC-1, AC-2, AC-3 | `src/scanner/test/sigstore.test.mjs:204`, `src/scanner/test/sigstore.test.mjs:242`, `src/scanner/test/sigstore.test.mjs:263` |
| REQ-035 AC-1, AC-2, AC-3 | `src/scanner/test/build-provenance.test.mjs:106`, `src/scanner/test/build-provenance.test.mjs:117`, `src/scanner/test/build-provenance.test.mjs:140` |
| REQ-036 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:1299`, `src/scanner/test/registry.test.mjs:289`, `src/scanner/test/scan.test.mjs:1314` |
| NFR-033 to NFR-036 | The REQ-033 and REQ-036 tests above, and `src/scanner/test/sigstore.test.mjs:442` for speed |

## Security

- Critical: 0. High: 2, both mitigated.
- S-001 (high): a bundle with no GitHub Actions signer passed as verified. It now warns with 40 points.
- S-002 (high): a statement with no repo skipped the repo checks. The signer repo now meets the repository field in every case.
- S-008 (low): the verifier skips Merkle inclusion proofs. The security report accepts it.

## Execution evidence

- The CLI and a probe script scanned 3 lockfiles against the live npm registry. See `plan/current/verification-report.md`.
- 3 real attested packages verified, and 2 packages without provenance got no finding.
- A forged sha512 on `sigstore` 3.0.0 blocked with 100 points.
- `axios` 1.13.3 and `undici` 6.21.3 warned as provenance drops. A backport and a beta did not.
- A 503 on the attestations path gave each attested version 1 info finding.
- `not-verifiable`: none.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 8 changed docs and made 12 changes in 2 cycles.
- The changes put the rules in the order the code applies them, and corrected the trust, repo, and failure scope.
- Final `prose-check.mjs` exit code: 0.
