---
title: "Risk Register - source-diff"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.7.0"
---
# Risk Register - source-diff

**Feature:** 0000033-source-diff
**Version:** 0.7.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-047 | operational | A build writes output beside the source, so the diff warns on a clean package | medium | low | The warn is 40 points and never blocks alone. Build file types never count. | accepted |
| R-048 | security | A hostile tarball holds a tar bomb, a huge header, or `../` paths | low | medium | A 64 MB download cap and a 256 MB unzip cap. Paths stay in memory. | open |
| R-049 | security | Tarball paths reach a report reason | low | medium | Reasons carry constants and counts only | open |
| R-050 | operational | An unauthenticated scan hits the GitHub rate limit | high | low | A rate limit stops later tree calls, and each version gets an info finding | open |
| R-051 | security | The GitHub token reaches the registry | low | high | The tarball client uses `osvFetch`, and the tree client sends the token to `apiBase` only | open |
| R-052 | operational | Tarball downloads slow a large scan | medium | low | Only verified versions download, with 4 at once and the `--no-source-diff` flag | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-014 | Build output sits in folders that the source never holds | A build that writes beside the source warns with 40 points | open |
