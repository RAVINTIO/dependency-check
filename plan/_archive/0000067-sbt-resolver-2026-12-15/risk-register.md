---
title: "Risk Register - sbt-resolver"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.50.0"
---
# Risk Register - sbt-resolver

**Feature:** 0000067-sbt-resolver
**Version:** 0.50.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-172 | security | sbt runs build code and plugins from the scanned repo | medium | high | sbt runs only with `--sbt`, through `execFile` with no shell. The docs warn of the risk | open |
| R-173 | operational | An sbt run blocks the scan | medium | low | The resolver stops sbt after 600 seconds and skips the file | open |
| R-174 | technical | A jar outside the Coursier `/maven2/` layout gives no record | low | medium | The docs name the layout the parser reads | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-061 | sbt prints Coursier cache paths with a `/maven2/` segment | A jar gives no record | open |
