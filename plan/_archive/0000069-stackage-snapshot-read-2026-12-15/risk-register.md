---
title: "Risk Register - stackage-snapshot-read"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.34.0"
---
# Risk Register - stackage-snapshot-read

**Feature:** 0000069-stackage-snapshot-read
**Version:** 0.34.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-135 | security | Transitive snapshot packages stay unread | high | medium | The note and the docs say so | open |
| R-136 | security | A tampered or off-host snapshot reaches the scan | low | medium | The prefix, size, and SHA-256 checks refuse it | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-045 | Stack projects keep `package.yaml` beside `stack.yaml.lock` | Only extra-deps give records | open |
