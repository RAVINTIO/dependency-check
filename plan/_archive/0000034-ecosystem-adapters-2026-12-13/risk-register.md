---
title: "Risk Register - ecosystem-adapters"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.14.0"
---
# Risk Register - ecosystem-adapters

**Feature:** 0000034-ecosystem-adapters
**Version:** 0.14.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-080 | operational | Test fixture lockfiles add noise to a repo report | medium | low | Each package names its lockfile, so a reader can filter | open |
| R-081 | operational | Exit 4 breaks a CI job that expects 0, 1, 2, or 3 | medium | medium | The usage doc names the code, and `--allow-skips` restores 0 | open |
| R-082 | security | A crafted tree path escapes the repo in the contents URL | low | medium | The client encodes each segment and refuses dot segments | open |
| R-083 | operational | Many lockfiles exhaust the GitHub rate limit | low | medium | At most 100 lockfiles per repo, and a rate limit still stops the scan with a partial report | open |
| R-084 | technical | A check runs on a package of an ecosystem it cannot judge | low | high | Each check lists its ecosystems, and the scorer skips the rest | open |
| R-085 | security | A link in a scanned folder leads the walk outside it | low | medium | The walk uses lstat and never follows a link | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-022 | Most monorepos hold fewer than 100 lockfiles | The extra lockfiles record a skip, and the run exits 4 | open |
| A-023 | One repo-wide import read serves every lockfile in the repo | A dependency imported only in another folder reads as used | open |
