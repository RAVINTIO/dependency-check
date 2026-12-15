---
title: "Risk Register - resolved-tree-hashes"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.51.0"
---
# Risk Register - resolved-tree-hashes

**Feature:** 0000071-resolved-tree-hashes
**Version:** 0.51.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-175 | security | A hash proves the cached jar, not the registry copy | low | medium | The docs say the hash comes from the local cache | open |
| R-176 | security | Crafted resolver output points the hasher at a file outside the cache | low | medium | The hasher reads only paths under a `/maven2/` cache folder or `~/.m2/repository`, ending in `.jar` | open |
| R-177 | operational | A large tree spends time hashing jars | low | low | The hasher caps each run at 5,000 jars | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-062 | The Maven local repo sits at `~/.m2/repository` | Maven records keep no hash | open |
