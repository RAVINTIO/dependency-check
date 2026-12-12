---
title: "Risk Register - name-traps"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.5.0"
---
# Risk Register - name-traps

**Feature:** 0000005-name-traps
**Version:** 0.5.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-036 | operational | A legitimate name sits one edit from a popular one | medium | low | The warn is 40 points and never blocks alone. Names on the full list never warn. | accepted |
| R-037 | operational | A mirror host serves public packages, so every entry looks like a twin | high | medium | A twin with the same version and hash gives no finding | open |
| R-038 | security | Public lookups reveal private names to npm | medium | medium | The `--no-public-lookup` flag stops them. ADR-0016 records the default. | open |
| R-039 | security | A hostile list file runs code or injects report text | low | high | The client reads quoted names with a pattern and never runs the file. Only valid npm names reach a reason. | open |
| R-040 | operational | The list moves or changes form | low | medium | A failure gives an info finding, and other checks go on | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-012 | The npm-high-impact list keeps one quoted name per line at its path | The typosquat rule gives an info finding and no warn | open |
