---
title: "Risk Register - campaign-fingerprints"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.97.0"
---
# Risk Register - campaign-fingerprints

**Feature:** 0000125-campaign-fingerprints
**Version:** 0.97.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-265 | technical | A benign young package shares a seeded shape | low | medium | Seeds come only from files that hit a malware rule, with 30 tokens or more | open |
| R-266 | operational | More young packages read a tarball | high | low | The run cache reads each tarball once | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-108 | A campaign reuses its code across copies | A rewritten copy passes | open |
