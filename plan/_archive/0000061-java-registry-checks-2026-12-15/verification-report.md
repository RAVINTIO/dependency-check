---
title: "Verification Report - 0000061-java-registry-checks"
summary: "Acceptance criteria checked by local CLI scans against the live deps.dev and OSV APIs."
---
# Verification Report - 0000061-java-registry-checks

## Setup

The agent wrote a scratch repo with a `gradle.lockfile` of three Maven packages. A `gradle/verification-metadata.xml` held a `sha256` for `guava` only. The scan ran the CLI against the live `api.deps.dev` and `api.osv.dev`, with no token. A second scan ran with the verification file removed.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-126 AC-1 licence | CLI scan | verified | `itextpdf` 5.5.13 warned as outside the lists. `guava` (`Apache-2.0`) gave no licence finding |
| REQ-126 AC-2 deprecated | Test | verified | A deprecated deps.dev version gave the 30-point warn |
| REQ-126 AC-3 failed read | Test | verified | A failed fetch gave one maintenance info finding |
| REQ-127 AC-1 hashes | CLI scan | verified | `guava` had no `integrity-missing` finding. `log4j` and `itextpdf` warned |
| REQ-127 AC-2 missing file | CLI scan | verified | With no file, all three packages warned and the report held no companion note |
| REQ-127 AC-3 bad file | Test | verified | A file with no `verification-metadata` element gave a lockfile error |
| NFR-137 reads | Test | verified | Each version made one deps.dev call |
| NFR-138 stability | Test | verified | The full suite passed in a clean clone |

The scan also showed `itextpdf` with a Scorecard warn of 2.6 from the maintenance check.

Not verifiable: a live deprecated Maven version, as the agent found none on deps.dev. The test covers it.
