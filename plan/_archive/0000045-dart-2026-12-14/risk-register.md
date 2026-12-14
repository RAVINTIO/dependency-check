---
title: "Risk Register - dart"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.27.0"
---
# Risk Register - dart

**Feature:** 0000045-dart
**Version:** 0.27.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-119 | operational | A Dart library with no committed `pubspec.lock` gets no report | high | medium | The docs say so | open |
| R-120 | technical | A hand-edited `pubspec.lock` in another YAML form fails to read | low | low | The scan exits 4 and names the file | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-038 | Pub writes `pubspec.lock` with two-space indents and one key per line | A hand-edited file raises a lockfile error | open |
