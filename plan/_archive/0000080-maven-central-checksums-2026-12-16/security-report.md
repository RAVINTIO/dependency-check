---
title: "Security Report - 0000080-maven-central-checksums"
summary: "Security review of SHA-1 jar hashes and the Maven Central client."
---
# Security Report - 0000080-maven-central-checksums

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted Maven name or version shapes the checksum URL path | `src/scanner/lib/registry-data.mjs:511` | Low | Each part must match `[A-Za-z0-9_.+-]{1,128}` and may not be `.` or `..`. A name with more than two parts gets no read |
| S-002 | SHA-1 has known collision attacks | `src/scanner/lib/jar-hashes.mjs` | Low | SHA-1 is the only hash Maven Central serves for every jar. The record keeps its SHA-256 token, and a collision needs control of the published jar too |
| S-003 | A private Maven coordinate reaches Maven Central | `src/scanner/lib/registry-data.mjs:493` | Low | Only names already on the dependency tree go out, as for the deps.dev licence reads (ADR-0059) |
| S-004 | A large checksum body | `src/scanner/lib/registry-data.mjs` `get` | Low | Each read stops at 8 MiB, and the parser takes only the first 40-hex token |
| S-005 | A crafted hash line from resolver output | `src/scanner/lib/jar-hashes.mjs` `LINE` | Low | The line pattern fixes each field width, and a bad line throws |

No credential handling, injection into a shell, or new dependency.

## Risk register cross-check

- R-194: mitigated, as the block names Maven Central as the source of the difference.
- R-195: mitigated, as a failed read gives an `info` finding and each version reads once per run.

## Overall

Overall risk: low. No critical or high finding.
