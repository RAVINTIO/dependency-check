---
title: "Risk Register - licence-sbom"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.12.0"
---
# Risk Register - licence-sbom

**Feature:** 0000011-licence-sbom
**Version:** 0.12.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-071 | operational | The default lists differ from a team's policy | medium | low | `--allow-licence` adds ids, and weak copyleft warns with 10 points only | open |
| R-072 | security | A hostile licence string reaches the report or SBOM | low | medium | Printable text of 256 characters at most, constant reasons, and JSON encoding | open |
| R-073 | operational | An SBOM write clashes with an existing file | low | low | Exclusive temp file and a link that never replaces a file | open |
| R-074 | operational | A package declares a licence it does not ship | low | medium | Out of scope. The SBOM records the declared licence. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-019 | npm keeps writing `license` into lockfile entries | The check falls back to the registry licence | open |
