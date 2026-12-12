---
title: "Scope - bug-hunt-round-3"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.3.3"
---
# Scope - bug-hunt-round-3

**Feature:** 0000026-bug-hunt-round-3
**Version:** 0.3.3

## In Scope
- The 11 confirmed bugs in `discovery.md`, S-1 to S-6 and A-1 to A-5.
- Regression tests for each EDGE-OK case from the hunt.

## Out of Scope
- A rule for non-registry or plain-HTTP `resolved` URLs. It is a new check for the behaviour area.
- Integrity hash strength, such as a `sha1-` hash. It is a new check for the identity area.
- Case-insensitive `MAL-` and `CVE-` ids. OSV writes them in upper case.
- Lockfile version 1 (backlog 0000013) and report file mode (backlog 0000015).

## Deferred
- None.
