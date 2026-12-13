---
title: "Risk Register - npm-lockfile-forms"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.15.0"
---
# Risk Register - npm-lockfile-forms

**Feature:** 0000035-npm-lockfile-forms
**Version:** 0.15.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-086 | technical | A yarn lockfile with an unusual layout fails to parse | medium | medium | Tests read real lockfile shapes, and a failure fails closed with exit 4 | open |
| R-087 | operational | A Yarn workspace root marks no package dev, so dev-only advisories warn at full weight | high | low | The lockfile note names the gap, and a backlog entry holds the fix | open |
| R-088 | operational | Both npm lockfiles in one folder report each package twice | low | low | Each package names its lockfile | open |
| R-089 | operational | The manifest read adds a GitHub call per lockfile | medium | low | Only npm 6 and yarn lockfiles read one | open |
| R-090 | security | A crafted lockfile path sends the manifest read outside the repo | low | medium | The manifest path joins the lockfile folder, and the client encodes each segment and refuses dot segments | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-024 | Real npm 6 lockfiles record a plain version for registry entries | The lockfile reads as unread, and the run exits 4 | open |
| A-025 | The `package.json` beside a lockfile is the one that produced it | Direct and dev flags follow the wrong manifest | open |
