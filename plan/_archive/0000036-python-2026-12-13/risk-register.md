---
title: "Risk Register - python"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.18.0"
---
# Risk Register - python

**Feature:** 0000036-python
**Version:** 0.18.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-098 | technical | The TOML subset refuses a valid lockfile | low | medium | The run exits 4 and names the line | open |
| R-099 | operational | A compiled `requirements.txt` lists transitive packages, so each reads direct | high | low | The unused rule serves npm only | open |
| R-100 | technical | A PEP 440 version such as `1.0rc1` compares out of order, so a fix version reads wrong | medium | low | The advisory still shows. Only the fix hint can be wrong | open |
| R-101 | security | A crafted TOML key such as `__proto__` reaches an object prototype | low | high | Maps have no prototype, and lookups use own keys | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-029 | Python lockfiles hold no multi-line strings | The reader refuses the file with exit 4 | open |
