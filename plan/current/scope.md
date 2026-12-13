---
title: "Scope - release-behaviour"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.9.0"
---
# Scope - release-behaviour

**Feature:** 0000008-release-behaviour
**Version:** 0.9.0

## In Scope
- The install script digest, publisher, unpacked size, and dependency names in the registry slim cache.
- The previous release of each version, by semver order.
- Rules for an added or changed install script, a first-time publisher, a new patch dependency, and a size jump.

## Out of Scope
- File contents and code capabilities, which the capability diff row covers.
- Maintainer list changes, as the packument keeps only the current list.
- An availability target for a local CLI.

## Deferred
- None.
