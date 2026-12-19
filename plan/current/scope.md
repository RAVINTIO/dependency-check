---
title: "Scope - young-npm-malware-block"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.71.0"
---
# Scope - young-npm-malware-block

**Feature:** 0000093-young-npm-malware-block
**Version:** 0.71.0

## In Scope
- One npm block rule in the registry-identity check.
- A live study script outside `npm test`.

## Out of Scope
- Young malware with no install script. A backlog entry records it.
- Other ecosystems, as their registries give no install-script data.
- An availability target for a local CLI.

## Deferred
- None.
