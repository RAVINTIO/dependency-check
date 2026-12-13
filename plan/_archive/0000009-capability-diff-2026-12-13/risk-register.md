---
title: "Risk Register - capability-diff"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.10.0"
---
# Risk Register - capability-diff

**Feature:** 0000009-capability-diff
**Version:** 0.10.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-062 | operational | A release adds a capability in good faith | low | low | 0 of 112 sampled pairs did. Network and filesystem use never warn alone. | open |
| R-063 | operational | Downloads slow a large scan | medium | low | 365-day window, 4 at once, shared cache, and the flag | open |
| R-064 | security | A hostile tarball exhausts memory or time | low | medium | ADR-0018 caps, a 5 MB scan cap per file, and linear patterns | open |
| R-065 | security | A path or code reaches the report | low | medium | Reasons carry constants only | open |
| R-066 | security | Text patterns miss hidden capability use | medium | medium | Obfuscation itself warns. Other checks still apply. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-017 | Text patterns find most capability use in published JavaScript | Some added use goes unseen | open |
