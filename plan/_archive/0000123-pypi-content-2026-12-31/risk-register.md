---
title: "Risk Register - pypi-content"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.95.0"
---
# Risk Register - pypi-content

**Feature:** 0000123-pypi-content
**Version:** 0.95.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-260 | technical | A young benign package pipes an installer to a shell in `setup.py` | low | medium | The rule needs a pipe to a shell | open |
| R-261 | security | A crafted zip claims a huge entry | low | low | Caps per entry and in total | open |
| R-262 | operational | Downloads slow a scan with many young PyPI packages | low | low | At most 2 files per version, cached for the run | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-106 | A hostile release ships the payload in its sdist or wheel | A payload fetched later passes | open |
