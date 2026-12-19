---
title: "Risk Register - pypi-registry-identity"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.70.0"
---
# Risk Register - pypi-registry-identity

**Feature:** 0000092-pypi-registry-identity
**Version:** 0.70.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-216 | technical | A private package with no `resolved` URL and no PyPI project blocks | medium | low | The name is open to dependency confusion. `--no-public-lookup` skips such records | open |
| R-217 | technical | A lockfile version string differs from its PyPI key | low | medium | The client falls back to the PEP 440 normal form | open |
| R-218 | operational | PyPI rate-limits project reads | low | low | A failed read gives an `info` finding, and each name reads once per run | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-081 | PyPI answers 404 for a removed project | A removed package gets an `info` finding | open |
