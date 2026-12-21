---
title: "Risk Register - young-npm-no-install-script"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.84.0"
---
# Risk Register - young-npm-no-install-script

**Feature:** 0000109-young-npm-no-install-script
**Version:** 0.84.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-246 | accuracy | A benign young package redirects to an outside site | low | medium | The study found 0 in 396, and the block lasts 7 days at most | mitigated |
| R-247 | accuracy | An attacker moves the redirect out of the entry file | medium | medium | The advisory path stays, and the rule raises the cost | accepted |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-095 | The entry is `main` or `index.js` | A redirect in another file passes | open |
