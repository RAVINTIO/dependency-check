---
title: "Security Report - 0000072-private-registry-hosts"
summary: "Security review of the private registry marks."
---
# Security Report - 0000072-private-registry-hosts

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted host URL lands in the record and report | `src/scanner/lib/pubspec-lock.mjs:42` | Low | Only `http` and `https` URLs that parse take a `resolved` value. The report escapes text |
| S-002 | A crafted repo name lands in the record | `src/scanner/lib/mix-lock.mjs:12` | Low | The value is text only. No check builds a request from it |
| S-003 | A private name still meets public OSV advisories | `docs/dart-packages.md` | Low | The docs name the gap. The match can also flag a same-name attack |
| S-004 | A private name leaks to pub.dev or hex.pm | `src/scanner/lib/pub-info.mjs`, `src/scanner/lib/hex-info.mjs` | Low | Both clients send no request for a record with a `resolved` value. A test proves it |

## Risk register cross-check

- R-178: open by design, as S-003 records.
- R-179: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
