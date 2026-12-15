---
title: "Risk Register - ruby-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.43.0"
---
# Risk Register - ruby-registry-checks

**Feature:** 0000058-ruby-registry-checks
**Version:** 0.43.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-153 | operational | A large Ruby project spends one RubyGems read per gem version | medium | low | The client caches each version for the scan | open |
| R-154 | security | A crafted gem name shapes the RubyGems request path | low | medium | The client checks the path and version and encodes both | open |
| R-155 | security | A gem from a private source leaks its name to `rubygems.org` | low | medium | The client asks only for gems whose source is `rubygems.org` or unknown | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-054 | A gem's `licenses` list offers a choice of licence | A tier may differ | open |
