---
title: "Risk Register - rust-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.42.0"
---
# Risk Register - rust-registry-checks

**Feature:** 0000057-rust-registry-checks
**Version:** 0.42.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-151 | operational | A large Rust project spends one deps.dev read per crate version | medium | low | The client caches each version for the scan | open |
| R-152 | security | A crafted crate name shapes the deps.dev request path | low | medium | The client checks the path and version and encodes both | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-053 | deps.dev lists every licence that applies to a version | A tier may differ | open |
