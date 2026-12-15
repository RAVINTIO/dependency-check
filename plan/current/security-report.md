---
title: "Security Report - 0000071-resolved-tree-hashes"
summary: "Security review of the jar hasher."
---
# Security Report - 0000071-resolved-tree-hashes

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | Crafted sbt output points the hasher at another file | `src/scanner/lib/jar-hashes.mjs:22` | Low | The hasher reads only paths that match the Coursier layout and end in `{artifact}-{version}.jar`. It writes a hash, never file contents |
| S-002 | A crafted Maven name builds a path outside the local repo | `src/scanner/lib/jar-hashes.mjs` | Low | Each coordinate part must match a strict pattern and never equal `..` |
| S-003 | A forged hash line sets a record integrity | `src/scanner/lib/jar-hashes.mjs:19` | Low | Only the resolver writes the text. A crafted line can only set a hash on a record that the same resolver output names |
| S-004 | A hash proves the cached copy, not the registry copy | `docs/java-maven.md` | Low | The docs state the limit |

## Risk register cross-check

- R-175: open by design, as S-004 records.
- R-176: mitigated, as S-001 and S-002 record.
- R-177: mitigated by the 5,000-jar cap.

## Overall

Overall risk: low. No critical or high finding.
