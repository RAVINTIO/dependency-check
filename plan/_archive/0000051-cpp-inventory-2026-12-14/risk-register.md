---
title: "Risk Register - cpp-inventory"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.33.0"
---
# Risk Register - cpp-inventory

**Feature:** 0000051-cpp-inventory
**Version:** 0.33.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-131 | technical | A vcpkg record without an override reads a baseline label, not a port version | high | low | The docs say so. A backlog entry covers baseline resolution | open |
| R-132 | security | A package from another Conan remote gets the ConanCenter recipe of the same name | low | medium | The docs name ConanCenter as the only source | open |
| R-133 | security | A crafted package name reaches a port URL | low | medium | Names must match a safe pattern before any request | open |
| R-134 | operational | The not-assessed floor turns every C++ package to `warn` | high | low | The north star asks for it. The finding says why | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-044 | ConanCenter and the vcpkg repo keep their recipe paths | The licence check reports no licence declared | open |
