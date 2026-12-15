---
title: "Risk Register - php-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.44.0"
---
# Risk Register - php-registry-checks

**Feature:** 0000059-php-registry-checks
**Version:** 0.44.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-156 | operational | A large PHP project spends one Packagist read per package, of up to 1 MB each | medium | low | The client caches each package for the scan and caps each body at 5 MB | open |
| R-157 | security | A crafted package name shapes the Packagist request path | low | medium | The client checks the name against the Composer name pattern and encodes it | open |
| R-158 | security | A package from a private repository leaks its name to Packagist | medium | low | The client skips a package whose dist or source URL names a host other than GitHub, GitLab, or Bitbucket | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-055 | The first version entry of a Packagist file holds the current `abandoned` flag | A stale flag | open |
