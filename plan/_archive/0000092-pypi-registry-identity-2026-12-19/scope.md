---
title: "Scope - pypi-registry-identity"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.70.0"
---
# Scope - pypi-registry-identity

**Feature:** 0000092-pypi-registry-identity
**Version:** 0.70.0

## In Scope
- A PyPI project client for the registry-identity check.
- Not-found blocks and age warns for PyPI records.

## Out of Scope
- Hash comparison with PyPI digests, as a lock pins many wheels per version.
- Index URLs from `requirements.txt`, as no parser reads them.
- An availability target for a local CLI.

## Deferred
- None.
