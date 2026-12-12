# Security Report - build-provenance

**Feature:** 0000006-build-provenance
**Version:** 0.6.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | integrity | scanner | `bundleFindings` in `src/scanner/lib/checks/build-provenance.mjs` reported a bundle as verified when the signer had no GitHub workflow identity. An email-signed bundle could claim any repo. | Require a GitHub Actions issuer and a source repo from the Fulcio extensions | mitigated, test at `src/scanner/test/build-provenance.test.mjs:303` |
| S-002 | high | integrity | scanner | A statement with no repo skipped both repo checks, so a bundle from another repo passed. | Compare the signer repo with the repository field in every case | mitigated, test in `src/scanner/test/build-provenance.test.mjs` "compares the signer repo" |
| S-003 | medium | availability | scanner | `repoUrl` threw on a bad percent code, so an 80-point block became a 20-point check failure. | Catch the decode error and return null | mitigated, test "never throws on a repo string" |
| S-004 | medium | integrity | scanner | `sigstore.mjs` read the repo from the SAN, which names a reusable workflow's repo. | Read the Fulcio source repository extension with a DER walker | mitigated, test at `src/scanner/test/sigstore.test.mjs:284` |
| S-005 | low | integrity | scanner | The log body was not tied to the bundle's signature or certificate. | Compare both with the log body | mitigated, test at `src/scanner/test/sigstore.test.mjs:275` |
| S-006 | low | integrity | scanner | With no sha512 on either side, the subject purl went unchecked. | Check the purl first | mitigated, test "checks the purl when no sha512 hash is on either side" |
| S-007 | low | operational | scanner | A Rekor v2 entry has no signed entry timestamp and read as malformed. | Treat it as a trust gap | mitigated, test "gives trust, not malformed" |
| S-008 | low | integrity | scanner | The verifier skips Merkle inclusion proofs and RFC 3161 timestamps. | Accept. The signed entry timestamp proves the log entry. | not mitigated, accepted |

Credential handling: attestation calls use `osvFetch` with only an `Accept` header. The live probe found no `Authorization` header on any attestation call. The trust root holds public certificates and public keys only.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Key rotation (R-041) | Sigstore rotates Fulcio or Rekor keys | scanner | low | medium | A trust gap warns and never blocks | root update by hand |
| Build moved off CI (R-042) | Maintainer change | scanner | medium | low | Drop warns with 40 points | accepted |
| Crafted bundle (R-043) | Registry answer | scanner | low | medium | The verifier never throws, and the DER walker checks every length | none |
| Bundle text in a reason (R-044) | Registry answer | scanner | low | medium | Reasons carry constants, status numbers, and error names | none |
| Forged bundle (R-045) | Stolen publish token | scanner | low | high | Subject, signature, chain, log entry, and signer repo all must pass | none |
| Slow scan (R-046) | Many attested versions | scanner | medium | low | 8 calls at once, a run cache, and a run-wide stop | none |

## Recommendations

1. Refresh the trust root through TUF in a later row, so key rotations need no code change.
2. Weigh GitLab provenance, which warns as an unknown signer today.
