---
title: "Risk Register - packagist-nuget-reputation"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.57.0"
---
# Risk Register - packagist-nuget-reputation

**Feature:** 0000077-packagist-nuget-reputation
**Version:** 0.57.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-188 | technical | Packagist changes the minified `p2` format | low | medium | A version that does not parse gives an `info` finding | open |
| R-189 | security | A private NuGet package name reaches nuget.org | medium | low | The deps.dev licence client already sends the same names. The docs name it | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-068 | Packagist keeps the minified `p2` format, where a version repeats only changed keys | A Packagist entry gets an `info` finding | open |
