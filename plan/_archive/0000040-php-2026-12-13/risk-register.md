---
title: "Risk Register - php"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.22.0"
---
# Risk Register - php

**Feature:** 0000040-php
**Version:** 0.22.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-109 | operational | Every registry package warns for a missing hash | high | low | Composer verifies no strong hash, so the warning is true | open |
| R-110 | security | A crafted `composer.json` names a package as direct | low | low | Direct flags only order the report | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-033 | `composer.json` sits beside `composer.lock` | No package reads direct | open |
