---
title: "Risk Register - maven-central-checksums"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.60.0"
---
# Risk Register - maven-central-checksums

**Feature:** 0000080-maven-central-checksums
**Version:** 0.60.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-194 | security | A private repository serves a Central coordinate with other bytes | low | medium | The block names Maven Central, so the owner sees the source of the difference | open |
| R-195 | operational | Maven Central rate-limits checksum reads | low | low | A failed read gives an `info` finding, and each version reads once per run | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-071 | Maven Central keeps a `.jar.sha1` file beside each jar | A record gets an `info` finding | open |
