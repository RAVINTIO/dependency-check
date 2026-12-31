---
title: "Risk Register - obfuscated-install"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.93.0"
---
# Risk Register - obfuscated-install

**Feature:** 0000121-obfuscated-install
**Version:** 0.93.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-256 | technical | A benign install script that decodes a shell call blocks | low | high | The decoded text must load `child_process` or a network module | open |
| R-257 | security | A crafted file costs decode time | low | low | Folder caps and decode depth 3 | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-104 | The payload decodes from same-file literals | A fetched payload passes this rule | open |
