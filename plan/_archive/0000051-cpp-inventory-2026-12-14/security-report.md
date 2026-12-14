---
title: "Security Report - 0000051-cpp-inventory"
summary: "Security review of the Conan and vcpkg readers and the port client."
---
# Security Report - 0000051-cpp-inventory

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted package name reaches a port URL | `src/scanner/lib/cpp-ports.mjs` | Medium | Names must match `CPP_NAME` before any request. A test checks `../x` |
| S-002 | A crafted recipe folder reaches a recipe URL | `src/scanner/lib/cpp-ports.mjs` | Low | The folder must match a safe pattern and must not be `..` |
| S-003 | A large port body exhausts memory | `src/scanner/lib/cpp-ports.mjs` | Low | Bodies cap at 1,000,000 bytes, with a 30-second timeout |
| S-004 | A port request leaks the GitHub token | `src/scanner/lib/scan.mjs` | Low | The port client uses the feed fetch, which never holds the token |
| S-005 | An error message leaks manifest text | `src/scanner/lib/cpp-manifests.mjs` | Low | Errors name the file only. A test checks this |
| S-006 | A package from another Conan remote gets the wrong recipe | `src/scanner/lib/cpp-ports.mjs` | Medium | Accepted as R-132. The docs say so |

## Risk register cross-check

- R-131: accepted. The docs say so.
- R-132: accepted, as S-006 records.
- R-133: mitigated, as S-001 records.
- R-134: accepted. The north star asks for it.

## Overall

Overall risk: low. No critical or high finding.
