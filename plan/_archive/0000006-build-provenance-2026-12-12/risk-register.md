---
title: "Risk Register - build-provenance"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.6.0"
---
# Risk Register - build-provenance

**Feature:** 0000006-build-provenance
**Version:** 0.6.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-041 | operational | A Sigstore key rotation makes every later bundle warn | low | medium | The trust gap warns and never blocks. The root records its source commit for an update. | open |
| R-042 | operational | A maintainer moves the build off GitHub Actions and drops provenance | medium | low | The drop warns with 40 points and never blocks alone | accepted |
| R-043 | security | A crafted bundle crashes the verifier or the scan | low | medium | The verifier never throws. Any parse error maps to `malformed`. | open |
| R-044 | security | Bundle text reaches a report reason | low | medium | Reasons carry constants only | open |
| R-045 | security | A forged bundle passes a partial check | low | high | The subject, the signature, the chain, the timestamp, and the SAN repo all must pass | open |
| R-046 | operational | Attestation calls slow a large scan | medium | low | Only attested versions get a call, with at most 8 at once and a run cache | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-013 | Fulcio and Rekor keep the keys in the embedded trust root | New bundles warn with 40 points until the root updates | open |
