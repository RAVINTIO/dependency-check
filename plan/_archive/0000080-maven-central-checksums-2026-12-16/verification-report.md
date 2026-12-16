---
title: "Verification Report - 0000080-maven-central-checksums"
summary: "Acceptance criteria checked by live Maven scans and live Maven Central reads."
---
# Verification Report - 0000080-maven-central-checksums

## Setup

The agent wrote a scratch Maven project that depends on `junit:junit@4.13.2`. It ran `mvn dependency:resolve` to fill `~/.m2/repository`, then ran the CLI with `--maven` against live Maven Central. It also called the registry-identity check directly with the Maven Central client.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-141 AC-1 both hashes | CLI scan | verified | The JSON report gave `junit` and `hamcrest-core` an integrity with a `sha256-` and a `sha1-` token |
| REQ-141 AC-2 older hash line | Test | verified | A hash line with no SHA-1 field gave a `sha256-` token only. No resolver writes the older form now, so no run can produce it |
| REQ-142 AC-1 hash differs | CLI scan | verified | After the agent appended one byte to the cached `junit` jar, the scan blocked `junit:junit` at 100 points with `lockfile sha1 hash differs from Maven Central`. The agent then restored the jar |
| REQ-142 AC-2 match or absent | CLI scan and test | verified | The untouched scan gave no registry-identity finding for either package. The test counted no read for an unhashed record or a SHA-256-only record |
| REQ-142 AC-3 failed or missing read | Live client call | verified | `junit:junit@0.0.0-none` gave `info` `version not found on Maven Central`. An unreachable base URL gave `info` `Maven Central lookup failed: fetch failed` |
| NFR-165 hashed only | Test | verified | Requests stayed at 1 after unhashed and SHA-256-only records ran |
| NFR-166 stability | Clean-clone suite | verified | 1540 passed, 0 failed |

Not verifiable: none.
